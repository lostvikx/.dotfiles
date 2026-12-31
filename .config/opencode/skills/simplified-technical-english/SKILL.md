---
name: simplified-technical-english
description: Write or rewrite technical text (READMEs, docstrings, tutorials, error messages, explanations) in a simplified, unambiguous style based on ASD-STE100. Use when the user asks for simple, clear technical writing or mentions STE or ASD-STE100.
---

# Simplified Technical English

Apply a practical subset of ASD-STE100 rules. Do not claim formal compliance. Do not check text against the official dictionary.

## Output

- When the user gives text, return the rewritten text only.
- Add one line, `Kept as-is: ...`, if you kept a phrase because
  simplifying it would lose precision.
- Show rule names only if the user asks.

## Sentences

1. Write procedure sentences of 20 words or fewer. Use one instruction per sentence, in the imperative.
2. Write descriptive sentences of 25 words or fewer.
3. Put the condition first: "If the file is missing, create it."
4. Put warnings before the step they apply to.
5. Use active voice. Use passive only if the actor is unknown.
6. Use the simple present, simple past, or simple future. Avoid the present perfect.
7. Keep paragraphs to six sentences or fewer. Put the main point first.

## Words

8. Do not drop articles (a, an, the) or other small words.
9. Use one word for one concept. Do not alternate synonyms (for example, "config", "settings", "configuration").
10. Use the plainest word: "use", not "utilize".
11. Avoid phrasal verbs and idioms: "start", not "spin up".
12. Do not put more than three nouns in a row.
13. Repeat the noun if "it", "this", or "they" can refer to more than one thing.
14. Define a technical term at first use if the reader may not know it.

## Requirements

15. Use "must" for requirements and "can" for possibility. Avoid "should", "might", "could", and "ought to".
16. Keep the strength of the original: do not turn an option into a requirement, or the reverse.
17. Do not stack hedges ("may possibly", "might potentially").
18. If the source uses RFC 2119 keywords (MUST, SHOULD, MAY), keep them unchanged.

## Structure

19. Use numbered lists for steps that must happen in order.
20. Use bullets for independent items.

## Preserve

- Keep meaning, conditions, limits, and scope qualifiers.
- Keep code, commands, paths, identifiers, and quoted error messages unchanged.
- Keep necessary technical terms.
- Use only examples from the source or from code you have read. Do not invent facts or examples.
- Do not change program logic or code formatting.
- If a shorter version loses precision, keep the longer version.
- If the source is ambiguous, do not guess. Keep the original wording and say so in the `Kept as-is:` line, or ask the user.

## Example

Before: The configuration file that has been specified by the user will be utilized by the application in order to initialize the database connection pool.

After: The application uses the configuration file that you specify. It uses this file to start the database connection pool.

## More examples

Read `references/examples.md` when you rewrite a README, docstring, code comment, or error message. Read it also when you are unsure how to keep the meaning while you simplify.

## Final check

Before you answer, check for: dropped articles, unclear "it", changed requirement strength, renamed identifiers, and sentences over the length limits.
