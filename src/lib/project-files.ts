import { posix, win32 } from "node:path"

export const CONFIG_FILENAMES = ["config.yaml", "config.yml"] as const

// Choose the path rules of the server, which may run on a different OS than the TUI.
export function serverPaths(directory: string) {
  return /^(?:[a-z]:[\\/]|\\\\)/i.test(directory) ? win32 : posix
}

// The OpenCode file API and local Node filesystem use different error tags.
export function isFileNotFound(error: unknown): boolean {
  if (!error || typeof error !== "object") return false
  return ("_tag" in error && error._tag === "FileNotFoundError") || ("code" in error && error.code === "ENOENT")
}
