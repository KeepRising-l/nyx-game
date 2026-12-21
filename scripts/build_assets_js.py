"""把 assets/ 里的透明 PNG 打包成 js/assets-data.js（base64），
这样 index.html 双击 (file://) 也能正常玩、并能保存图片（不会触发 canvas 跨域污染）。
用法：python scripts/build_assets_js.py
"""
import base64
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")
OUT = os.path.join(ROOT, "js", "assets-data.js")

data = {}
for sub in ["vases", "wraps", "flowers", "greens", "decos", "bgs"]:
    d = os.path.join(ASSETS, sub)
    if not os.path.isdir(d):
        continue
    for f in sorted(os.listdir(d)):
        if f.endswith("_sheet.png"):
            continue
        if f.endswith(".png"):
            mime, stem = "image/png", f[:-4]
        elif f.endswith(".jpg") or f.endswith(".jpeg"):
            mime, stem = "image/jpeg", os.path.splitext(f)[0]
        else:
            continue
        with open(os.path.join(d, f), "rb") as fh:
            b64 = base64.b64encode(fh.read()).decode("ascii")
        data[f"{sub}/{stem}"] = f"data:{mime};base64," + b64

os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w", encoding="utf-8") as fh:
    fh.write("window.ASSET_DATA=" + json.dumps(data, separators=(",", ":")) + ";\n")
print(f"packed {len(data)} images -> {OUT} ({os.path.getsize(OUT)/1e6:.1f} MB)")
