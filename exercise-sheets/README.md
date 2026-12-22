# Exercise sheets

There is one sheet per lesson. Each sheet has four problems and is worth 20 points. The tutor grades them.

| | |
| --- | --- |
| **Sheets** | The `.md` files here, also linked at the end of every lesson |
| **Download all** | [`exercise-sheets.zip`](../frontend/downloads/exercise-sheets.zip) |
| **Marking keys** | `solutions/`. Open them after you hand in a sheet |

## Open a sheet

The sheets are plain Markdown, so any text editor can open them. Formulas are written as LaTeX between `$` signs, for example $p=0.7$. A Markdown app with math support shows them as real formulas.

- **macOS:** use [Preview++](https://YOUR-PREVIEW-PLUS-PLUS-LINK).
- **Windows, Linux and macOS:** use [Obsidian](https://obsidian.md). Open the `exercise-sheets` folder as a vault, then switch between editing and reading view with Ctrl+E (Cmd+E on macOS).

GitHub also shows the formulas when you open a sheet there.

## Hand in a sheet

1. Read the lesson, close it and work through the sheet.
2. Type your answers into the `.md` file under each **Your answer:** line. You can also write by hand and take a photo.
3. Attach your answers and [AI-Engineering-Tutor.md](../tutor/AI-Engineering-Tutor.md) to a chat and write “Grade my exercise sheet 01.”

You get points for each problem and one follow-up question about your own answer. Then you can revise. The tutor keeps your first score.

The points show you what to repeat. They are not an official grade, and a chatbot can make mistakes when it grades. If a result looks wrong, ask which line of the marking key it used.

## Edit a sheet

Change the sheet and its marking key in `solutions/` together. Keep the `## Problem` headings and the **Your answer:** lines, because the tutor build uses them. Then run:

```sh
python3 frontend/sync.py
```
