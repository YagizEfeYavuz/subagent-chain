# Security Policy

## Supported Versions

| Version | Supported |
|---------|-----------|
| 1.x     | Yes       |

## Security Design Principles

`agent-orchestra` is designed to run completely offline with zero network calls and zero secret handling:

- Bundled CLI scripts in `scripts/` operate only on local files explicitly passed by the caller.
- Scripts must never read `.env` files, environment credentials, or make outbound HTTP requests.
- Subagent briefs must never embed API keys, tokens, or credentials.

## Reporting a Vulnerability

If you discover a security vulnerability (for example, path traversal, command injection, or prototype pollution in any script):

1. **Do not** open a public GitHub issue.
2. Use GitHub's private vulnerability reporting ("Report a vulnerability" under the Security tab) or contact the maintainers privately.
3. Include reproduction steps, affected file paths, and suggested mitigation if available.

We aim to acknowledge reports within 72 hours and provide a fix or mitigation plan as quickly as possible.
