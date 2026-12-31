# Examples

Before/after examples for the Simplified Technical English skill.
Each section matches a group of rules in `SKILL.md`.

## Contents

1. Descriptive sentences
2. Procedures
3. Conditions and warnings
4. Requirements and recommendations
5. Word choice
6. Noun stacks
7. Unclear pronouns
8. Documentation types (README, docstring, comment, error message)
9. Text to keep as-is
10. Mistakes to avoid

---

## 1. Descriptive sentences

Split long sentences. Use active voice. Keep one idea in each sentence.

**Before**

> The cache, which is automatically invalidated whenever any of the underlying records are modified, is used to reduce the number of database queries that are made.

**After**

> The cache reduces the number of database queries.
> The application invalidates the cache automatically when any underlying record changes.

**Before**

> The file is created if it does not exist.

**After**

> The tool creates the file if it does not exist.

Use passive voice only if the actor is unknown or not important: "The error is logged" is acceptable if the source does not name what logs it.

## 2. Procedures

Use one instruction in each sentence. Use the imperative. Use a numbered list.

**Before**

> Once you've cloned the repo, you'll need to install the dependencies and then you can go ahead and start the dev server.

**After**

> 1. Clone the repository.
> 2. Install the dependencies.
> 3. Start the development server.

Do not add commands that the source does not give.

## 3. Conditions and warnings

Put the condition before the action. Put the warning before the step.

**Before**

> Restart the service, unless it is already stopped, in which case you should start it.

**After**

> If the service is running, restart it.
> If the service is stopped, start it.

**Before**

> Run the migration script. Note that this deletes all rows in the `temp_sessions` table.

**After**

> WARNING: The migration script deletes all rows in the `temp_sessions` table.
> Run the migration script.

## 4. Requirements and recommendations

Use "must" for a requirement. Use "can" for a possibility. Keep the strength of the source.

**Before** (the source states a requirement)

> You should back up the database before upgrading.

**After**

> You must back up the database before you upgrade.

**Before** (the source states a recommendation)

> You should back up the database before upgrading.

**After**

> We recommend that you back up the database before you upgrade.

The same sentence can need a different rewrite. Read the context to find out which strength the author means.

**Before**

> The tool may retry failed requests.

**After**

> The tool can retry failed requests.

Do not write "The tool retries failed requests." That sentence changes a possibility into a certainty.

**Before**

> It might possibly be a good idea to perhaps clear the cache.

**After**

> Clear the cache.

Remove stacked hedges only if the source does not state real uncertainty. If the uncertainty is real, state it once: "Clearing the cache can fix the problem."

## 5. Word choice

### One word for one concept

**Before**

> Edit the config file. The settings in the configuration are loaded at startup. If the options are invalid, the preferences are ignored.

**After**

> Edit the configuration file.
> The application loads the settings in the configuration file at startup.
> If a setting is invalid, the application ignores it.

Choose one term for each concept. Use that term every time.

### Plain words

| Avoid              | Use                      |
| ------------------ | ------------------------ |
| utilize, leverage  | use                      |
| initiate, commence | start                    |
| terminate          | stop, end                |
| in order to        | to                       |
| prior to           | before                   |
| subsequent to      | after                    |
| in the event that  | if                       |
| facilitate         | help, allow              |
| approximately      | about                    |
| a number of        | several (or give number) |

### Phrasal verbs and idioms

| Avoid        | Use                |
| ------------ | ------------------ |
| spin up      | start              |
| kick off     | start              |
| take off     | remove             |
| look into    | investigate, check |
| figure out   | find, determine    |
| hook up      | connect            |
| carry out    | do, perform        |
| reach out to | contact            |

Keep a phrasal verb if it is a standard technical term. For example, "roll back a transaction" is correct database language.

## 6. Noun stacks

Use no more than three nouns in a row. Add "of", "for", or "in" to show the relation.

**Before**

> Check the user session token expiry policy.

**After**

> Check the policy for when a user session token expires.

**Before**

> Database connection pool timeout error handler configuration.

**After**

> Configure the handler for timeout errors in the database connection pool.

"Database connection pool" has three nouns and is an accepted technical term. Keep it.

## 7. Unclear pronouns

Repeat the noun if "it", "this", or "they" can refer to more than one thing.

**Before**

> The parser passes the token to the validator, and it returns an error if it is malformed.

**After**

> The parser passes the token to the validator. The validator returns an error if the token is malformed.

## 8. Documentation types

### README introduction

**Before**

> Example Q is a blazing-fast, lightweight, and highly flexible task queue that makes it super easy to handle background jobs in your Python applications.

**After**

> Example Q is a task queue for Python applications. It runs background jobs.

Remove marketing adjectives that cannot be measured. Keep a claim that has a number or a source:
"Example Q processes 10,000 jobs each second (see the benchmark below)."

### Docstring

**Before**

```python
def retry(fn, attempts=3):
    """Attempts to call the supplied function up to a maximum of
    `attempts` times, and in the event that all of the attempts end
    in failure, the last exception that was raised is re-raised to
    the caller."""
```

**After**

```python
def retry(fn, attempts=3):
    """Call `fn` up to `attempts` times.

    If all calls fail, raise the last exception.
    """
```

Change only the docstring text. Do not change the code.

### Code comment

**Before**

```python
# We need to do this because otherwise the list might get modified while we're iterating over it
for item in list(items):
    process(item)
```

**After**

```python
# Iterate over a copy. Code in the loop can change the original list.
for item in list(items):
    process(item)
```

### Error message

**Before**

> Oops! Something went wrong while trying to connect to the database, which may be caused by incorrect credentials or the server being unreachable.

**After**

> The connection to the database failed.
> The cause can be incorrect credentials or an unreachable server.

Error messages must state what failed and what the likely causes are. Do not use exclamations or informal words.

## 9. Text to keep as-is

Keep quoted text, identifiers, and defined keywords unchanged. Add a `Kept as-is:` line.

**Before**

> The server returns "Connection reset by peer" when the client closes the socket before the response ends.

**After**

> The server returns "Connection reset by peer" when the client closes the socket before the response ends.
> Kept as-is: the quoted server message.

**Before** (specification text with RFC 2119 keywords)

> Clients MUST send the `Authorization` header. Clients SHOULD cache the token until it expires.

**After**

> Clients MUST send the `Authorization` header. Clients SHOULD cache the token until it expires.
> Kept as-is: RFC 2119 keywords (MUST, SHOULD).

Keep a long sentence if a split would lose a condition. Say so in the `Kept as-is:` line.

## 10. Mistakes to avoid

### Changing the strength of the source

| Source                              | Wrong                             | Correct                                   |
| ----------------------------------- | --------------------------------- | ----------------------------------------- |
| The tool may retry failed requests. | The tool retries failed requests. | The tool can retry failed requests.       |
| You should restart the server.      | You must restart the server.      | We recommend that you restart the server. |

### Dropping a condition

**Before**

> The server rejects requests larger than 10 MB unless the `allow_large` flag is set.

**Wrong**

> The server rejects large requests.

**Correct**

> The server rejects requests larger than 10 MB.
> If the `allow_large` flag is set, the server does not reject them.

### Renaming identifiers

**Before**

> Call `getUserData()` before you render the page.

**Wrong**

> Call the function that gets user data before you render the page.

**Correct**

> Call `getUserData()` before you render the page.

### Guessing when the source is ambiguous

**Before**

> Only the owner can delete a project unless it is archived.

The source does not say who can delete an archived project. Do not choose an answer.

**Correct**

> Only the owner can delete a project unless it is archived.
> Kept as-is: the source does not say who can delete an archived project.
> Please confirm.

### Inventing an example

If the source has no example, do not write one from memory. Use an example only if it comes from the source or from code you have read.
