import os
import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt


def remove_white_bg_precision(img_bgr, bg_thresh=16.0, pad_out=8, strict_holes=False):
    """Remove pure white studio background with enclosed-hole detection and
    local-foreground color-line alpha matting to eliminate white halos.
    """
    img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB).astype(np.float32)
    h, w, _ = img_rgb.shape

    diff_w = 255.0 - img_rgb
    dist_w = np.sqrt(np.sum(diff_w * diff_w, axis=2))
    chroma = img_rgb.max(axis=2) - img_rgb.min(axis=2)
    lum = img_rgb.mean(axis=2)

    # Pure neutral white candidates
    cand_bg = ((dist_w < bg_thresh) & (chroma < 12.0)).astype(np.uint8)
    n_comp, labels, stats, _ = cv2.connectedComponentsWithStats(cand_bg, connectivity=8)

    border_labels = (
        set(np.unique(labels[0, :]))
        | set(np.unique(labels[-1, :]))
        | set(np.unique(labels[:, 0]))
        | set(np.unique(labels[:, -1]))
    )
    border_labels.discard(0)

    bg_mask = np.isin(labels, list(border_labels))

    # Also detect enclosed white background pockets (e.g. inside baby's breath, ferns, ribbon loops)
    # without punching holes into white petals or white ceramic vases.
    ring_kernel = np.ones((5, 5), dtype=np.uint8)
    for comp_id in range(1, n_comp):
        if comp_id in border_labels:
            continue
        area = stats[comp_id, cv2.CC_STAT_AREA]
        if area < 4:
            continue
        x0 = max(0, stats[comp_id, cv2.CC_STAT_LEFT] - 3)
        y0 = max(0, stats[comp_id, cv2.CC_STAT_TOP] - 3)
        x1 = min(w, stats[comp_id, cv2.CC_STAT_LEFT] + stats[comp_id, cv2.CC_STAT_WIDTH] + 3)
        y1 = min(h, stats[comp_id, cv2.CC_STAT_TOP] + stats[comp_id, cv2.CC_STAT_HEIGHT] + 3)

        sub_mask = (labels[y0:y1, x0:x1] == comp_id).astype(np.uint8)
        ring = cv2.dilate(sub_mask, ring_kernel) - sub_mask
        if ring.sum() == 0:
            continue

        ring_lum = lum[y0:y1, x0:x1][ring > 0]
        ring_chr = chroma[y0:y1, x0:x1][ring > 0]
        # Background pockets touch darker stems/leaves/shadows and have pure white interior;
        # white petals & white ceramic highlights are mostly surrounded by bright white (>235) and slightly warmer/darker (~11-15 dist).
        frac_dark = float(((ring_lum < 215.0) | (ring_chr > 16.0)).mean())
        frac_bright = float((ring_lum > 235.0).mean())
        hole_mean_dist = float(dist_w[y0:y1, x0:x1][sub_mask > 0].mean())
        if strict_holes:
            # For vases (e.g. pitcher handle loop), only cut large pure-white holes
            if area >= 40 and frac_dark >= 0.45 and hole_mean_dist <= 8.5:
                bg_mask[y0:y1, x0:x1][sub_mask > 0] = True
        elif frac_dark >= 0.36 and frac_bright <= 0.58 and hole_mean_dist <= 10.2:
            bg_mask[y0:y1, x0:x1][sub_mask > 0] = True

    fg_bin = (~bg_mask).astype(np.uint8)
    dist_in = cv2.distanceTransform(fg_bin, cv2.DIST_L2, 5)

    # Identify confident interior foreground pixels for local color estimation
    # Use deeper pixels (>=3px inside) or strongly colored/dark pixels (>=1.5px inside)
    solid_fg = (~bg_mask) & ((dist_in >= 3.2) | ((dist_in >= 1.5) & (dist_w > 65.0)))
    if not np.any(solid_fg):
        solid_fg = ~bg_mask

    # Nearest solid foreground pixel indices for every pixel
    _, indices = distance_transform_edt(~solid_fg, return_indices=True)
    f_local = img_rgb[indices[0], indices[1]]

    # Color-line alpha matting inside a 3.5px transition band from background
    v = 255.0 - f_local  # vector from white to foreground color
    d = 255.0 - img_rgb  # vector from white to observed pixel
    denom = np.sum(v * v, axis=2)
    dot_dv = np.sum(d * v, axis=2)

    alpha = np.ones((h, w), dtype=np.float32)
    alpha[bg_mask] = 0.0

    band = (~bg_mask) & (dist_in <= 3.5)

    # Colored/dark edge pixels: solve C = alpha * F_local + (1 - alpha) * 255
    colored_edge = band & (denom > 450.0)
    alpha_color = np.clip(dot_dv / np.maximum(denom, 1.0), 0.0, 1.0)
    # Suppress pale JPEG halo around small leaves/stems while keeping crisp 1px stems
    alpha_refined = np.where(
        alpha_color < 0.14,
        0.0,
        np.where(alpha_color < 0.65, np.power(alpha_color, 1.25), alpha_color),
    )
    alpha[colored_edge] = alpha_refined[colored_edge]
    # Force very pale fringe inside 2.2px of colored leaves/stems to zero if near-white
    pale_fringe = colored_edge & (dist_w < 24.0) & (dist_in <= 2.2)
    alpha[pale_fringe] = np.minimum(alpha[pale_fringe], np.clip((dist_w[pale_fringe] - 14.0) / 12.0, 0.0, 1.0))

    # White/cream edge pixels (white ceramic vases, white petals): smooth narrow 1.6px AA edge
    white_edge = band & (denom <= 450.0)
    alpha[white_edge] = np.clip((dist_in[white_edge] - 0.25) / 1.35, 0.0, 1.0)

    # Color decontamination on semi-transparent boundary pixels using f_local
    out_rgb = img_rgb.copy()
    semi = (~bg_mask) & (alpha > 0.01) & (alpha < 0.99) & (denom > 450.0)
    # Recover pure foreground color without white background bleed
    a_col = alpha[semi][:, None]
    unmix = np.clip((img_rgb[semi] - (1.0 - a_col) * 255.0) / np.maximum(a_col, 0.2), 0.0, 255.0)
    # Blend unmixed RGB with nearest solid foreground color to suppress JPEG ringing
    out_rgb[semi] = 0.35 * unmix + 0.65 * f_local[semi]

    # Clean fully transparent pixels
    out_rgb[alpha <= 0.01] = 0.0
    alpha[alpha <= 0.01] = 0.0

    rgba = np.dstack([np.clip(out_rgb, 0, 255).astype(np.uint8), np.clip(alpha * 255.0, 0, 255).astype(np.uint8)])
    ys, xs = np.where(alpha > 0.05)
    if len(ys) == 0:
        return None
    y0, y1 = max(0, ys.min() - pad_out), min(h, ys.max() + pad_out + 1)
    x0, x1 = max(0, xs.min() - pad_out), min(w, xs.max() + pad_out + 1)
    return Image.fromarray(rgba[y0:y1, x0:x1], mode="RGBA")


def find_splits(profile, expected_count):
    n = len(profile)
    step = n / expected_count
    splits = [0]
    for k in range(1, expected_count):
        target = int(round(k * step))
        lo = max(splits[-1] + 10, int(target - step * 0.35))
        hi = min(n - 10, int(target + step * 0.35))
        window = profile[lo : hi + 1]
        min_val = window.min()
        cands = np.where(window == min_val)[0] + lo
        best = int(cands[np.argmin(np.abs(cands - target))])
        splits.append(best)
    splits.append(n)
    return splits


def slice_sheet(src_path, out_dir, rows, cols, names, strict_holes=False):
    os.makedirs(out_dir, exist_ok=True)
    im = cv2.imread(src_path, cv2.IMREAD_COLOR)
    diff = 255.0 - im.astype(np.float32)
    dist = np.sqrt(np.sum(diff * diff, axis=2))
    fg = (dist > 18.0).astype(np.uint8)
    y_splits = find_splits(fg.sum(axis=1), rows)
    idx = 0
    for r in range(rows):
        y0, y1 = y_splits[r], y_splits[r + 1]
        x_splits = find_splits(fg[y0:y1, :].sum(axis=0), cols)
        for c in range(cols):
            x0, x1 = x_splits[c], x_splits[c + 1]
            cell = im[y0:y1, x0:x1]
            cell_pad = cv2.copyMakeBorder(cell, 6, 6, 6, 6, cv2.BORDER_CONSTANT, value=(255, 255, 255))
            cut = remove_white_bg_precision(cell_pad, bg_thresh=16.0, pad_out=6, strict_holes=strict_holes)
            cut.save(os.path.join(out_dir, f"{names[idx]}.png"))
            idx += 1
    print(f"Sliced {idx} items -> {out_dir}")


def process_single(src_path, dst_path):
    os.makedirs(os.path.dirname(dst_path), exist_ok=True)
    im = cv2.imread(src_path, cv2.IMREAD_COLOR)
    im_pad = cv2.copyMakeBorder(im, 8, 8, 8, 8, cv2.BORDER_CONSTANT, value=(255, 255, 255))
    cut = remove_white_bg_precision(im_pad, bg_thresh=16.0, pad_out=10)
    cut.save(dst_path)
    print(f"Cutout single -> {dst_path} {cut.size}")


if __name__ == "__main__":
    base = r"d:\KeepRunning\flower-diy\assets"
    brain = r"C:\Users\Li\.gemini\antigravity\brain\b8b993be-7e3c-474f-8cc6-256f1cdd065d"

    # Re-slice all 4 grid sheets cleanly
    slice_sheet(
        os.path.join(brain, ".user_uploaded", "media_1796827673060_c6597e73.jpg"),
        os.path.join(base, "flowers"), 2, 7,
        [
            "rose_red_sheet", "rose_pink_sheet", "lily_white", "carnation_pink", "daisy_white", "tulip_pink", "sunflower_sheet",
            "lily_of_valley", "hydrangea_blue", "peony_pink", "babys_breath", "cosmos_pink", "tulip_white", "statice_purple",
        ],
    )
    slice_sheet(
        os.path.join(brain, ".user_uploaded", "media_1796827999714_bae18e6f.jpg"),
        os.path.join(base, "flowers"), 2, 7,
        [
            "gerbera_orange", "anemone_white", "gladiolus_peach", "daffodil_yellow", "poppy_orange", "lisianthus_purple", "dahlia_magenta",
            "iris_blue", "bird_of_paradise", "ranunculus_yellow", "delphinium_blue", "anthurium_red", "orchid_pink", "protea_king",
        ],
    )
    slice_sheet(
        os.path.join(brain, ".user_uploaded", "media_1796827995815_a04b7c7a.jpg"),
        os.path.join(base, "greens"), 2, 7,
        [
            "monstera", "ginkgo", "fiddle_leaf", "ivy", "aralia", "maidenhair_fern", "calathea",
            "palm_frond", "olive_branch", "pilea", "maple_green", "oak_leaf", "asparagus_fern", "caladium",
        ],
    )
    slice_sheet(
        os.path.join(brain, ".user_uploaded", "media_1796828003474_aac09eb5.jpg"),
        os.path.join(base, "vases"), 3, 8,
        [
            "white_bud", "white_round", "white_fluted", "white_flared", "white_square", "celadon_classic", "blush_ceramic", "white_ribbed",
            "blue_porcelain", "stoneware_oat", "black_matte", "cream_pitcher", "white_faceted", "white_cylinder", "turquoise_jar", "rattan_cylinder",
            "wood_square", "celadon_fluted", "white_square_jar", "emerald_bottle", "white_gourd", "concrete_cone", "cream_scalloped", "dark_ribbed_pot",
        ],
        strict_holes=True,
    )

    # Single high-res flowers, vases, greenery & ribbon bow
    process_single(os.path.join(brain, "sample_rose_raw_1796826894778.jpg"), os.path.join(base, "flowers", "rose_pink_hq.png"))
    process_single(os.path.join(brain, ".user_uploaded", "media_1796827512844_fc99bf45.jpg"), os.path.join(base, "flowers", "rose_red_hq.png"))
    process_single(os.path.join(brain, ".user_uploaded", "media_1796827426463_d1c820a1.jpg"), os.path.join(base, "flowers", "sunflower_hq.png"))
    process_single(os.path.join(brain, "sample_vase_raw_1796826888479.jpg"), os.path.join(base, "vases", "celadon_vase_hq.png"))
    process_single(os.path.join(brain, ".user_uploaded", "media_1796868943018_44b2b4a7.jpg"), os.path.join(base, "greens", "eucalyptus_hq.png"))
    process_single(os.path.join(brain, ".user_uploaded", "media_1796868943013_0c966144.jpg"), os.path.join(base, "decos", "ribbon_bow_champagne.png"))
