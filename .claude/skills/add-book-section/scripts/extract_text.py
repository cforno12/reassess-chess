#!/usr/bin/env python3
"""Extract the text of a page range from the book PDF, one block per page, labelled with PDF and book page.

    python3 -I extract_text.py BOOK.pdf --pages 45-120 --offset 14 --out WORK/text.txt
    python3 -I extract_text.py BOOK.pdf --pages 1-20                    # table of contents (no offset needed)
    python3 -I extract_text.py BOOK.pdf --guess-offset                  # PDF page minus printed page number

The PDF is a scan with OCR text, so the output has systematic errors (b/h, f/£/B, l/1, S/5/8, e/c): it is for
reading and locating, never a source of moves to paste without checking the printed page.
Needs pdftotext (poppler). Writes only where --out points; keep that outside the repository."""
import argparse, collections, re, subprocess, sys


def pages_text(pdf, first=None, last=None):
    cmd = ['pdftotext', '-layout']
    if first: cmd += ['-f', str(first)]
    if last: cmd += ['-l', str(last)]
    out = subprocess.run(cmd + [pdf, '-'], capture_output=True, text=True, errors='replace').stdout
    return out.split('\f')


def tidy(p):
    p = re.sub(r'\n\s*\n+', '\n', p)
    return re.sub(r'[ \t]{2,}', ' ', p).strip()


def guess_offset(pdf):
    """Running heads look like '32 HOW TO REASSESS…' (left pages) or '…MINOR PIECES 33' (right pages)."""
    diffs = collections.Counter()
    for i, p in enumerate(pages_text(pdf)):
        head = next((l for l in p.splitlines() if l.strip()), '')
        m = re.match(r'\s*(\d{1,3})\s+[A-Z]', head) or re.search(r'[A-Z]\s+(\d{1,3})\s*$', head)
        if m and ('REASSESS' in head.replace(' ', '') or 'PART' in head.replace(' ', '') or 'ANSWERS' in head.replace(' ', '')):
            diffs[(i + 1) - int(m.group(1))] += 1
    return diffs.most_common(3)


def main():
    a = argparse.ArgumentParser()
    a.add_argument('pdf')
    a.add_argument('--pages', help='PDF page range, e.g. 45-120')
    a.add_argument('--offset', type=int, default=None, help='PDF page minus book page, to label book pages')
    a.add_argument('--out', help='write here instead of stdout')
    a.add_argument('--guess-offset', action='store_true')
    o = a.parse_args()
    if o.guess_offset:
        for off, n in guess_offset(o.pdf):
            print(f'offset {off}: {n} running heads agree (book page = PDF page - {off})')
        return
    first, last = (map(int, o.pages.split('-')) if o.pages else (1, None))
    blocks = []
    for j, p in enumerate(pages_text(o.pdf, first, last)):
        n = first + j
        if last and n > last: break
        label = f'PDF {n}' + (f' / book {n - o.offset}' if o.offset is not None else '')
        blocks.append(f'===== {label}\n{tidy(p)}')
    text = '\n'.join(blocks) + '\n'
    if o.out:
        open(o.out, 'w').write(text)
        print(f'{len(blocks)} pages, {len(text)} characters -> {o.out}', file=sys.stderr)
    else:
        sys.stdout.write(text)


if __name__ == '__main__':
    main()
