# Glama unblock materials — LOCAL DRAFT ONLY

Status: **not published, not submitted, no public repo created, no Docker build pushed, no Glama account used.** This directory is preparation for the free route that blocks awesome-list PR #17890.

## Why this exists

The Glama bot comment on `punkpeye/awesome-mcp-servers#17890` (open since 2026-10-28) requires:
1. a Glama listing that passes checks, with a **Dockerfile in the submission** that starts and answers MCP introspection, and
2. a Glama **score badge** in the PR body.

A Glama API key is available to the owner (header: `Authorization: Bearer`), but Glama's API is read-only; listing is via the Glama website. Neither a listing nor a badge exists yet, so the badge must not be fabricated. The hosted relay may also be listed under `/mcp/connectors` if Glama accepts hosted endpoints.

## What is here

- `server.mjs` — a newline-delimited JSON-RPC stdio server. `initialize` and `ping` are answered locally; `tools/list` is fetched free from `https://relay.imagiolabs.com/mcp`; `tools/call` is refused with `-32000` and points to the direct relay. It never reads keys, never sends an `X-PAYMENT` header and never handles money.
- `Dockerfile` — `node:20-alpine`, copies `package.json` and `server.mjs`, `CMD ["node","server.mjs"]`.
- `package.json` — draft package name `@imagiolabs/relay-mcp`, `private: true`, no dependencies.
- `glama.json` — draft metadata; **validate against Glama's current schema before use**.

## Local verification (no payment, no network beyond the free relay `tools/list`)

```
printf '%s\n' '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{}}' | node server.mjs
```

Expected: `initialize` returns `protocolVersion: 2025-03-26` and a `serverInfo`; `tools/call` returns error `-32000`. `tools/list` returns the live 146 tools from the relay.

## Gates before anything external

Founder approval for a public repo and visibility; an authenticated Glama account/browser; validation of the Dockerfile against Glama's actual check; only then edit the **existing** PR #17890 body with the real badge and the 2026-12-02 live count (146). No new PR, no fabricated badge, no spend.
