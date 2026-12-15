// Match the OpenSpec Markdown parser. Backticks cannot occur in a backtick fence's info string.
export function openCodeFence(line: string): string | null {
  const match = /^\s*(`{3,}|~{3,})(.*)/.exec(line)
  if (!match) return null
  const [, marker, info] = match
  return marker[0] === "`" && info.includes("`") ? null : marker
}

export function closesCodeFence(line: string, opening: string): boolean {
  const marker = /^\s*(`{3,}|~{3,})\s*$/.exec(line)?.[1]
  return marker?.startsWith(opening) ?? false
}
