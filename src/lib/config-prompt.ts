// `/opsx-config`: infer stack/language/context into openspec/config.yaml, so every OpenSpec artifact
// is generated with that context and in the chosen language. Multi-line prompts are arrays joined
// with "\n" so the ``` fences inside them don't end a template literal.
import { MULTI_SELECT_RULE, PROJECT_CONFIG_RULE, SPEAK_THE_USER_LANGUAGE, SPEC_LANGUAGE_RULE } from "./prompt-style"

// The three styles on one axis – technical precision ↔ user-oriented clarity, Balanced in the middle.
// One constant serves both the question and the `context` line, because the style survives the setup
// turn as a single word: whoever generates artifacts later reads `context` and nothing else, and
// "Balanced" alone says nothing about between what.
const STYLE_OPTIONS =
  '"Technical" (precise, implementation-focused), "Product" (outcome-focused, user-oriented), or "Balanced" (technical precision where it matters, readable by non-engineers)'

// Named by the directory layout each one produces, because that is the whole difference. Two options,
// not three: an "auto" that means "look at the files" is what derive does anyway when the setting and
// the files disagree, and offering it only asked the user to pick between a preference and a
// non-answer. Only derive reads the value – the sidebar takes the structure from the files
// themselves, so the two can't drift apart.
const STRUCTURE_OPTIONS =
  '"Flat" (every capability at one level, `specs/<capability>/spec.md`) or "Hierarchical" (capabilities grouped into areas, `specs/<area>/<capability>/spec.md`)'

// The "is openspec set up?" guard is for the standalone `/opsx-config` only – inside the init prompt,
// the install step right above just set it up.
export const configPrompt = (standalone: boolean) => [
  "Set up or update the OpenSpec project configuration. Edit only `context` and `rules`. For a new file, also set `schema: spec-driven`.",
  ...(standalone ? [PROJECT_CONFIG_RULE] : []),
  ...(standalone ? ["", "If there is no `openspec/` directory, tell me to run OpenSpec init first and stop."] : []),
  "",
  "1. Read the selected configuration file and use any existing `context` and `rules` as defaults.",
  "2. Skim the README and package manifests (package.json, pyproject.toml, go.mod, Cargo.toml). Your AGENTS.md context is already loaded. Infer: tech stack, the language the docs are written in, a 2-4 sentence project summary, and a fitting writing style.",
  "   - If the project is empty or new (no code, README or manifests to read), treat the context as unknown and go straight to step 3 with no pre-filled suggestions – the user provides everything there. Do NOT offer to create or pick a different project.",
  "3. Ask with the `question` tool (one call):",
  '   - "Stack" (multi-select): the tech stack. Offer the stack you detected as one option.',
  '   - "Language" (single): the natural (human) language the specs are written in. NEVER propose programming or markup languages. Offer the language detected from the docs and "English".',
  '   - "Context" (multi-select): a 2-4 sentence project summary. Offer your summary as one option.',
  `   - "Style" (single): ${STYLE_OPTIONS}.`,
  `   - "Structure" (single): how specs are organized – ${STRUCTURE_OPTIONS}.`,
  `   "Stack" and "Context" must have multiple selection turned ON – ${MULTI_SELECT_RULE}.`,
  '   On those two, the user may tick your option, tick it and add more via "Type your own answer", or type their own. Merge what they pick and type.',
  '4. Ask "Configure detailed rules?" (single: "Yes" / "No").',
  "   - No: skip the rules questions and write the config.",
  "   - Yes: ask one more `question` call:",
  '     - "Proposal" (single): detail level – "Brief", "Standard", "Detailed".',
  '     - "Non-goals" (single): "Yes" / "No" – always require a Non-goals section in proposals?',
  '     - "Tasks" (single): breakdown granularity – "High-level" (a few high-level tasks) or "Detailed" (sub-tasks grouped under high-level sections).',
  '5. Turn those answers into short rules under `rules.proposal` / `rules.tasks`. Proposal detail: Brief = keep it short / Standard = default / Detailed = add rationale and alternatives. Non-goals Yes = add "Always include a Non-goals section". Tasks: High-level = a few broad top-level tasks / Detailed = sub-tasks grouped under high-level sections. Keep any existing rules for `specs` and `design`.',
  "6. Write the selected configuration file and report what you wrote. Preserve all other fields and comments, including `schema`, `plugin`, `store`, `operations`, and `lifecycle`.",
  "   - `context` is one multi-line block. Its content, in order:",
  "     1. the tech stack",
  "     2. the spec language",
  "     3. the lines between the two markers below, copied verbatim and without the markers themselves – they are what makes the language above stick in every artifact generated later, so don't paraphrase or shorten them:",
  "--- copy from here ---",
  SPEC_LANGUAGE_RULE,
  "--- to here ---",
  "     4. the writing style with its meaning in parentheses, copied from the option you offered – e.g. `Writing style: Balanced (technical precision where it matters, readable by non-engineers)`",
  "     5. the spec structure, as `specStructure: flat` or `specStructure: hierarchical`",
  "     6. the 2-4 sentence summary",
  "   - `rules.proposal` and `rules.tasks` are lists of short rules; omit the `rules:` block entirely if the user set none. Leave any existing `rules.specs` / `rules.design` exactly as they are.",
]

// `/opsx-config` runs on its own, so it checks that openspec is there before configuring anything.
export const CONFIG_PROMPT = [SPEAK_THE_USER_LANGUAGE, "", ...configPrompt(true)].join("\n")
