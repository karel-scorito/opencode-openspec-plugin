## ADDED Requirements

### Requirement: Draft Changes Without Tasks

The sidebar SHALL include a listed change with an absent tasks file as an active change with zero tasks and SHALL retain neighboring changes and specifications.

#### Scenario: Newly Scaffolded Change
- **WHEN** a directory created by `openspec new change` has no `tasks.md`
- **THEN** the sidebar shows that change, its neighbors, and the project specifications

#### Scenario: Tasks Artifact Appears
- **WHEN** the draft receives a `tasks.md`
- **THEN** the next poll reports its task groups and progress

### Requirement: Markdown Fence Boundaries

Spec and change artifact parsers and the artifact renderer SHALL recognize the same code fence boundaries. Inline backtick code SHALL leave subsequent Markdown structure visible.

#### Scenario: A Fence Contains Delimiter-Like Text
- **WHEN** a code block contains a short fence, different fence marker, or a fence followed by text
- **THEN** subsequent headings remain literal until a standalone fence of the same marker and sufficient length closes the block

#### Scenario: An Inline Code Span Starts a Line
- **WHEN** triple backticks surround inline code on one line
- **THEN** headings on the following lines are recognized
