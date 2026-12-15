// The plugin's `plugin:` block in openspec/config.yaml. The agent records stage checkpoints,
// update flags and the verified tooling version. The sidebar writes and clears the setup marker.
import { isMap, parseDocument, parse as parseYaml } from "yaml"
import type { Context } from "@opencode/plugin/tui/context"
import { localRoot, readLocal, writeLocal } from "./local-fs"
import { ROOT, type FileClient } from "./openspec"
import { CONFIG_FILENAMES, isFileNotFound } from "./project-files"

// Match OpenSpec: an existing .yaml takes precedence over .yml.
const CONFIG_PATHS = CONFIG_FILENAMES.map((name) => `${ROOT}/${name}`)

// Setup stages in order. The agent checkpoints each one, so an interrupted run can resume from the
// first stage that's missing.
export const INIT_STAGES = ["tooling", "config", "specs"] as const
export type InitStage = (typeof INIT_STAGES)[number]

// Left by an update turn: which versions the plugin is migrating between.
export interface UpdateFlag {
  old: string
  new: string
}

export interface InitState {
  inProgress: boolean
  done: InitStage[]
}

export interface PluginState {
  update: UpdateFlag | null
  init: InitState
  toolingVersion: string | null
}

interface RawConfig {
  plugin?: {
    "update-in-progress"?: { old?: unknown; new?: unknown }
    "tooling-version"?: unknown
    init?: { "in-progress"?: unknown; done?: unknown }
  }
}

// Null when the file is missing or malformed.
async function readConfig(client: FileClient): Promise<RawConfig | null> {
  for (const path of CONFIG_PATHS) {
    try {
      return (parseYaml(await client.read(path)) as RawConfig) ?? null
    } catch (error) {
      if (!isFileNotFound(error)) return null
    }
  }
  return null
}

// The sidebar polls this once so the banners and tooling version reflect the same project state.
export async function readPluginState(client: FileClient): Promise<PluginState> {
  const plugin = (await readConfig(client))?.plugin
  const update = plugin?.["update-in-progress"]
  const init = plugin?.init
  const inProgress = init?.["in-progress"]
  const tooling = plugin?.["tooling-version"]
  return {
    toolingVersion: typeof tooling === "string" && /^\d+\.\d+\.\d+$/.test(tooling) ? tooling : null,
    update:
      update && (update.old != null || update.new != null)
        ? { old: String(update.old ?? ""), new: String(update.new ?? "") }
        : null,
    init: {
      inProgress: inProgress === true || inProgress === "true",
      done: Array.isArray(init?.done) ? init.done.filter((s): s is InitStage => INIT_STAGES.includes(s)) : [],
    },
  }
}

// ---- writing -------------------------------------------------------------
//
// Only `plugin.init.in-progress` is ours to write. Stage checkpoints and the post-update flag stay
// with the agent: it's the only one that knows whether a stage actually finished, and guessing
// would resume from the wrong place.

// Where config.yaml lives and what's in it. Null when the project isn't reachable from this
// process, so the caller falls back to the agent. Content is "" when the file doesn't exist yet.
async function editable(api: Context): Promise<{ dir: string; path: string; content: string } | null> {
  const dir = await localRoot(api)
  if (!dir) return null

  for (const path of CONFIG_PATHS) {
    const content = await readLocal(dir, path)
    if (content === null) return null
    if (content !== undefined) return { dir, path, content }
  }
  return { dir, path: CONFIG_PATHS[0], content: "" }
}

// parseDocument keeps existing comments and formatting on round-trip. Null on malformed yaml –
// never rewrite what we couldn't read.
function parseConfig(content: string) {
  const doc = parseDocument(content)
  return doc.errors.length ? null : doc
}

// Stamp `in-progress` before the setup turn starts, so Resume works even if the agent dies on its
// first tool call. `resetStages` clears the checkpoints – that's Init starting over, as opposed to
// Resume, which must keep what's already done.
export async function writeInitMarker(api: Context, resetStages: boolean): Promise<boolean> {
  const target = await editable(api)
  if (!target) return false
  try {
    const doc = parseConfig(target.content)
    if (!doc) return false
    if (!doc.has("schema")) doc.set("schema", "spec-driven")
    doc.setIn(["plugin", "init", "in-progress"], true)
    if (resetStages || doc.getIn(["plugin", "init", "done"]) == null) doc.setIn(["plugin", "init", "done"], [])
    return await writeLocal(target.dir, target.path, doc.toString())
  } catch {
    return false
  }
}

// Dismiss on the interrupted-setup banner. Dropping a yaml block needs no judgement, so it happens
// here instead of costing the user a whole agent turn.
export async function clearInitMarker(api: Context): Promise<boolean> {
  const target = await editable(api)
  if (!target) return false
  if (!target.content) return true // no config at all – nothing to clear
  try {
    const doc = parseConfig(target.content)
    if (!doc) return false
    if (doc.contents == null || !doc.hasIn(["plugin", "init"])) return true // nothing to clear
    doc.deleteIn(["plugin", "init"])
    const plugin = doc.get("plugin")
    if (plugin == null || (isMap(plugin) && plugin.items.length === 0)) doc.delete("plugin")
    return await writeLocal(target.dir, target.path, doc.toString())
  } catch {
    return false
  }
}
