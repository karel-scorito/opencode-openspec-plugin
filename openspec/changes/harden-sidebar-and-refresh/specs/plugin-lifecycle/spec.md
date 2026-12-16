## ADDED Requirements

### Requirement: Effective OpenSpec Project Configuration

The sidebar and its project prompts SHALL use `openspec/config.yaml` when present and `openspec/config.yml` otherwise. New configuration SHALL use `openspec/config.yaml` when neither exists.

#### Scenario: Project Uses The Short Extension
- **WHEN** only `openspec/config.yml` exists
- **THEN** the sidebar recognizes the OpenSpec root and reads and edits the same configuration as the CLI

#### Scenario: Preferred Configuration Is Unreadable
- **WHEN** `openspec/config.yaml` exists but cannot be read
- **THEN** the sidebar declines the local edit and leaves both files intact

#### Scenario: Both Configuration Files Exist
- **WHEN** the project has both `openspec/config.yaml` and `openspec/config.yml`
- **THEN** the sidebar and its prompts select `openspec/config.yaml`

#### Scenario: Configuration Contains Comments Only
- **WHEN** the selected configuration contains comments and no YAML fields
- **THEN** setting the initialization marker keeps those comments in the file
