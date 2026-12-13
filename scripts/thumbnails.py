#!/usr/bin/env python3
"""店舗写真（800×600 WebP）から表示用サムネイルを生成する。

public/images/shops/*.webp を読み、
public/images/shops/thumb-320/ と thumb-560/ に同名で書き出す。
新規店の写真を追加したら、このスクリプトを実行してからデプロイする。
要 Pillow（pip install Pillow）。
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'public' / 'images' / 'shops'
WIDTHS = (320, 560)

def main() -> None:
    made = skipped = 0
    for src in sorted(SRC.glob('*.webp')):
        for width in WIDTHS:
            dest = SRC / f'thumb-{width}' / src.name
            dest.parent.mkdir(parents=True, exist_ok=True)
            if dest.exists() and dest.stat().st_mtime >= src.stat().st_mtime:
                skipped += 1
                continue
            with Image.open(src) as image:
                resized = image.convert('RGB').resize(
                    (width, round(width * 3 / 4)), Image.Resampling.LANCZOS
                )
                resized.save(dest, 'WEBP', quality=72, method=6)
            made += 1
    print(f'thumbnails: made {made}, skipped {skipped}')

if __name__ == '__main__':
    main()
