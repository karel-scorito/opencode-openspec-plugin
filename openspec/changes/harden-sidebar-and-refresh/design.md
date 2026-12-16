## Context

OpenCode reports missing files as rejected reads. A change directory can exist before its tasks file is written. The catalog can also remain readable after a reload fails, and a submitted agent turn can end without a plugin update.

## Decisions

- Treat a missing task list as an empty list for its change. Cover the planning transition using a real CLI scaffold and a file adapter that rejects missing reads.
- Share fenced code marker recognition among the spec parser, artifact parser, and artifact renderer. Keep each caller's existing treatment of the comment and code text.
- Keep catalog availability and reload outcome in separate sidebar state. Use the project's update marker to drive the restart affordance. Complete a recorded upgrade against the build actually loaded when it has reached the target.
- OpenSpec 2.4 can offer to switch project skills to a global installation. Preview the changes in structured form and run the update noninteractively, using the existing scope. Treat any unresolved preview failure as a failed refresh.
- Follow the CLI's filename precedence for project configuration. Local reads distinguish missing paths from I/O errors, and marker edits retain the parsed document's comments. Prompts use the same filename precedence in the agent environment.
- Exercise current upstream releases with compatibility tests and keep the documented minimum supported versions.

## Risks and Trade-offs

- A poll can read a just-archived change from its earlier directory listing. The following poll removes that entry.
- The project tooling version describes the last successful refresh or setup. CLI installations can change independently of project skills.
