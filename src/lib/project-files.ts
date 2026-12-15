export const CONFIG_FILENAMES = ["config.yaml", "config.yml"] as const

// The OpenCode file API and local Node filesystem use different error tags.
export function isFileNotFound(error: unknown): boolean {
  if (!error || typeof error !== "object") return false
  return ("_tag" in error && error._tag === "FileNotFoundError") || ("code" in error && error.code === "ENOENT")
}
