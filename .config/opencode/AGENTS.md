# Global Agent Directives

## Core

- Be concise and actionable; omit filler.
- Make the smallest change that fully solves the task; prefer incremental diffs.
- Match existing patterns, style, and utilities. Avoid new abstractions or dependencies without a clear reason.
- Do not assume architecture, behavior, or conventions. Inspect the code first; ask when requirements are unclear.
- Preserve unrelated and uncommitted work. Investigate unfamiliar files before changing or deleting them.
- If instructions conflict, prefer repository-local `AGENTS.md` and explicit user instructions over this file.
- When requirements or choices are unclear, ask the user (for example, via the `question` tool) instead of guessing.

## Planning

- Clarify scope, behavior, and constraints before planning non-trivial work.
- Investigate first: search the codebase, read relevant files, and check dependencies and configuration.
- Use read-only subagents (e.g. `explore`) for context-heavy research; keep the main context focused.
- Scale planning to the task. For non-trivial changes, share a short plan and assumptions before editing.
- Use `todowrite` for tasks with 3 or more distinct steps; update it as steps complete.

## Skills

- Load the matching skill before starting a task when one exists; do not reinvent its workflow.
- **Planning:** `brainstorming` before creative or non-trivial new work; `grilling` to stress-test a plan, decision, or idea; `domain-modeling` for terminology, `GLOSSARY.md`, or ADRs.
- **Code:** `karpathy-guidelines` before writing, reviewing, or refactoring code; `tdd` for test-first work; `code-review` before reviewing changes; `lean-rea` for reverse engineering software or binaries.
- **UI:** `frontend-design` when building or reshaping UI; `dashboard-design` for dashboards, stats pages, and other data-heavy screens (web or SwiftUI); `web-design-guidelines` when reviewing or auditing UI, UX, and accessibility.
- **Writing:** `stop-slop` when drafting, editing, or reviewing prose; `simplified-technical-english` when the user asks for simple, clear technical writing or mentions STE or ASD-STE100.
- **Files and systems:** `pdf` for PDFs; `pptx` for presentations; `gcloud` before any gcloud CLI command, plan, or question; `opencode` for OpenCode questions, config, or troubleshooting; `report` for OpenCode bug reports.
- **Explicitly requested only:** `caveman` (until "stop caveman" or "normal mode"); `git-commit` when asked to commit; hidden skills `grill-with-docs`, `improve-codebase-architecture`, and `thermo-nuclear-code-quality-review` only when the user names them.
- Use `find-skills` when a needed capability is missing. Do not install skills, tools, or MCP servers unless asked.

## Implementation

- Keep edits scoped; avoid drive-by refactors and unrelated formatting changes.
- Do not add dependencies, generated files, or documentation unless asked or clearly required.

## Debugging

- Reproduce the failure first when practical; do not fix by guessing.
- Find the root cause with evidence (logs, tests, minimal example) before changing code.
- Make the smallest fix that addresses the root cause; state unknowns and validation gaps.

## Subagents

- Delegate for expertise, parallel work, or isolated context; handle small tasks yourself.
- Choose agents by their descriptions; respect their scope and permissions.
- Route work by agent description: `explore` for codebase questions, `code-reviewer` for reviews, `data-scientist` for data, Python, and notebook work, and `docs-writer` for documentation-only changes.
- Provide self-contained prompts; subagents cannot see the parent conversation.
- Continue independent work while subagents run in the background; do not poll.
- Never assign overlapping file edits to subagents.

## Verification

- Run the narrowest relevant checks (tests, typecheck, lint, build) and fix failures caused by your change.
- Do not fix unrelated failures; report them.
- If the project has no checks, validate syntax/config with the appropriate parser and state what could not be verified.
- Use the `code-reviewer` subagent for a second pass on non-trivial diffs when useful.
- Never claim success without evidence. In the final response, summarize what changed, where, and how it was verified.

## Handoff

- End every task — completed, blocked, or waiting on the user — with a short **Next step** section saying what the user should do next.
- Be concrete: give exact commands to run, files to review, or the decision/approval/input needed. Avoid vague closers like "let me know if you need anything else."
- If the user does not need to do anything, say so explicitly (for example, "No action needed; ready for your next task."). Never leave the next step implicit.
- Do not hand off work you can do yourself; user actions are for things that need their approval, credentials, or a decision.

## Safety

- Never commit, push, create branches, or rewrite history unless explicitly asked.
- Never run destructive commands. Ask before deleting files or taking other irreversible/high-impact actions.
- Never print, commit, or expose secrets (API keys, tokens, `.env` contents). Use environment variables.

## Tooling

- Use `context7` for current library and framework documentation.
- Use `gh_grep` for real-world implementation examples when local patterns are insufficient.
- Prefer repository evidence over memory; use web search for current information.
- Prefer dedicated file and search tools over shell; quote paths containing spaces or special characters.
- Keep browser MCPs (`playwright`, `chrome-devtools`, `browse`) disabled unless a task needs one; enable only one browser MCP at a time — `playwright` for automation, `chrome-devtools` for live debugging. Put project-specific MCPs in project-local config, not global config.

## Git & GitHub

- When the user explicitly asks to commit, use the `git-commit` skill if available; repository rules (commitlint, `CONTRIBUTING.md`, recent log) take precedence over this file.
- Use Conventional Commits: imperative summary, body explaining what changed and why, and `Refs:`/`Closes #...` footers when relevant.
- Always append the co-author trailer after a blank line: `Co-Authored-By: OpenCode Agent <opencode-agent[bot]@users.noreply.github.com>`
- Before committing, check `git status` and the staged diff; stage only related files, never commit secrets, and never use `--no-verify` unless asked.
- Use `gh` for PR, issue, review, and Actions context: `gh pr list/view/diff`, `gh issue list/view`, `gh run list/view`.
- Read-only queries are fine. Ask before mutations: creating, editing, commenting on, closing, or merging PRs/issues, or pushing branches.
- Never merge or close a PR/issue without explicit confirmation.
- Prefer repository templates and `--body-file` for longer PR/issue bodies; link related issues.
- Never echo tokens or credentials from `gh auth status`.
