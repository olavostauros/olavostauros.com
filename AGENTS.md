# olavostauros.com

This public portfolio helps people understand Olavo's work at Jotha Prime,
verify papiro's Hack Brasil result and try papiro and Usher on a phone.

Codex and subagents choose their own approach, tools and checks within the
assigned scope. Use the context relevant to the task.

- [Mission](.agents/docs/MISSION.md) explains what visitors need.
- [Specification](.agents/docs/SPECIFICATION.md) covers public content,
  evidence, mobile behavior and release decisions.
- [README](README.md#verification) lists local checks. Verify the result,
  fix regressions and report what you tested and any remaining gaps.

Write concise Brazilian Portuguese for visitors and English for code and
documentation. Keep factual figures in [facts.ts](src/data/facts.ts).
Check the [original evidence](.agents/docs/SPECIFICATION.md#verification)
before changing a claim or its check date.

Keep campaign material, client data, private repository names, codenames,
internal infrastructure and personal details about others out of all
files, builds and commit messages. Leave the separate campaign workspace
untouched. Plantão and its links remain excluded.

Local edits, builds and previews need no approval. Obtain Olavo's explicit
go-ahead before pushing, deploying or changing DNS. A push to `main`
triggers the [Pages workflow](.github/workflows/deploy.yml).
