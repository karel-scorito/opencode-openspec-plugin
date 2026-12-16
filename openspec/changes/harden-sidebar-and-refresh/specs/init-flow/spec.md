## MODIFIED Requirements

### Requirement: CLI Installation Cancellation Cleans Up By Verifiable Rule

The initialization prompt SHALL instruct the agent to remove the setup marker from the selected project configuration and end the turn after CLI installation is cancelled. Cleanup SHALL preserve the configuration file, its comments, and fields outside the marker.

#### Scenario: Cleanup After Cancellation
- **WHEN** the user cancels at the package manager question
- **THEN** the agent removes the `plugin.init` block and ends the turn

#### Scenario: Foreign Config Remains In Place
- **WHEN** the configuration contains existing fields or comments
- **THEN** cancellation preserves those fields and comments along with the configuration file
