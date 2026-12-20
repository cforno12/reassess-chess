#!/usr/bin/env python3
"""Proof sheets: each book diagram (labelled crop from crop_diagrams.py) beside a board drawn from its FEN.

    python3 -I proof_sheet.py WORK/positions.json WORK/crops --out WORK/proof

Writes WORK/proof-1.png, proof-2.png, … with four diagrams each. Look at every sheet and compare rank by rank:
piece, color and square. Copying errors that stay legal (a king on d4 instead of c4, a missing pawn) only show
up here. positions.json is the same file check_positions.js reads; crops are found as <id>.png (D38 -> D38.png)."""
import argparse, json, os
from PIL import Image, ImageDraw, ImageFont

GLYPH = {'K': '♔', 'Q': '♕', 'R': '♖', 'B': '♗', 'N': '♘', 'P': '♙', 'k': '♚', 'q': '♛', 'r': '♜', 'b': '♝', 'n': '♞', 'p': '♟'}


def font(size, bold=False):
    name = 'DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf'
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/' + name, size)
    except OSError: return ImageFont.load_default()


def board(fen, s=46):
    im = Image.new('RGB', (8 * s + 30, 8 * s + 30), 'white'); d = ImageDraw.Draw(im)
    pf, lf = font(40), font(26, True)
    for r, row in enumerate(fen.split()[0].split('/')):
        f = 0
        for ch in row:
            for _ in range(int(ch) if ch.isdigit() else 1):
                d.rectangle([30 + f * s, r * s, 30 + f * s + s, r * s + s], fill=(150, 150, 150) if (r + f) % 2 else (240, 240, 240))
                if not ch.isdigit(): d.text((30 + f * s + 3, r * s - 2), GLYPH[ch], fill='black', font=pf)
                f += 1
    for i in range(8):
        d.text((30 + i * s + 15, 8 * s + 2), 'abcdefgh'[i], fill='red', font=lf)
        d.text((5, i * s + 8), str(8 - i), fill='red', font=lf)
    return im


def main():
    a = argparse.ArgumentParser()
    a.add_argument('positions'); a.add_argument('crops'); a.add_argument('--out', required=True)
    o = a.parse_args()
    items = list(json.load(open(o.positions)).items())
    lf = font(26, True)
    for n in range(0, len(items), 4):
        chunk = items[n:n + 4]
        im = Image.new('RGB', (1600, ((len(chunk) + 1) // 2) * 440), 'white'); d = ImageDraw.Draw(im)
        for i, (pid, p) in enumerate(chunk):
            x, y = (i % 2) * 800 + 10, (i // 2) * 440
            crop = os.path.join(o.crops, pid + '.png')
            if os.path.exists(crop): im.paste(Image.open(crop).convert('RGB').resize((380, 380)), (x, y + 30))
            else: d.text((x + 20, y + 200), 'no crop ' + pid + '.png', fill='red', font=lf)
            im.paste(board(p['fen']), (x + 390, y + 30))
            side = 'White' if p['fen'].split()[1] == 'w' else 'Black'
            d.text((x, y), f"{pid}  {side} to move  ({p.get('source', 'copied')})", fill='blue', font=lf)
        path = f'{o.out}-{n // 4 + 1}.png'
        im.save(path); print(path)


if __name__ == '__main__':
    main()
