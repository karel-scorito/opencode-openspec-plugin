## ADDED Requirements

### Requirement: File Listing Entry Names

The sidebar SHALL read the name of each listed entry using the project filesystem's path format. It SHALL preserve the name of each change, spec and tooling entry when using that name in a subsequent project read.

#### Scenario: Windows server lists a nested path

- **WHEN** the Windows server returns paths with backslashes or trailing separators
- **THEN** the sidebar shows the correct specs and changes and can read their contents

#### Scenario: POSIX project has a literal backslash

- **WHEN** a project on Linux or macOS lists a directory whose name contains a backslash
- **THEN** the sidebar preserves that name and reads the spec beneath it
