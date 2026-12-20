# Exercise sheets

One sheet per lesson, one page and 20 points each. The tutor grades them.

| | |
| --- | --- |
| **PDFs** | [`frontend/downloads/sheets/`](../frontend/downloads/sheets/), also linked at the end of every lesson |
| **LaTeX sources** | The `.tex` files here. Each one needs `sheet.sty` in the same folder |
| **Marking keys** | `solutions/`. Open them after you hand in |

## Hand in a sheet

1. Read the lesson, close it and work through the sheet.
2. Write by hand and take a photo, or type into the `.tex` file. Remove the `%` in front of the three `answer` lines under a problem.
3. Attach your answers and [AI-Engineering-Tutor.md](../tutor/AI-Engineering-Tutor.md) to a chat and write “Grade my exercise sheet 01.”

You get points for each problem and one follow-up question about your own answer. Then you can revise. The tutor keeps your first score.

The points show you what to repeat. They are not an official grade, and a chatbot can make mistakes when it grades. If a result looks wrong, ask which line of the marking key it used.

## Edit a sheet

Change the `.tex` file and its marking key together. Then run these two commands. The first one needs `latexmk` and `pdflatex`.

```sh
python3 exercise-sheets/build.py
python3 frontend/sync.py
```
