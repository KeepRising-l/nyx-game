"""高精度去白边 & 抠图净化脚本：
针对白底素材抠图残留的 1~3px 亮白/浅绿白边、细密叶材内部白雾（文竹/铁线蕨）以及切图孤立杂点，
使用局部深层前景色 + Color-Line Alpha Matting 精确去除白底溢色，同时严格保护纯白花瓣、白瓷器与丝绒蕾丝高光。

用法：
  python scripts/clean_halos.py --preview   # 仅生成前后对比预览图，不改原图
  python scripts/clean_halos.py --apply     # 净化 assets/ 下全部透明 PNG（运行后需再跑 build_assets_js.py）
"""
import argparse
import glob
import os
import sys
import cv2
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")

# 羽状细密植物：缝隙里的半白背景容易连成片，放宽边缘净化半径
FEATHERY = {"asparagus_fern", "maidenhair_fern"}
# 极细碎小花：不做激进孤岛清理，避免误删散落花蕾
FRAGILE_ISLANDS = {"babys_breath", "lily_of_valley", "statice_purple", "maidenhair_fern", "asparagus_fern"}
# 含纯白蕾丝/浅白主体的包装，只做极克制的暗色边去白边
CONSERVATIVE_WRAP = {"wrap_white_lace", "wrap_pink_lace", "wrap_cream_pleat", "wrap_velvet_wine"}


# 含纯白花瓣/大面积白斑的植物（绝不能把内部纯白当成背景洞抠掉）
HAS_WHITE_PARTS = {
    "lily_white", "daisy_white", "tulip_white", "anemone_white", "babys_breath",
    "lily_of_valley", "caladium",
}


def remove_stray_islands(rgba, stem_name):
    """清除从网格图切分时带进来的远离主体的孤立小杂点（如 orchid_pink/palm_frond/maidenhair_fern 边缘碎块）。"""
    if stem_name in ("babys_breath", "lily_of_valley", "statice_purple", "asparagus_fern"):
        return rgba
    a = rgba[:, :, 3]
    fg = (a > 24).astype(np.uint8)
    n, labels, stats, _ = cv2.connectedComponentsWithStats(fg, connectivity=8)
    if n <= 2:
        return rgba
    main_id = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    main_mask = (labels == main_id)
    dist_to_main = distance_transform_edt(~main_mask)
    out = rgba.copy()
    for cid in range(1, n):
        if cid == main_id:
            continue
        area = int(stats[cid, cv2.CC_STAT_AREA])
        comp = (labels == cid)
        min_d = float(dist_to_main[comp].min())
        if stem_name == "maidenhair_fern":
            if area < 60 and min_d > 16.0:
                out[comp] = 0
        elif (area < 220 and min_d > 10.0) or (area < 45 and min_d > 4.0):
            out[comp] = 0
    return out


def clean_asset_rgba(rgba_in, sub, stem_name):
    """对单张 RGBA 素材做高精度 Color-Line 去白边与内部白雾净化。"""
    rgba = rgba_in.copy()
    if sub in ("flowers", "greens"):
        rgba = remove_stray_islands(rgba, stem_name)

    h, w, _ = rgba.shape
    rgb = rgba[:, :, :3].astype(np.float32)
    alpha = rgba[:, :, 3].astype(np.float32) / 255.0

    fg_bin = (alpha > 0.04).astype(np.uint8)
    if not fg_bin.any():
        return rgba

    # 到透明背景的欧氏距离（含画布边界外扩 1px，避免贴边像素漏检）
    fg_pad = cv2.copyMakeBorder(fg_bin, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0)
    dist_in = cv2.distanceTransform(fg_pad, cv2.DIST_L2, 5)[1:-1, 1:-1]

    diff_w = 255.0 - rgb
    dist_w = np.sqrt(np.sum(diff_w * diff_w, axis=2))
    lum = rgb.mean(axis=2)
    chroma = rgb.max(axis=2) - rgb.min(axis=2)
    r_ch, g_ch, b_ch = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]

    is_plant = sub in ("flowers", "greens")
    pure_green_plant = (sub == "greens") and (stem_name not in HAS_WHITE_PARTS)

    # 1. 找到可信的“深层实体前景色”像素（避开泛白边缘与内部残留白底），用来推断边缘真实色
    if stem_name == "asparagus_fern":
        # 文竹叶针极细：只采真正浓郁的绿色叶针作为前景色参考，避免被白雾拉浅
        solid_fg = (alpha > 0.80) & (lum < 148.0) & (g_ch > r_ch + 4.0) & (g_ch > b_ch + 6.0)
        if solid_fg.sum() < 80:
            solid_fg = (alpha > 0.80) & (lum < 165.0) & (chroma > 20.0)
    elif pure_green_plant:
        # 纯绿叶类（铁线蕨/青枫/棕榈/尤加利等）本身不含纯白花瓣：
        # 任何高亮低彩度像素（lum>195 & chroma<30）都是残留白底，绝不纳入实体参考色
        solid_fg = (alpha > 0.90) & (
            (dist_in >= 3.2) | ((dist_in >= 1.5) & ((dist_w > 110.0) | (chroma > 42.0)))
        )
        not_leaf = ((lum > 192.0) & (chroma < 32.0)) | ((dist_in <= 3.0) & (lum > 175.0) & (chroma < 48.0))
        solid_fg = solid_fg & (~not_leaf)
    elif is_plant:
        solid_fg = (alpha > 0.94) & (
            (dist_in >= 3.6)
            | ((dist_in >= 1.8) & ((dist_w > 105.0) | (chroma > 46.0)))
        )
        pale_edge = (dist_in <= 3.0) & (lum > 185.0) & (chroma < 52.0)
        solid_fg = solid_fg & (~pale_edge)
        # 非纯白花材：排除叶茎间残留的孤立纯白背景像素进入参考色
        if stem_name not in HAS_WHITE_PARTS:
            solid_fg = solid_fg & (~((lum > 218.0) & (chroma < 20.0)))
    else:
        # 花瓶 / 包装 / 丝带：只把深层不透明像素视为参考前景色
        solid_fg = (alpha > 0.96) & (dist_in >= 3.2)

    if not solid_fg.any():
        solid_fg = alpha > 0.90
    if not solid_fg.any():
        return rgba

    _, indices = distance_transform_edt(~solid_fg, return_indices=True)
    f_local = rgb[indices[0], indices[1]]

    # 2. 计算 Color-Line 投影：C = a * F_local + (1 - a) * 255
    v = 255.0 - f_local
    d = 255.0 - rgb
    denom = np.sum(v * v, axis=2)
    dot_dv = np.sum(d * v, axis=2)
    f_lum = f_local.mean(axis=2)
    f_chr = f_local.max(axis=2) - f_local.min(axis=2)

    # 只有局部深层主体确实是“非纯白”（绿叶、彩色花瓣、深色器皿/丝绒）时，才启用去白边；
    # 白百合、白雏菊、白铃兰钟形花朵、白瓷、白蕾丝等 f_lum 高且低彩度的区域完全受保护！
    colored_fg = (denom > 6000.0) & ((f_lum < 192.0) | (f_chr > 40.0))

    # 3. 确定需要净化的过渡带
    if stem_name in ("asparagus_fern", "maidenhair_fern"):
        # 文竹与铁线蕨：细密小叶间夹杂大量未抠净白底，全图绿色前景统一剥离白雾与夹缝白底
        band = (alpha > 0.01) & colored_fg
    elif is_plant:
        band = (alpha > 0.01) & (dist_in <= 3.2) & colored_fg
    else:
        band = (alpha > 0.01) & (dist_in <= 2.2) & colored_fg

    # 额外部位：植物内部被较暗绿叶/花茎夹住的纯白背景小缝隙（如 gerbera_orange 底部两茎之间）
    if is_plant and stem_name not in ("asparagus_fern", "maidenhair_fern"):
        trapped_cand = (
            (alpha > 0.35)
            & (lum > 206.0)
            & (chroma < 26.0)
            & (f_lum < 158.0)
            & colored_fg
        )
        if stem_name in HAS_WHITE_PARTS:
            # 含白花的植物（如铃兰）：只清理很小的、紧贴绿茎叶的夹缝白点，绝不伤白花瓣
            trapped_cand = trapped_cand & (dist_in <= 5.0) & (f_chr > 28.0)
        if trapped_cand.any():
            n_t, t_lab, t_st, _ = cv2.connectedComponentsWithStats(trapped_cand.astype(np.uint8), connectivity=8)
            max_area = 90 if stem_name in HAS_WHITE_PARTS else 500
            for cid in range(1, n_t):
                if t_st[cid, cv2.CC_STAT_AREA] <= max_area:
                    band[t_lab == cid] = True

    alpha_cl = np.clip(dot_dv / np.maximum(denom, 1.0), 0.0, 1.0)

    new_alpha = alpha.copy()
    new_rgb = rgb.copy()

    # 4. 仅在“观测像素比局部深层前景明显更偏白”的像素上压低 alpha 并剥离白底溢色
    whiter_than_fg = band & ((lum - f_lum) > 14.0)

    if stem_name == "asparagus_fern":
        # 文竹：彻底剥除针叶间的白雾，留出通透鲜嫩的绿针叶
        t = np.clip((alpha_cl - 0.24) / 0.56, 0.0, 1.0)
        a_target = np.where(alpha_cl < 0.28, 0.0, np.where(alpha_cl < 0.80, np.power(t, 1.3), 1.0))
        new_alpha[whiter_than_fg] = np.minimum(new_alpha[whiter_than_fg], a_target[whiter_than_fg])
    elif stem_name == "maidenhair_fern":
        # 铁线蕨：既清除外圈白边，又清除小扇叶间残留的成块白底
        t = np.clip((alpha_cl - 0.20) / 0.58, 0.0, 1.0)
        a_target = np.where(alpha_cl < 0.25, 0.0, np.where(alpha_cl < 0.78, np.power(t, 1.25), 1.0))
        # 对夹缝中极白区域（lum>195 & chroma<35）全图直接扣净，对叶片本体只处理边界与泛白像素
        clean_mask = whiter_than_fg & ((dist_in <= 3.6) | ((lum > 188.0) & (chroma < 38.0)))
        new_alpha[clean_mask] = np.minimum(new_alpha[clean_mask], a_target[clean_mask])
    else:
        edge_strength = np.clip((3.4 - dist_in) / 1.4, 0.4, 1.0)
        if not is_plant:
            edge_strength = np.clip((2.4 - dist_in) / 1.2, 0.35, 1.0)
        t = np.clip((alpha_cl - 0.14) / 0.58, 0.0, 1.0)
        a_clean = np.where(alpha_cl < 0.20, 0.0, np.where(alpha_cl < 0.72, np.power(t, 1.25), np.minimum(1.0, alpha_cl * 1.12)))
        blended_a = new_alpha * (1.0 - edge_strength) + np.minimum(new_alpha, a_clean) * edge_strength
        harsh_white = whiter_than_fg & ((dist_in <= 2.4) | (lum > 206.0)) & (dist_w < 62.0) & (chroma < 45.0)
        new_alpha[whiter_than_fg] = np.minimum(new_alpha[whiter_than_fg], blended_a[whiter_than_fg])
        new_alpha[harsh_white] = np.minimum(new_alpha[harsh_white], a_clean[harsh_white])

    # 5. 边缘去白底溢色（Color Decontamination）
    decontam = (new_alpha > 0.02) & colored_fg & (
        whiter_than_fg | ((new_alpha < 0.98) & (dist_in <= 3.2))
    )
    if decontam.any():
        eff_a = np.maximum(np.minimum(new_alpha[decontam], alpha_cl[decontam]), 0.18)[:, None]
        unmix = np.clip((rgb[decontam] - (1.0 - eff_a) * 255.0) / eff_a, 0.0, 255.0)
        w_local = np.clip(0.88 - 0.55 * alpha_cl[decontam], 0.42, 0.92)[:, None]
        new_rgb[decontam] = (1.0 - w_local) * unmix + w_local * f_local[decontam]

    # 6. 清理极低透明度幽灵像素
    dead = new_alpha < 0.03
    new_alpha[dead] = 0.0
    new_rgb[dead] = 0.0

    # 轻微平滑 1px 半透明边缘（仅对植物外圈非零半透明，消除硬锯齿）
    out = np.dstack([
        np.clip(np.round(new_rgb), 0, 255).astype(np.uint8),
        np.clip(np.round(new_alpha * 255.0), 0, 255).astype(np.uint8),
    ])
    return out


def make_preview(out_path):
    picks = [
        ("greens", "asparagus_fern"),
        ("greens", "maidenhair_fern"),
        ("greens", "maple_green"),
        ("greens", "palm_frond"),
        ("flowers", "gerbera_orange"),
        ("flowers", "lily_of_valley"),
        ("flowers", "orchid_pink"),
        ("flowers", "lily_white"),
        ("flowers", "babys_breath"),
        ("vases", "celadon_vase_hq"),
        ("vases", "black_matte"),
        ("wraps", "wrap_velvet_wine"),
    ]
    cols, rows = 4, 3
    cw, ch = 260, 320
    board = Image.new("RGBA", (cols * cw, rows * ch), (56, 68, 60, 255))
    draw = ImageDraw.Draw(board)
    for i, (sub, stem) in enumerate(picks):
        p = os.path.join(ASSETS, sub, stem + ".png")
        rgba = np.array(Image.open(p).convert("RGBA"))
        cleaned = clean_asset_rgba(rgba, sub, stem)
        im = Image.fromarray(cleaned, mode="RGBA")
        im.thumbnail((cw - 24, ch - 38), Image.Resampling.LANCZOS)
        r, c = divmod(i, cols)
        x = c * cw + (cw - im.width) // 2
        y = r * ch + (ch - 26 - im.height) // 2
        board.alpha_composite(im, (x, y))
        draw.text((c * cw + 8, r * ch + ch - 22), stem + ".png", fill=(230, 225, 215, 255))
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    board.convert("RGB").save(out_path)
    print("Preview saved:", out_path)


def apply_all():
    count = 0
    for sub in ("flowers", "greens", "vases", "wraps", "decos"):
        d = os.path.join(ASSETS, sub)
        if not os.path.isdir(d):
            continue
        for p in sorted(glob.glob(os.path.join(d, "*.png"))):
            name = os.path.basename(p)
            if name.endswith("_sheet.png"):
                continue
            stem = name[:-4]
            rgba = np.array(Image.open(p).convert("RGBA"))
            cleaned = clean_asset_rgba(rgba, sub, stem)
            Image.fromarray(cleaned, mode="RGBA").save(p, optimize=True)
            count += 1
    print(f"Cleaned {count} PNG assets cleanly.")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", type=str, default="", help="Generate dark-bg preview image at path")
    ap.add_argument("--apply", action="store_true", help="Clean all assets in place")
    args = ap.parse_args()
    if args.preview:
        make_preview(args.preview)
    elif args.apply:
        apply_all()
    else:
        ap.print_help()
