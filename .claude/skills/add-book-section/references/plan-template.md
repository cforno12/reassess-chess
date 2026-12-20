# Plan template

The plan is `docs/part<N>-<section>-plan.md` (e.g. `docs/part2-bishops-plan.md`). `docs/part2-knights-plan.md` is a
complete example; follow its shape. The plan is read twice: by the user before they say go, and by whoever builds
it, possibly in a later session without this conversation. So it has to stand alone: book pages, diagram
numbers, the book's moves, and what each lesson step will ask.

Write the book's moves exactly as printed (annotation marks included, and none the book doesn't print), corrected
for OCR against the page.

```markdown
# <Section title>: research and course plan

Plan for <where it sits: Part N, "<Part title>", chapter "<Chapter title>"> of *How to Reassess Your Chess* (4th ed.).
Nothing here is built yet.        ← later replaced by "**Status: built** as `chapters/partN.js` …" plus differences

## 1. Scope
| | Book pages | PDF pages* | Diagrams |
|---|---|---|---|
| Lessons | … | … | … |
| Tests … | … | … | … |
| Answers to tests … | … | … | … |
\* PDF page = book page + 14 (the uploaded 4th-edition PDF).
<One line on what's out of scope, and where it fits later.>

## 2. What the section teaches
<In the book's order, one short paragraph or bullet group per subsection: the idea, the diagrams that carry it
(number, game, page), the key moves as printed, and the RULE/PHILOSOPHY boxes in paraphrase. Then the summary's
added points.>

### The tests (answers pp. …)
| # | Diagram, level | Game | Book answer | What it tests |

## 3. Positions
### 3.1 Inventory
| Diagram | Page | To move | Source | FEN | Status |
<Every diagram. Source: the game, "constructed", or the author's analysis (say which). FEN and "verified" for the
ones replayed from a game score whose proof sheet matched the print; "to copy" for the rest. Note diagrams with no
printed side to move, X marks or other printed markers, and which copies have little line evidence.>

### 3.2 OCR traps and print errors seen in this section
<Real examples from these pages: what the extracted text says vs. what the book prints; then the book's own errors,
each with how the lessons handle it (or a decision).>

## 4. Course design
### 4.1 Principles
<Point to CLAUDE.md's content rules rather than repeating them; add anything specific to this section.>
### 4.2 Lessons
**1. `module-id` · Title** (pp. …; Diagrams …)
- <step type>: <what it asks or shows, with the book's moves>
- …
### 4.3 The test
<One graded step per book test: type, `ok`, the `wrong` moves the book refutes, `ref` mapping, level in the question,
paraphrased answer in `after.text`.>

## 5. App changes
<Usually none: say so. Otherwise the smallest change, with why.>

## 6. Build steps
<Copy positions and check them; write the modules; validate (+ --engine); walkthrough; hover-check; PR.>

## 7. Things to flag
<Expected engine disagreements, book corrections of famous games, "theatrical" or approximate lines, tests where the
book admits several good moves, very hard tests, quotes from other people (keep attribution).>

## 8. Decisions
<Numbered, each with your recommendation first. Only real choices: scope, test format, anything where the book
leaves room. These are what the user answers before the build.>
```
