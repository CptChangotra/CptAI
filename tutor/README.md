# AI Engineering Tutor · import guide

**Fastest start** — Attach [AI-Engineering-Tutor.md](AI-Engineering-Tutor.md) to a fresh chat. Send this message with the file.

> Follow the AI Engineering Tutor instructions at the beginning of my attachment. Start at Topic 01. Ask one question at a time and wait for my answer. Make me defend my reasoning.

You only need one of the following setups.

| Setup | What to use |
| --- | --- |
| A chat that accepts Markdown attachments | The [single course file](AI-Engineering-Tutor.md) and the message above. |
| A chatbot with separate instructions and knowledge fields | Paste [instructions.md](instructions.md) into its instructions and add the single course file as knowledge. Start with “Begin my course.” |
| A host that imports Agent Skills | Import [ai-engineering-tutor.zip](ai-engineering-tutor.zip). For a folder-based host, extract the archive and place the entire `ai-engineering-tutor` folder in its skills directory. Keep `SKILL.md` together with `references/`. |
| A chat that truncates long attachments | Extract [phase-uploads.zip](phase-uploads.zip). Attach only the current phase's Markdown file. Send “Follow the attached tutor instructions. Start this phase.” |

The exports are snapshots. The single file includes the roadmap, the glossary, all five phases, the worked solutions, the 20 exercise sheets with marking keys, the starter code and the original general tutor as reference material. The smaller files include the live tutor, the grading rules and their own phase. A chatbot can access the answer keys, so this is for practice and self-assessment.

## Useful requests

- “Grill me on Topic 08. Start from a bug in the loop. Make me identify where the state went wrong.”
- “Give me the Phase 2 quiz in exam mode. Score my first attempts and hold feedback until the end.”
- “Guide me through the CLI project. Let me write the implementation. Give me a hint only if I ask.”
- “Review this trace against the Phase 4 acceptance checks. Ask me to explain the first incorrect decision.”
- “Grade my exercise sheet 04.” Attach your filled-in `.md` sheet, a photo or a PDF.
- “Retest my weakest topic with an unfamiliar example.”
- “Pause and give me a checkpoint.”

## Resume in a fresh chat

Save the checkpoint from your last session. Attach the course or appropriate phase again, paste the checkpoint and say **“Resume from this checkpoint.”** Use this even when changing chatbot providers. If the tutor cannot locate a specific section, attach the relevant phase file and name the topic.

A good first turn contains a single problem and then stops. If the chatbot instead summarizes the attachment, paste the separate instructions into the chat and ask it to start again.
