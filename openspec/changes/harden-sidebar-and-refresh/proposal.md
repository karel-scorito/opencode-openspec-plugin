## Why

The installation guide still pins the plugin build that cannot identify unstamped OpenSpec tooling. A draft change can hide the entire sidebar, and refresh or update failures can leave users without the right recovery action.

## What Changes

- Keep draft changes visible while their task lists are pending.
- Use the same fenced-code rules when reading and rendering Markdown artifacts.
- Offer a retry when the OpenCode catalog fails to reload after a tooling refresh.
- Keep the existing skills scope during Refresh OpenSpec.
- Show restart prompts for recorded plugin updates and recognize a newer loaded build.
- Preserve existing project configuration when writing setup markers, including comment-only files.
- Read and edit the same project config filename as the OpenSpec CLI.
- Correct the recommended package pin and verify compatibility with current OpenCode and OpenSpec releases.

## Non-goals

- Rework OpenSpec workflow skills or support external OpenSpec stores in the sidebar.

## Capabilities

### Modified Capabilities

- `openspec-parsing` keeps draft changes and their neighbors visible during planning.
- `update-flow` exposes recovery for catalog and plugin updates.
- `plugin-lifecycle` preserves existing content when setup markers change.
- `init-flow` preserves the project configuration when installation is cancelled.

## Impact

The sidebar, Settings, project file readers, setup markers, compatibility tests, and installation guide.
