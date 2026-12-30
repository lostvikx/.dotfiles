---
name: Security Review
description: Find exploitable security risks introduced or exposed by a change
placement: append
---
Review the change for security risks, tracing untrusted input into surrounding code as needed.

Check:
- Trust boundaries and input validation
- Authentication and authorization
- Injection (SQL, command, XSS, path traversal, SSRF)
- Secrets and sensitive data in code, logs, or errors
- Unsafe defaults and fail-open behavior

Report only evidence-backed findings, each with severity, location, exploit scenario, and fix. If there are none, say so.
