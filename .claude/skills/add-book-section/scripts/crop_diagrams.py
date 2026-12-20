#!/usr/bin/env python3
"""Find every chess diagram on a range of PDF pages, crop it, and add file/rank labels for reading squares.

    python3 -I crop_diagrams.py BOOK.pdf --pages 45-67 --offset 14 --out WORK/crops

Writes one PNG per board, named by the diagram number printed above it (D38.png, D67a.png), or p062-1.png when
no "Diagram N" caption is found, plus WORK/crops/index.json:
    [{"diagram": "38", "file": "D38.png", "pdf_page": 62, "book_page": 48, "to_move": "White"}, ...]
A second board with the same caption never overwrites the first: it gets a suffix and a WARNING line.
Answer pages reprint the test diagrams smaller (not detected) and add "a" diagrams inside the answer lines; crop
those into a separate --out folder if you want them at all.
"to_move" is read from the caption under the board ("White to move" / "Black to move"); null means the book
prints none (illustrations) or the OCR missed it, so check the page. The labels are drawn outside the frame and
are approximate at the edges: always read squares against the board itself, and look for printed X marks, which
are square markers, not pieces.
Needs pdftoppm and pdftotext (poppler), Pillow and numpy. Keep --out outside the repository: the crops are
the book's images."""
import argparse, json, os, re, subprocess, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont

DPI = 300
DARK = 110          # grey level below which a pixel counts as ink


def render(pdf, page, tmp):
    base = os.path.join(tmp, 'pg')
    subprocess.run(['pdftoppm', '-r', str(DPI), '-gray', '-png', '-f', str(page), '-l', str(page), pdf, base],
                   capture_output=True)
    f = next(x for x in os.listdir(tmp) if x.startswith('pg') and x.endswith('.png'))
    path = os.path.join(tmp, f)
    im = Image.open(path).convert('L'); im.load(); os.remove(path)
    return im


def hlines(ink, minlen):
    """Horizontal ink runs at least minlen long: (y, x0, x1)."""
    out = []
    for y in range(ink.shape[0]):
        row = ink[y]
        if row.sum() < minlen: continue
        d = np.diff(np.concatenate(([0], row.astype(np.int8), [0])))
        for s, e in zip(np.where(d == 1)[0], np.where(d == -1)[0]):
            if e - s >= minlen: out.append((y, s, e))
    return out


def boards(im):
    """Square frames: a long horizontal line with another one about a frame-width below it, same x-span."""
    ink = np.array(im) < DARK
    lines = hlines(ink, minlen=int(1.3 * DPI))          # boards are 1.4–1.8 inches wide in this book
    found, used = [], set()
    for i, (y, x0, x1) in enumerate(lines):
        if i in used: continue
        w = x1 - x0
        for j in range(len(lines) - 1, i, -1):          # farthest matching line first: the frame's bottom edge
            y2, a0, a1 = lines[j]
            if abs(a0 - x0) < 15 and abs(a1 - x1) < 15 and abs((y2 - y) - w) < 0.06 * w:
                found.append((x0, y, x1, y2))
                used.update(k for k in range(i, j + 1) if abs(lines[k][1] - x0) < 15 and abs(lines[k][2] - x1) < 15)
                break
    # A board's inner frame can pass as a second, smaller board: keep only boxes not inside a bigger one.
    inside = lambda a, b: a != b and a[0] >= b[0] - 5 and a[1] >= b[1] - 5 and a[2] <= b[2] + 5 and a[3] <= b[3] + 5
    return [b for b in found if not any(inside(b, o) for o in found)]


def words(pdf, page):
    """(text, x0, y0, x1, y1) in pixels at DPI, from pdftotext -bbox."""
    html = subprocess.run(['pdftotext', '-bbox', '-f', str(page), '-l', str(page), pdf, '-'],
                          capture_output=True, text=True, errors='replace').stdout
    k = DPI / 72
    return [(t, float(a) * k, float(b) * k, float(c) * k, float(d) * k) for a, b, c, d, t in
            re.findall(r'xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>', html)]


def caption(ws, box):
    """The 'Diagram N' above the board and 'White/Black to move' below it."""
    x0, y0, x1, y1 = box
    num = None
    for i, (t, a, b, c, d) in enumerate(ws):
        if t == 'Diagram' and x0 - 60 < a < x1 and y0 - 330 < b < y0:
            digits = ''
            for t2, a2, b2, c2, d2 in ws[i + 1:i + 4]:          # OCR sometimes splits "39" into "3" "9"
                if abs(b2 - b) < 10 and re.fullmatch(r'\d+[a-z]?', t2) and not re.search('[a-z]', digits): digits += t2
                else: break
            if re.fullmatch(r'\d+[a-z]?', digits): num = digits          # "67a": a position inside an answer line
    to_move = None
    for t, a, b, c, d in ws:
        if y1 < b < y1 + 200 and x0 - 60 < a < x1 and t.lower() == 'to':
            prev = [w for w in ws if abs(w[2] - b) < 10 and w[3] <= a + 2 and a - w[3] < 40]
            if prev:
                p = prev[-1][0]
                to_move = 'Black' if 'lack' in p else 'White' if 'hite' in p else None
            break
    return num, to_move


def labelled(im, box):
    x0, y0, x1, y1 = box
    b = im.crop((x0 - 2, y0 - 2, x1 + 3, y1 + 3)).convert('RGB')
    s = 700 / b.width
    b = b.resize((700, int(b.height * s)))
    m = 40
    c = Image.new('RGB', (b.width + 2 * m, b.height + 2 * m), 'white'); c.paste(b, (m, m))
    d = ImageDraw.Draw(c)
    try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
    except OSError: f = ImageFont.load_default()
    sq = b.width / 8
    for i in range(8):
        cx, cy = m + sq * (i + .5), m + sq * (i + .5)
        for (x, y, t) in ((cx - 7, 6, 'abcdefgh'[i]), (cx - 7, b.height + m + 6, 'abcdefgh'[i]),
                          (10, cy - 12, str(8 - i)), (b.width + m + 12, cy - 12, str(8 - i))):
            d.text((x, y), t, fill='red', font=f)
    return c


def main():
    a = argparse.ArgumentParser()
    a.add_argument('pdf')
    a.add_argument('--pages', required=True, help='PDF page range, e.g. 45-67')
    a.add_argument('--offset', type=int, default=0, help='PDF page minus book page')
    a.add_argument('--out', required=True)
    o = a.parse_args()
    os.makedirs(o.out, exist_ok=True)
    first, last = map(int, o.pages.split('-'))
    index = []
    with tempfile.TemporaryDirectory() as tmp:
        for page in range(first, last + 1):
            im = render(o.pdf, page, tmp)
            ws = words(o.pdf, page)
            for k, box in enumerate(sorted(boards(im), key=lambda b: (b[1] // 200, b[0])), 1):
                num, to_move = caption(ws, box)
                name = f'D{num}.png' if num else f'p{page:03d}-{k}.png'
                if any(e['file'] == name for e in index):       # never overwrite a crop made in this run
                    name = name[:-4] + f'-p{page:03d}-{k}.png'
                    print(f'WARNING: a second board captioned {num} (page {page}): saved as {name}; check which one is right')
                labelled(im, box).save(os.path.join(o.out, name))
                index.append({'diagram': num, 'file': name, 'pdf_page': page, 'book_page': page - o.offset, 'to_move': to_move})
    key = lambda d: (int(re.match(r'\d+', d).group()), d) if d else (0, '')
    index.sort(key=lambda e: (e['diagram'] is None, key(e['diagram']), e['pdf_page']))
    json.dump(index, open(os.path.join(o.out, 'index.json'), 'w'), indent=1)
    for e in index:
        print(f"{e['file']:14} PDF {e['pdf_page']:3} / book {e['book_page']:3}  {e['to_move'] or '(side to move not found)'}")
    print(f'{len(index)} diagram(s) -> {o.out}')


if __name__ == '__main__':
    main()
