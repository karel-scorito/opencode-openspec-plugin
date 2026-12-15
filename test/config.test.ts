import { describe, expect, test } from "bun:test"
import { readPluginState } from "../src/lib/config"
import type { FileClient } from "../src/lib/openspec"

function mockClient(read: Record<string, string>): FileClient {
  return {
    list: async () => [],
    read: async (path) => {
      if (!Object.hasOwn(read, path)) throw { _tag: "FileNotFoundError" }
      return read[path]
    },
  }
}

// Both markers come out of one read; each describe block asserts on its own half.
const readInitFlag = async (c: FileClient) => (await readPluginState(c)).init
const readUpdateFlag = async (c: FileClient) => (await readPluginState(c)).update

describe("setup state", () => {
  test("reads the marker written before install, with no stage done yet", async () => {
    const client = mockClient({
      "openspec/config.yaml": "schema: spec-driven\nplugin:\n  init:\n    in-progress: true\n    done: []\n",
    })
    expect(await readInitFlag(client)).toEqual({ inProgress: true, done: [] })
  })

  test("reads the checkpointed stages in order", async () => {
    const client = mockClient({
      "openspec/config.yaml": 'plugin:\n  init:\n    in-progress: true\n    done: ["tooling", "config"]\n',
    })
    expect(await readInitFlag(client)).toEqual({ inProgress: true, done: ["tooling", "config"] })
  })

  test("clears once the agent drops the init block", async () => {
    const client = mockClient({ "openspec/config.yaml": "schema: spec-driven\ncontext: |\n  Tech stack: TypeScript\n" })
    expect(await readInitFlag(client)).toEqual({ inProgress: false, done: [] })
  })


  test("treats a missing or malformed config as no marker", async () => {
    expect(await readInitFlag(mockClient({}))).toEqual({ inProgress: false, done: [] })
    expect(await readInitFlag(mockClient({ "openspec/config.yaml": "plugin: [unclosed\n" }))).toEqual({
      inProgress: false,
      done: [],
    })
  })

  test("drops unknown stage names and a non-list done", async () => {
    const bogus = mockClient({ "openspec/config.yaml": 'plugin:\n  init:\n    in-progress: true\n    done: ["tooling", "nope"]\n' })
    expect(await readInitFlag(bogus)).toEqual({ inProgress: true, done: ["tooling"] })
    const notAList = mockClient({ "openspec/config.yaml": "plugin:\n  init:\n    in-progress: true\n    done: tooling\n" })
    expect(await readInitFlag(notAList)).toEqual({ inProgress: true, done: [] })
  })

  test("stages survive without the in-progress flag", async () => {
    const client = mockClient({ "openspec/config.yaml": 'plugin:\n  init:\n    done: ["tooling"]\n' })
    expect(await readInitFlag(client)).toEqual({ inProgress: false, done: ["tooling"] })
  })
})

describe("pending update state", () => {
  test("reads the version range", async () => {
    const client = mockClient({
      "openspec/config.yaml": "plugin:\n  update-in-progress:\n    old: 0.2.1\n    new: 0.3.0\n",
    })
    expect(await readUpdateFlag(client)).toEqual({ old: "0.2.1", new: "0.3.0" })
  })

  test("coexists with the init marker", async () => {
    const client = mockClient({
      "openspec/config.yaml":
        'plugin:\n  init:\n    in-progress: true\n    done: ["tooling"]\n  update-in-progress:\n    old: 0.2.1\n    new: 0.3.0\n',
    })
    expect(await readUpdateFlag(client)).toEqual({ old: "0.2.1", new: "0.3.0" })
    expect(await readInitFlag(client)).toEqual({ inProgress: true, done: ["tooling"] })
  })

  test("is null without a config or a flag", async () => {
    expect(await readUpdateFlag(mockClient({}))).toBeNull()
    expect(await readUpdateFlag(mockClient({ "openspec/config.yaml": "schema: spec-driven\n" }))).toBeNull()
  })
})

test("reads the verified tooling version without changing the setup and update markers", async () => {
  const client = mockClient({
    "openspec/config.yaml": 'plugin:\n  tooling-version: "2.2.0"\n  update-in-progress:\n    old: 2.0.0\n    new: 2.0.1\n  init:\n    in-progress: true\n    done: ["tooling"]\n',
  })
  expect(await readPluginState(client)).toEqual({
    toolingVersion: "2.2.0",
    update: { old: "2.0.0", new: "2.0.1" },
    init: { inProgress: true, done: ["tooling"] },
  })
  expect((await readPluginState(mockClient({ "openspec/config.yaml": "plugin:\n  tooling-version: latest\n" }))).toolingVersion).toBeNull()
})

test("reads config.yml only when config.yaml is missing", async () => {
  const legacy = { "openspec/config.yml": 'plugin:\n  tooling-version: "2.2.0"\n' }
  expect((await readPluginState(mockClient(legacy))).toolingVersion).toBe("2.2.0")
  expect((await readPluginState(mockClient({ ...legacy, "openspec/config.yaml": 'plugin:\n  tooling-version: "2.3.0"\n' }))).toolingVersion).toBe("2.3.0")
  for (const content of ["", "plugin: [broken"]) {
    expect((await readPluginState(mockClient({ ...legacy, "openspec/config.yaml": content }))).toolingVersion).toBeNull()
  }
})
