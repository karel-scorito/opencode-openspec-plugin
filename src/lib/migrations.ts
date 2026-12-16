import { PROJECT_CONFIG_RULE, SPEAK_THE_USER_LANGUAGE } from "./prompt-style"
import { semverGt } from "./updates"

export interface Migration {
  instructions: string // post-update steps for the agent; empty when a release needs nothing done
  releaseNotes: string[] // what changed, for the agent to relay to the user
}

// Keyed by the plugin version that introduces them. After the update and a restart, Complete Update
// replays every entry in the crossed range as one prompt.
//
// Writing releaseNotes: highlights only – what the user can now DO that they couldn't before, one
// short sentence each, no subordinate clause explaining it – a note that needs one is two notes or
// none. As many as the release earned: a handful is typical, a release carrying a whole feature can
// run to six or seven. Don't merge two real highlights to hit a number, and don't pad to reach one.
// Name the thing and where it is ("a search field above the Specifications list"), not how it was
// built. Leave out refactors, internal moves, cosmetic fixes and anything invisible
// from the sidebar; if a bug fix isn't one the user hit, it isn't a highlight.
// One entry per released version – collapse the work of several changes into it, don't list them.
export const MIGRATIONS: Record<string, Migration> = {
  "0.3.0": {
    instructions: "",
    releaseNotes: [
      "Release notes now reach you however you updated.",
      "Search your specs: a field above the Specifications list filters by name, Purpose, requirements and scenarios.",
      "Init process shows its progress – specs appear in the sidebar as they are derived.",
      "Interrupted setup offers Resume and continues from where it stopped.",
      "Setup asks its questions in your language, and asks up front how deeply to study the project.",
    ],
  },
  "0.3.1": {
    instructions: "",
    releaseNotes: [
      "A change now opens as three sections – Proposal, Design and Tasks.",
      "Proposal shows proposal.md with Why, What Changes and other sections.",
      "Design shows design.md for changes that have one.",
      "Tasks carries the task count in its header, and group titles now hang to the left of their tasks.",
      "The Delete button in Active Change is now blocked while the agent is busy.",
    ],
  },
  "0.3.2": {
    instructions: "",
    releaseNotes: [
      "Check Versions and Reload buttons in Settings are now blocked while the agent is busy.",
      "Update prompts no longer leak internal cleanup instructions into release notes shown to you.",
      "The post-update banner now has a clickable Reopen OpenCode button when the new build hasn't loaded yet.",
      "The Settings reload button is now labeled Reload OpenCode to match other restart buttons in the sidebar.",
    ],
  },
  "0.4.0": {
    instructions: "",
    releaseNotes: [
      "Specs grouped into areas show up in the sidebar as an Areas list.",
      "Click an area to open it; back returns one level up.",
      "Search spans every area at once.",
      "Setup asks how specs are organized: one flat list or areas.",
      "Deriving specs offers to group a flat project, and moves the specs for you.",
      "Deriving specs fills one area at a time, naming each as it starts.",
      "Derived specs are fully in your language – requirement and scenario names included.",
    ],
  },
  "1.0.0": {
    instructions: "",
    releaseNotes: [
      "Change progress now counts every checkbox recognized by OpenSpec 1.14.3.",
      "The Tasks section shows nested tasks, list numbers and unfinished markers.",
      "Tasks without descriptions remain visible as Untitled task.",
      "Completed task lists remind you to review before archiving.",
      "Task groups stay intact in Windows CRLF files.",
      "Delete confirmation and OpenSpec palette commands now wait for the agent to finish.",
      "OpenSpec commands preserve arguments supplied by the command dispatcher.",
    ],
  },
  "2.0.0": {
    instructions: "",
    releaseNotes: [
      "The OpenSpec sidebar works in OpenCode 2.4.1 and later OpenCode 2 releases.",
      "OpenCode 2 has a dedicated npm package and its own update channel.",
      "Sidebar actions work with OpenSpec 2.2 workflow skills.",
      "Wrapped task descriptions are visible in full.",
      "Active buttons and accents keep your theme's colors; busy actions stay muted.",
      "Choose whether project scanning uses subagents, with one-at-a-time or bounded parallel batches.",
      "The overview keeps command guidance in its dialog, and Update All appears only for two available updates.",
      "Explore, Propose, Apply and Update open an editable command dialog.",
      "Sidebar actions preserve your main draft and report submission errors.",
      "The config and baseline slash commands accept arguments directly.",
      "Setup activates new commands and skills without restarting OpenCode.",
      "Repeated update clicks preserve the reload reminder and migration completion.",
      "Explore runs in Plan; other OpenSpec actions run in Build.",
      "Command dialogs show the agent and your selected model and variant.",
      "Native command settings no longer override the sidebar's agent or your selected model.",
      "Project command symlinks keep their templates; invalid frontmatter no longer overrides a valid command.",
      "Unsupported command templates show an error before starting a turn; shell interpolation must be replaced with agent instructions.",
    ],
  },
  "2.0.1": {
    instructions: "",
    releaseNotes: [
      "Setup keeps showing progress until background subagents finish and the parent session settles.",
      "Settings shows your project's verified OpenSpec tooling version after Init or Refresh OpenSpec.",
      "Refresh OpenSpec reloads project tooling in the current session.",
    ],
  },
  "2.0.2": {
    instructions: "",
    releaseNotes: [
      "The sidebar shows draft changes as soon as they are created.",
      "Settings offers a retry if OpenCode cannot reload refreshed OpenSpec skills.",
      "Refresh OpenSpec keeps project skills in the project when OpenSpec offers a global installation.",
      "OpenSpec projects can keep their configuration in config.yml.",
    ],
  },
  "2.0.3": {
    instructions: "",
    releaseNotes: [
      "The sidebar shows change progress and nested specs on Windows.",
    ],
  },
}

// Migrations whose version is in (old, new], ordered oldest → newest, tagged with their version.
export function collectMigrations(old: string, next: string): (Migration & { version: string })[] {
  return Object.keys(MIGRATIONS)
    .filter((v) => semverGt(v, old) && !semverGt(v, next)) // old < v <= next
    .sort((a, b) => (semverGt(a, b) ? 1 : -1))
    .map((v) => ({ version: v, ...MIGRATIONS[v] }))
}

// Whether a range is worth surfacing at all – a patch release with no entry has nothing to say.
export const hasMigrations = (old: string, next: string) => collectMigrations(old, next).length > 0

// Complete Update: agent actions first (migration steps, clear flag), then relayable content
// (release notes). Each stage is delimited by `---` so the agent distinguishes private actions
// from content to relay. `clearFlag` adds the instruction to drop `plugin.update-in-progress`;
// a range detected from V2 storage has no flag to drop.
export function buildMigrationPrompt(range: { old: string; new: string }, opts: { clearFlag?: boolean } = {}): string {
  const migrations = collectMigrations(range.old, range.new)

  // Stage 1: Context — version range + restart notice
  const lines = [
    SPEAK_THE_USER_LANGUAGE,
    "",
    `The OpenSpec plugin was updated from ${range.old} to ${range.new} and opencode has restarted.`,
    `You should do after-update actions. Actions separated by "---".`,
  ]

  // Stage 2: Migration steps — agent action, execute silently (only when there are steps)
  const steps = migrations.filter((m) => m.instructions.trim())
  if (steps.length) {
    lines.push("---", "", "Execute these migration steps in order:", "")
    for (const m of steps) lines.push(`### ${m.version}`, m.instructions, "")
  }

  // Stage 3: Clear flag — agent action, execute silently
  if (opts.clearFlag) {
    lines.push("---", "", PROJECT_CONFIG_RULE, "Remove the `plugin.update-in-progress` block from the selected project configuration and preserve the other fields and comments.")
  }

  // Stage 4: Release notes — relayable content, summarize for the user
  const notes = migrations.filter((m) => m.releaseNotes.length > 0)
  if (notes.length) {
    lines.push("---", "", "## Release Notes", "", "Write for the user these release notes grouped by version in language of the user in pretty format:", "")
    for (const m of notes) {
      lines.push(`### ${m.version}`)
      for (const note of m.releaseNotes) lines.push(`- ${note}`)
      lines.push("")
    }
  }

  return lines.join("\n")
}
