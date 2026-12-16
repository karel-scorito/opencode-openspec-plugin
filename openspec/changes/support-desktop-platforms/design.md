# Design

## Context

V2 file listings carry a relative path and type, and the response identifies the server project. OpenCode can connect a TUI to a server running on a different OS.

## Goals / Non-Goals

Preserve entry names across Windows, Linux and macOS and verify the same build and test commands on each. Publishing stays separate from the CI matrix.

## Decisions

- Select the path implementation from the server directory and reuse it when resolving project command sources. Keep spec IDs slash-delimited.
- Use native filesystem joins only in local file helpers. Those helpers retain existing return values and agent fallbacks.
- Add a full sidebar regression for Windows-style entries and literal POSIX backslashes. Cover native local paths in the existing setup and deletion tests.
- Make installation visible near the top of the README and move operational detail below commands.

## Risks / Trade-offs

The path tests can simulate another server OS. A real Windows terminal acceptance run still checks host installation and interactive setup.
