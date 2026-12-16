import { afterEach, beforeEach, describe, expect, test } from "bun:test"
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join, toNamespacedPath } from "node:path"
import type { Context } from "@opencode/plugin/tui/context"
import { clearInitMarker, readPluginState, writeInitMarker } from "../src/lib/config"

let dir: string

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "openspec marker Ю-"))
})
afterEach(async () => {
  await rm(dir, { recursive: true, force: true })
})

// Writing only needs the project directory – the file itself is read and written through node:fs.
const api = (directory = dir) => ({ location: { directory }, ui: { router: { current: () => ({ type: "home" }) } } }) as unknown as Context

const config = (name = "config.yaml") => readFile(join(dir, "openspec", name), "utf8")
const state = () => readPluginState({ list: async () => [], read: (path) => readFile(join(dir, path), "utf8") })

async function seed(content: string, name = "config.yaml") {
  await mkdir(join(dir, "openspec"), { recursive: true })
  await writeFile(join(dir, "openspec", name), content, "utf8")
}

describe("writeInitMarker", () => {
  test("creates the directory and file when the project has no openspec/ yet", async () => {
    expect(await writeInitMarker(api(), true)).toBe(true)
    expect(await config()).toContain("schema: spec-driven")
    expect(await state()).toEqual({ init: { inProgress: true, done: [] }, update: null, toolingVersion: null })
  })

  test("writes and clears the marker through a native project path", async () => {
    const project = api(toNamespacedPath(dir))
    expect(await writeInitMarker(project, true)).toBe(true)
    expect((await state()).init.inProgress).toBe(true)
    expect(await clearInitMarker(project)).toBe(true)
    expect((await state()).init.inProgress).toBe(false)
  })

  test("keeps existing context, rules and comments intact", async () => {
    await seed(["# hand-written", "schema: spec-driven", "context: |", "  Tech stack: TypeScript", "rules:", "  tasks:", "    - keep them small", ""].join("\n"))
    expect(await writeInitMarker(api(), true)).toBe(true)

    const out = await config()
    expect(out).toContain("# hand-written")
    expect(out).toContain("Tech stack: TypeScript")
    expect(out).toContain("- keep them small")
    expect((await state()).init.inProgress).toBe(true)
  })

  test("preserves a comment-only config when adding the schema and marker", async () => {
    await seed("# project configuration\n")
    expect(await writeInitMarker(api(), true)).toBe(true)
    expect(await config()).toContain("# project configuration")
    expect(await config()).toContain("schema: spec-driven")
    expect((await state()).init.inProgress).toBe(true)
  })

  test("resume keeps the recorded stages, a fresh init clears them", async () => {
    await seed('schema: spec-driven\nplugin:\n  init:\n    in-progress: false\n    done: ["tooling", "config"]\n')

    await writeInitMarker(api(), false) // resume
    expect(await state()).toMatchObject({ init: { inProgress: true, done: ["tooling", "config"] } })

    await writeInitMarker(api(), true) // start over
    expect(await state()).toMatchObject({ init: { inProgress: true, done: [] } })
  })

  test("leaves the post-update flag alone", async () => {
    await seed("plugin:\n  update-in-progress:\n    old: 0.2.1\n    new: 0.3.0\n")
    await writeInitMarker(api(), true)
    expect(await state()).toEqual({ update: { old: "0.2.1", new: "0.3.0" }, init: { inProgress: true, done: [] }, toolingVersion: null })
  })


  test("refuses when the project directory isn't on this machine", async () => {
    expect(await writeInitMarker(api(join(dir, "nope")), true)).toBe(false)
  })

  test("refuses on malformed yaml rather than clobbering it", async () => {
    await seed("plugin: [unclosed\n")
    expect(await writeInitMarker(api(), true)).toBe(false)
    expect(await config()).toBe("plugin: [unclosed\n")
  })
})

test("sets and clears the marker in the existing config.yml without creating config.yaml", async () => {
  await seed("# original config\nschema: spec-driven\ncontext: existing\n", "config.yml")
  expect(await writeInitMarker(api(), true)).toBe(true)
  expect((await state()).init.inProgress).toBe(true)
  expect(await clearInitMarker(api())).toBe(true)
  expect(await config("config.yml")).toBe("# original config\nschema: spec-driven\ncontext: existing\n")
  await expect(config()).rejects.toMatchObject({ code: "ENOENT" })
})

test("leaves config.yml alone when config.yaml exists but cannot be read", async () => {
  await seed("schema: spec-driven\n", "config.yml")
  await mkdir(join(dir, "openspec/config.yaml"))
  expect(await writeInitMarker(api(), true)).toBe(false)
  expect(await clearInitMarker(api())).toBe(false)
  expect(await config("config.yml")).toBe("schema: spec-driven\n")
})

describe("clearInitMarker", () => {
  test("drops the init block and the empty plugin block with it", async () => {
    await seed("schema: spec-driven\ncontext: |\n  Tech stack: TypeScript\nplugin:\n  init:\n    in-progress: true\n    done: []\n")
    expect(await clearInitMarker(api())).toBe(true)

    const out = await config()
    expect(out).toContain("Tech stack: TypeScript")
    expect(out).not.toContain("plugin:")
    expect(await state()).toEqual({ init: { inProgress: false, done: [] }, update: null, toolingVersion: null })
  })

  test("preserves the post-update flag and verified tooling version when clearing the init marker", async () => {
    await seed('plugin:\n  init:\n    in-progress: true\n    done: ["tooling"]\n  tooling-version: "2.2.0"\n  update-in-progress:\n    old: 0.2.1\n    new: 0.3.0\n')
    expect(await clearInitMarker(api())).toBe(true)
    expect(await state()).toEqual({ init: { inProgress: false, done: [] }, update: { old: "0.2.1", new: "0.3.0" }, toolingVersion: "2.2.0" })
  })

  test("is a no-op when there is no config or no marker", async () => {
    expect(await clearInitMarker(api())).toBe(true)
    await seed("schema: spec-driven\n")
    expect(await clearInitMarker(api())).toBe(true)
    expect(await config()).toContain("schema: spec-driven")
  })

  test("falls back to the agent when it can't reach or read the file", async () => {
    expect(await clearInitMarker(api(join(dir, "nope")))).toBe(false)
    await seed("plugin: [unclosed\n")
    expect(await clearInitMarker(api())).toBe(false)
    expect(await config()).toBe("plugin: [unclosed\n")
  })
})
