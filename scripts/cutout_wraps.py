"""切分并精细去白底：从 3 张 2x4 包装纸合集里挑选 17 款不雷同的立式包装纸/花袋，
输出透明 PNG 到 assets/wraps/，同时去除 Sheet 1/3 底部的柔和灰影。
"""
import os
import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt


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


def cutout_wrap(cell_bgr, remove_floor_shadow=False, bg_thresh=15.0, is_white_item=False):
    # Pad border with pure white so exterior flood-fill wraps cleanly
    im = cv2.copyMakeBorder(cell_bgr, 8, 8, 8, 8, cv2.BORDER_CONSTANT, value=(255, 255, 255))
    rgb = cv2.cvtColor(im, cv2.COLOR_BGR2RGB).astype(np.float32)
    h, w, _ = rgb.shape

    diff_w = 255.0 - rgb
    dist_w = np.sqrt(np.sum(diff_w * diff_w, axis=2))
    chroma = rgb.max(axis=2) - rgb.min(axis=2)
    lum = rgb.mean(axis=2)

    # Pure white background candidates (stricter for white-lace wrap so lace isn't eaten)
    thresh = 10.5 if is_white_item else bg_thresh
    cand_bg = ((dist_w < thresh) & (chroma < 10.0)).astype(np.uint8)

    if remove_floor_shadow:
        # Sheet 1 & 3 have soft neutral grey drop shadows near bottom-right base (chroma <= 10)
        y_grid = np.linspace(0.0, 1.0, h)[:, None]
        soft_shadow = (
            ((y_grid >= 0.72) & (lum >= 195.0) & (chroma <= 10.0))
            | ((y_grid >= 0.84) & (lum >= 158.0) & (chroma <= 11.0))
        )
        cand_bg = np.maximum(cand_bg, soft_shadow.astype(np.uint8))

    n_comp, labels, stats, _ = cv2.connectedComponentsWithStats(cand_bg, connectivity=8)
    border_labels = (
        set(np.unique(labels[0, :]))
        | set(np.unique(labels[-1, :]))
        | set(np.unique(labels[:, 0]))
        | set(np.unique(labels[:, -1]))
    )
    border_labels.discard(0)
    bg_mask = np.isin(labels, list(border_labels))

    # Cut large genuine enclosed handle holes (e.g. kraft tote bag / boat basket handles)
    ring_kernel = np.ones((5, 5), dtype=np.uint8)
    for cid in range(1, n_comp):
        if cid in border_labels:
            continue
        area = stats[cid, cv2.CC_STAT_AREA]
        if area < 80:
            continue
        x0 = max(0, stats[cid, cv2.CC_STAT_LEFT] - 3)
        y0 = max(0, stats[cid, cv2.CC_STAT_TOP] - 3)
        x1 = min(w, stats[cid, cv2.CC_STAT_LEFT] + stats[cid, cv2.CC_STAT_WIDTH] + 3)
        y1 = min(h, stats[cid, cv2.CC_STAT_TOP] + stats[cid, cv2.CC_STAT_HEIGHT] + 3)
        sub = (labels[y0:y1, x0:x1] == cid).astype(np.uint8)
        ring = cv2.dilate(sub, ring_kernel) - sub
        if ring.sum() == 0:
            continue
        ring_lum = lum[y0:y1, x0:x1][ring > 0]
        ring_chr = chroma[y0:y1, x0:x1][ring > 0]
        frac_dark = float(((ring_lum < 215.0) | (ring_chr > 16.0)).mean())
        hole_mean_dist = float(dist_w[y0:y1, x0:x1][sub > 0].mean())
        if frac_dark >= 0.45 and hole_mean_dist <= 8.0 and not is_white_item:
            bg_mask[y0:y1, x0:x1][sub > 0] = True

    fg_bin = (~bg_mask).astype(np.uint8)
    # Remove tiny isolated stray dust specks (e.g. shadow speckles)
    fn, flabels, fstats, _ = cv2.connectedComponentsWithStats(fg_bin, connectivity=8)
    if fn > 2:
        largest = 1 + int(np.argmax(fstats[1:, cv2.CC_STAT_AREA]))
        keep = (flabels == largest) | (np.isin(flabels, [i for i in range(1, fn) if fstats[i, cv2.CC_STAT_AREA] > 250]))
        bg_mask = ~keep
        fg_bin = keep.astype(np.uint8)

    dist_in = cv2.distanceTransform(fg_bin, cv2.DIST_L2, 5)
    solid_fg = (~bg_mask) & ((dist_in >= 3.0) | ((dist_in >= 1.5) & (dist_w > 60.0)))
    if not np.any(solid_fg):
        solid_fg = ~bg_mask

    _, indices = distance_transform_edt(~solid_fg, return_indices=True)
    f_local = rgb[indices[0], indices[1]]

    v = 255.0 - f_local
    d = 255.0 - rgb
    denom = np.sum(v * v, axis=2)
    dot_dv = np.sum(d * v, axis=2)

    alpha = np.ones((h, w), dtype=np.float32)
    alpha[bg_mask] = 0.0

    band = (~bg_mask) & (dist_in <= 3.0)
    colored_edge = band & (denom > 420.0)
    alpha_color = np.clip(dot_dv / np.maximum(denom, 1.0), 0.0, 1.0)
    alpha_ref = np.where(alpha_color < 0.14, 0.0, np.where(alpha_color < 0.65, np.power(alpha_color, 1.2), alpha_color))
    alpha[colored_edge] = alpha_ref[colored_edge]

    white_edge = band & (denom <= 420.0)
    alpha[white_edge] = np.clip((dist_in[white_edge] - 0.25) / 1.35, 0.0, 1.0)

    out_rgb = rgb.copy()
    semi = (~bg_mask) & (alpha > 0.01) & (alpha < 0.99) & (denom > 420.0)
    a_col = alpha[semi][:, None]
    unmix = np.clip((rgb[semi] - (1.0 - a_col) * 255.0) / np.maximum(a_col, 0.2), 0.0, 255.0)
    out_rgb[semi] = 0.35 * unmix + 0.65 * f_local[semi]

    out_rgb[alpha <= 0.01] = 0.0
    alpha[alpha <= 0.01] = 0.0

    rgba = np.dstack([np.clip(out_rgb, 0, 255).astype(np.uint8), np.clip(alpha * 255.0, 0, 255).astype(np.uint8)])
    ys, xs = np.where(alpha > 0.05)
    y0, y1 = max(0, ys.min() - 6), min(h, ys.max() + 7)
    x0, x1 = max(0, xs.min() - 6), min(w, xs.max() + 7)
    return Image.fromarray(rgba[y0:y1, x0:x1], mode="RGBA")


def extract_selected(src_path, out_dir, picks, remove_floor_shadow=False):
    """picks: dict of (row, col) -> (name, is_white_item)"""
    os.makedirs(out_dir, exist_ok=True)
    im = cv2.imread(src_path, cv2.IMREAD_COLOR)
    diff = 255.0 - im.astype(np.float32)
    dist = np.sqrt(np.sum(diff * diff, axis=2))
    fg = (dist > 22.0).astype(np.uint8)
    y_splits = find_splits(fg.sum(axis=1), 2)
    saved = []
    for r in range(2):
        y0, y1 = y_splits[r], y_splits[r + 1]
        x_splits = find_splits(fg[y0:y1, :].sum(axis=0), 4)
        for c in range(4):
            if (r, c) not in picks:
                continue
            name, is_white = picks[(r, c)]
            x0, x1 = x_splits[c], x_splits[c + 1]
            cell = im[y0:y1, x0:x1]
            cut = cutout_wrap(cell, remove_floor_shadow=remove_floor_shadow, is_white_item=is_white)
            out_p = os.path.join(out_dir, f"{name}.png")
            cut.save(out_p)
            saved.append((name, cut.size))
    return saved


if __name__ == "__main__":
    up = r"C:\Users\Li\.gemini\antigravity\brain\b8b993be-7e3c-474f-8cc6-256f1cdd065d\.user_uploaded"
    out_dir = r"d:\KeepRunning\flower-diy\assets\wraps"

    all_saved = []
    # Sheet 2: zero shadow, all 8 distinct iconic styles
    all_saved += extract_selected(
        os.path.join(up, "media_1796880104421_8e7745e8.jpg"),
        out_dir,
        {
            (0, 0): ("wrap_kraft", False),
            (0, 1): ("wrap_pink_lace", False),
            (0, 2): ("wrap_french_floral", False),
            (0, 3): ("wrap_velvet_wine", False),
            (1, 0): ("wrap_avocado_grid", False),
            (1, 1): ("wrap_white_lace", True),
            (1, 2): ("wrap_calligraphy", False),
            (1, 3): ("wrap_blue_gold", False),
        },
        remove_floor_shadow=False,
    )
    # Sheet 1: 4 non-duplicate styles
    all_saved += extract_selected(
        os.path.join(up, "media_1796880094766_1d352129.jpg"),
        out_dir,
        {
            (0, 0): ("wrap_peach_ruffle", False),
            (0, 2): ("wrap_slate_gold", False),
            (1, 0): ("wrap_kraft_bag", False),
            (1, 2): ("wrap_lavender", False),
        },
        remove_floor_shadow=True,
    )
    # Sheet 3: 5 non-duplicate sculptural & basket styles
    all_saved += extract_selected(
        os.path.join(up, "media_1796880141362_26b5c15f.jpg"),
        out_dir,
        {
            (0, 1): ("wrap_shell_pink", False),
            (0, 2): ("wrap_origami_star", False),
            (0, 3): ("wrap_cream_pleat", False),
            (1, 0): ("wrap_sage_oval", False),
            (1, 1): ("wrap_boat_bag", False),
        },
        remove_floor_shadow=True,
    )

    print(f"Total wraps saved: {len(all_saved)}")
    for n, sz in all_saved:
        print(f"  {n}: {sz}")

    # Build dark-background inspection sheet for all 17 wraps
    cols, rows = 6, 3
    cw, ch = 220, 240
    board = Image.new("RGBA", (cols * cw, rows * ch), (46, 56, 52, 255))
    for i, (n, _) in enumerate(all_saved):
        im = Image.open(os.path.join(out_dir, f"{n}.png")).convert("RGBA")
        im.thumbnail((cw - 16, ch - 20), Image.Resampling.LANCZOS)
        r, c = divmod(i, cols)
        board.alpha_composite(im, (c * cw + (cw - im.width) // 2, r * ch + (ch - im.height) // 2))
    board.convert("RGB").save(r"d:\KeepRunning\flower-diy\scripts\_wraps_cutout_check.jpg", quality=92)
    print("Saved _wraps_cutout_check.jpg")
