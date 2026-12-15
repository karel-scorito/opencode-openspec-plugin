## ADDED Requirements

### Requirement: Refresh Preserves Skills Scope

Refresh OpenSpec SHALL instruct the agent to inspect the CLI's planned changes and failures before applying the refresh. The update SHALL preserve the existing skills scope and customized files.

#### Scenario: An Existing Project Can Switch To Global Skills
- **WHEN** the installed CLI offers to move project skills into a global installation
- **THEN** the refresh keeps the skills in the project

#### Scenario: Refresh Could Overwrite Customizations
- **WHEN** the refresh cannot preserve customized files or the preview reports an unresolved failure
- **THEN** the agent reports the issue and keeps the previous verified version

### Requirement: Native Catalog Reload Recovery

The sidebar SHALL offer a retry in Settings and in the main view when a native catalog reload fails and the agent is idle. Existing catalog entries SHALL remain available for sidebar actions if they were already available.

#### Scenario: Reload Fails With Existing Skills
- **WHEN** OpenCode fails to reload after a CLI-only refresh and the previous workflow catalog is still available
- **THEN** Settings offers a retry and the main view keeps its OpenSpec actions

#### Scenario: Reload Retry Succeeds
- **WHEN** a retry successfully reloads the native catalog with the expected tooling
- **THEN** the retry banner clears and no restart is requested

### Requirement: Restart Based On Recorded Plugin Update

Settings SHALL offer a restart when the project records a pending plugin update whose target has not loaded. When the build loaded is at or above the target, the sidebar SHALL offer completion through the loaded version.

#### Scenario: Agent Does Not Update The Plugin
- **WHEN** the update turn ends without recording a plugin update
- **THEN** Settings shows no newly pending restart

#### Scenario: Later Build Supersedes The Target
- **WHEN** a newer plugin build loads beyond the recorded target
- **THEN** the sidebar offers completion from the recorded old version through the build that loaded
