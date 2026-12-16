# Proposal

## Why

OpenCode V2 uses Windows separators in file listings on Windows. The sidebar can miss changes or specs when it extracts a name from those paths. Windows and macOS also need the same automated checks that run on Linux.

## What Changes

- Interpret file listing paths using the server project's path format.
- Use native paths for guarded local file operations in the plugin.
- Run the plugin checks on Linux, macOS and Windows.
- Put quick installation and first use ahead of reference material in the README.

## Capabilities

### Modified Capabilities

- `openspec-parsing` preserves entry names while reading the OpenSpec tree.
- `plugin-lifecycle` uses native paths for local setup markers and change deletion.

## Impact

Sidebar file adapter, local file helpers, regression tests, CI, release notes and README.

## Non-goals

OpenCode host changes, release publication and OpenSpec schema changes.
