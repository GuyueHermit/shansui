#!/usr/bin/env python3
"""Subset display/body fonts to only the characters rendered by the app.

Usage: python tools/build-fonts.py
Outputs: assets/fonts/msz-subset.woff2, assets/fonts/noto-serif-subset.woff2
"""
import glob
import os
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, "assets", "fonts")
SRC = os.path.join(ROOT, "src")

BASE = (
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
    " .,:;!?'\"()[]{}<>+-–—·/\\|&@#%*=~^_"
    "，。、；：？！“”‘’《》〈〉「」『』（）【】…—·～"
    "āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüńň"
    "〇一二三四五六七八九十百千万"
)

def collect_text():
    chars = set(BASE)
    for pat in ("*.js", "*.html", "*.css"):
        for p in glob.glob(os.path.join(SRC, pat)):
            with open(p, "r", encoding="utf-8") as f:
                chars.update(f.read())
    # keep only printable, drop control chars
    return "".join(sorted(c for c in chars if c.isprintable() and c not in "\r\n\t"))

def run(cmd):
    print("$", " ".join(cmd[:6]), "..." if len(cmd) > 6 else "")
    subprocess.run(cmd, check=True)

def main():
    text = collect_text()
    tmp = os.path.join(FONTS, "_chars.txt")
    with open(tmp, "w", encoding="utf-8") as f:
        f.write(text)
    print(f"unique characters: {len(text)}")
    jobs = [
        ("MaShanZheng-Regular.ttf", "msz-subset.woff2"),
        ("NotoSerifSC-VF.ttf", "noto-serif-subset.woff2"),
    ]
    for src, out in jobs:
        srcp = os.path.join(FONTS, src)
        outp = os.path.join(FONTS, out)
        if not os.path.exists(srcp):
            print(f"missing {srcp}; skipping {out}")
            continue
        run([
            sys.executable, "-m", "fontTools.subset", srcp,
            f"--text-file={tmp}",
            f"--output-file={outp}",
            "--flavor=woff2",
            "--layout-features=*",
            "--no-hinting",
            "--desubroutinize",
            "--name-IDs=*",
            "--drop-tables+=DSIG",
        ])
        print(f"  {out}: {os.path.getsize(outp)/1024:.1f} KB")
    try:
        os.remove(tmp)
    except OSError:
        pass

if __name__ == "__main__":
    main()
