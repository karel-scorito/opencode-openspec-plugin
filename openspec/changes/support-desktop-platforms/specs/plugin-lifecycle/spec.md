## ADDED Requirements

### Requirement: Native Local Project Paths

The plugin SHALL join OpenSpec paths with the local filesystem's path rules when reading, writing or removing project files. An inaccessible location SHALL retain the existing agent fallback.

#### Scenario: Local project path contains spaces or Unicode

- **WHEN** a local project has a path containing spaces or Unicode on Windows, Linux or macOS
- **THEN** the plugin reads and writes its setup marker in the correct OpenSpec configuration file and removes the requested change folder through the local filesystem

#### Scenario: Windows project uses an extended-length path

- **WHEN** the local project is reported with a Windows extended-length path
- **THEN** the plugin preserves the namespace prefix and uses native separators for file writes and deletion
