import { LyricAgent, LyricLine, LyricSyllable } from "./types"

/**
 * Minimal TTML support for AMLL TTML DB documents.
 *
 * The app has no DOM, so this module ships a small dependency-free XML reader
 * that only understands the subset AMLL emits: elements, attributes, text,
 * comments and entities. Anything it cannot parse yields an empty result and
 * the caller falls back to the existing YRC/LRC pipeline.
 */

type XmlNode = {
  name: string
  /** Tag name without its namespace prefix. */
  localName: string
  attributes: Record<string, string>
  /** Children and text runs in document order. */
  contents: Array<{ kind: "child"; node: XmlNode } | { kind: "text"; text: string }>
}

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: "\"",
  apos: "'",
  nbsp: "\u00a0",
}

function decodeEntities(text: string): string {
  if (!text.includes("&")) return text
  return text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, body: string) => {
    if (body.startsWith("#x") || body.startsWith("#X")) {
      const code = Number.parseInt(body.slice(2), 16)
      return Number.isFinite(code) ? String.fromCodePoint(code) : match
    }
    if (body.startsWith("#")) {
      const code = Number.parseInt(body.slice(1), 10)
      return Number.isFinite(code) ? String.fromCodePoint(code) : match
    }
    const named = ENTITIES[body]
    return named != null ? named : match
  })
}

function localNameOf(name: string): string {
  const colon = name.indexOf(":")
  return colon >= 0 ? name.slice(colon + 1) : name
}

/**
 * Attribute lookup by local name. TTML documents vary in which prefix they bind
 * (`ttm:agent` vs `agent`, `xml:lang` vs `lang`), so prefixes are ignored.
 */
function attribute(node: XmlNode, localName: string): string | undefined {
  const direct = node.attributes[localName]
  if (direct != null) return direct
  for (const key of Object.keys(node.attributes)) {
    if (localNameOf(key) === localName) return node.attributes[key]
  }
  return undefined
}

function parseAttributes(source: string): Record<string, string> {
  const attributes: Record<string, string> = {}
  const pattern = /([^\s=/>]+)\s*=\s*("([^"]*)"|'([^']*)')/g
  let match = pattern.exec(source)
  while (match) {
    const value = match[3] != null ? match[3] : match[4] ?? ""
    attributes[match[1]] = decodeEntities(value)
    match = pattern.exec(source)
  }
  return attributes
}

function createNode(name: string, attributes: Record<string, string>): XmlNode {
  return { name, localName: localNameOf(name), attributes, contents: [] }
}

/** Parse an XML document into a tree. Returns undefined when malformed. */
export function parseXml(source: string): XmlNode | undefined {
  const root = createNode("#document", {})
  const stack: XmlNode[] = [root]
  let index = 0
  const length = source.length

  while (index < length) {
    const open = source.indexOf("<", index)
    if (open < 0) {
      const trailing = source.slice(index)
      if (trailing.trim()) stack[stack.length - 1].contents.push({ kind: "text", text: decodeEntities(trailing) })
      break
    }
    if (open > index) {
      const text = source.slice(index, open)
      stack[stack.length - 1].contents.push({ kind: "text", text: decodeEntities(text) })
    }

    if (source.startsWith("<!--", open)) {
      const end = source.indexOf("-->", open + 4)
      if (end < 0) return undefined
      index = end + 3
      continue
    }
    if (source.startsWith("<![CDATA[", open)) {
      const end = source.indexOf("]]>", open + 9)
      if (end < 0) return undefined
      stack[stack.length - 1].contents.push({ kind: "text", text: source.slice(open + 9, end) })
      index = end + 3
      continue
    }
    if (source.startsWith("<?", open) || source.startsWith("<!", open)) {
      const end = source.indexOf(">", open)
      if (end < 0) return undefined
      index = end + 1
      continue
    }

    const close = source.indexOf(">", open)
    if (close < 0) return undefined
    const raw = source.slice(open + 1, close)

    if (raw.startsWith("/")) {
      const name = raw.slice(1).trim()
      // Tolerate a stray close tag rather than discarding the whole document.
      for (let depth = stack.length - 1; depth > 0; depth--) {
        if (stack[depth].name === name) {
          stack.length = depth
          break
        }
      }
      index = close + 1
      continue
    }

    const selfClosing = raw.endsWith("/")
    const body = selfClosing ? raw.slice(0, -1) : raw
    const nameMatch = /^([^\s/>]+)/.exec(body)
    if (!nameMatch) return undefined
    const node = createNode(nameMatch[1], parseAttributes(body.slice(nameMatch[1].length)))
    stack[stack.length - 1].contents.push({ kind: "child", node })
    if (!selfClosing) stack.push(node)
    index = close + 1
  }

  return root
}

function children(node: XmlNode): XmlNode[] {
  return node.contents
    .filter((entry): entry is { kind: "child"; node: XmlNode } => entry.kind === "child")
    .map((entry) => entry.node)
}

function descendants(node: XmlNode, localName: string): XmlNode[] {
  const result: XmlNode[] = []
  const queue = [...children(node)]
  while (queue.length > 0) {
    const current = queue.shift()!
    if (current.localName === localName) result.push(current)
    queue.push(...children(current))
  }
  return result
}

function hasRole(node: XmlNode, role: string): boolean {
  return attribute(node, "role") === role
}

const AUXILIARY_ROLES = ["x-translation", "x-roman", "x-bg"]

/** Concatenated text of a subtree, skipping annotation spans. */
function textOf(node: XmlNode, excludeRoles: string[] = []): string {
  let result = ""
  for (const entry of node.contents) {
    if (entry.kind === "text") {
      result += entry.text
      continue
    }
    if (excludeRoles.some((role) => hasRole(entry.node, role))) continue
    result += textOf(entry.node, excludeRoles)
  }
  return result
}

/**
 * TTML clock values: `12.5`, `1:02.250`, `1:02:03.5`, `250ms`, `1.5s`.
 * Returns milliseconds, or undefined when the value is absent or malformed.
 */
export function parseTtmlTimeMs(value: string | undefined): number | undefined {
  if (value == null) return undefined
  const text = value.trim()
  if (!text) return undefined
  if (text.endsWith("ms")) {
    const milliseconds = Number(text.slice(0, -2))
    return Number.isFinite(milliseconds) ? Math.round(milliseconds) : undefined
  }
  if (text.endsWith("s")) {
    const seconds = Number(text.slice(0, -1))
    return Number.isFinite(seconds) ? Math.round(seconds * 1000) : undefined
  }
  const parts = text.split(":")
  if (parts.length === 1) {
    const seconds = Number(parts[0])
    return Number.isFinite(seconds) ? Math.round(seconds * 1000) : undefined
  }
  const seconds = Number(parts[parts.length - 1])
  const minutes = Number(parts[parts.length - 2])
  if (!Number.isFinite(seconds) || !Number.isFinite(minutes)) return undefined
  const hoursValue = parts.length >= 3 ? Number(parts[parts.length - 3]) : 0
  const hours = Number.isFinite(hoursValue) ? hoursValue : 0
  return Math.round((hours * 3600 + minutes * 60 + seconds) * 1000)
}

function normalized(value: string | undefined): string | undefined {
  const text = value?.trim()
  return text ? text : undefined
}

/**
 * Timed `<span>` runs directly under a node. A whitespace-only text run that
 * follows a span belongs to that span, otherwise word boundaries would be lost
 * when the syllable texts are joined back together.
 */
function parseTimedSpans(parent: XmlNode): LyricSyllable[] {
  const result: LyricSyllable[] = []
  const contents = parent.contents
  for (let index = 0; index < contents.length; index++) {
    const entry = contents[index]
    if (entry.kind !== "child") continue
    const span = entry.node
    if (span.localName !== "span") continue
    if (AUXILIARY_ROLES.some((role) => hasRole(span, role))) continue
    const startMs = parseTtmlTimeMs(attribute(span, "begin"))
    const endMs = parseTtmlTimeMs(attribute(span, "end"))
    if (startMs == null || endMs == null || endMs < startMs) continue
    let text = textOf(span, AUXILIARY_ROLES)
    const next = contents[index + 1]
    if (next?.kind === "text" && !next.text.includes("\n") && /^\s+$/.test(next.text)) {
      text += next.text
    }
    if (!text) continue
    result.push({ text, startMs, endMs })
  }
  return result
}

type AuxiliaryTrack = {
  language?: string
  text: string
  syllables: LyricSyllable[]
}

/** Prefer Simplified Chinese, then any Chinese, then English, then anything. */
function languagePriority(language: string | undefined): number {
  const value = (language ?? "").toLowerCase()
  if (value.includes("zh-hans") || value.includes("zh_cn")) return 0
  if (value === "zh" || value.startsWith("zh-")) return 1
  if (value.startsWith("en")) return 2
  return 3
}

function preferredTrack(tracks: AuxiliaryTrack[]): AuxiliaryTrack | undefined {
  let best: AuxiliaryTrack | undefined
  for (const track of tracks) {
    if (!best || languagePriority(track.language) < languagePriority(best.language)) best = track
  }
  return best
}

function parseAuxiliaryTracks(root: XmlNode, containerName: string): Map<string, AuxiliaryTrack[]> {
  const result = new Map<string, AuxiliaryTrack[]>()
  for (const container of descendants(root, containerName)) {
    const inheritedLanguage = attribute(container, "lang")
    for (const textNode of descendants(container, "text")) {
      const key = attribute(textNode, "for")
      if (!key) continue
      const syllables = parseTimedSpans(textNode)
      const raw = syllables.length > 0
        ? syllables.map((syllable) => syllable.text).join("")
        : textOf(textNode, ["x-bg"])
      const text = normalized(raw)
      if (!text) continue
      const bucket = result.get(key) ?? []
      bucket.push({ language: attribute(textNode, "lang") ?? inheritedLanguage, text, syllables })
      result.set(key, bucket)
    }
  }
  return result
}

/** Inline annotation spans (`x-translation` / `x-roman`) attached to a line. */
function preferredRoleText(node: XmlNode, role: string): string | undefined {
  const candidates: AuxiliaryTrack[] = []
  for (const child of children(node)) {
    if (child.localName !== "span" || !hasRole(child, role)) continue
    const text = normalized(textOf(child))
    if (!text) continue
    candidates.push({ language: attribute(child, "lang"), text, syllables: [] })
  }
  return preferredTrack(candidates)?.text
}

function parseAgents(root: XmlNode): Map<string, LyricAgent> {
  const result = new Map<string, LyricAgent>()
  let personIndex = 0
  for (const node of descendants(root, "agent")) {
    const identifier = attribute(node, "id")
    if (!identifier || result.has(identifier)) continue
    const type = attribute(node, "type")?.toLowerCase()
    if (type === "group") {
      result.set(identifier, "chorus")
      continue
    }
    // The first person voice keeps the default left alignment; a second one
    // becomes the flipped duet part.
    result.set(identifier, personIndex === 0 ? "primary" : "secondary")
    personIndex += 1
  }
  return result
}

/** Attach per-syllable romanization by index when both tracks agree in length. */
function withSyllableRomanization(
  syllables: LyricSyllable[],
  romanizationSyllables: LyricSyllable[],
): LyricSyllable[] {
  if (romanizationSyllables.length !== syllables.length || syllables.length === 0) return syllables
  return syllables.map((syllable, index) => {
    const romanization = normalized(romanizationSyllables[index]?.text)
    return romanization ? { ...syllable, romanization } : syllable
  })
}

function buildLine(
  node: XmlNode,
  options: {
    agents: Map<string, LyricAgent>
    translations: Map<string, AuxiliaryTrack[]>
    transliterations: Map<string, AuxiliaryTrack[]>
    isBackground: boolean
  },
): LyricLine | undefined {
  const startMs = parseTtmlTimeMs(attribute(node, "begin"))
  const endMs = parseTtmlTimeMs(attribute(node, "end"))
  if (startMs == null || endMs == null || endMs < startMs) return undefined

  const rawSyllables = parseTimedSpans(node)
  const text = normalized(
    rawSyllables.length > 0
      ? rawSyllables.map((syllable) => syllable.text).join("")
      : textOf(node, AUXILIARY_ROLES),
  )
  if (!text) return undefined

  const key = attribute(node, "key")
  const translation = preferredRoleText(node, "x-translation")
    ?? (key ? preferredTrack(options.translations.get(key) ?? [])?.text : undefined)
  const transliteration = key ? preferredTrack(options.transliterations.get(key) ?? []) : undefined
  const romanization = preferredRoleText(node, "x-roman") ?? transliteration?.text

  return {
    time: startMs / 1000,
    startMs,
    durationMs: endMs - startMs,
    endMs,
    text,
    syllables: withSyllableRomanization(rawSyllables, transliteration?.syllables ?? []),
    timingSource: rawSyllables.length > 0 ? "official" : undefined,
    translation: normalized(translation),
    romanization: normalized(romanization),
    isBackground: options.isBackground || undefined,
    agent: options.agents.get(attribute(node, "agent") ?? ""),
    kind: "lyric",
  }
}

/**
 * A background (`x-bg`) span carries its own timed spans and renders as a
 * separate, dimmer harmony line right after its host.
 */
function buildBackgroundLine(
  host: XmlNode,
  options: Parameters<typeof buildLine>[1],
): LyricLine | undefined {
  const span = children(host).find((child) => child.localName === "span" && hasRole(child, "x-bg"))
  if (!span) return undefined
  return buildLine(span, { ...options, isBackground: true })
}

/**
 * Parse an AMLL TTML document into the app's lyric model. Returns an empty
 * array for anything that is not a usable word-timed document, so callers can
 * fall back to another source.
 */
export function parseTTML(source: string): LyricLine[] {
  if (!source || !source.includes("<")) return []
  const root = parseXml(source)
  if (!root) return []

  const options = {
    agents: parseAgents(root),
    translations: parseAuxiliaryTracks(root, "translation"),
    transliterations: parseAuxiliaryTracks(root, "transliteration"),
    isBackground: false,
  }

  const lines: LyricLine[] = []
  for (const node of descendants(root, "p")) {
    const line = buildLine(node, options)
    if (!line) continue
    lines.push(line)
    const background = buildBackgroundLine(node, options)
    // A background line inherits its host's start when the span omits timing,
    // so ordering stays stable after the sort below.
    if (background) lines.push(background)
  }

  return lines.sort((a, b) => a.startMs - b.startMs)
}

/**
 * Metadata embedded in the AMLL header. Used to reject a document that was
 * keyed to a different track before it can override the official lyrics.
 */
export function parseTTMLMetadata(source: string): { musicName?: string; artists?: string; ncmId?: string } {
  const root = parseXml(source)
  if (!root) return {}
  const result: { musicName?: string; artists?: string; ncmId?: string } = {}
  for (const node of descendants(root, "meta")) {
    const key = attribute(node, "key")
    const value = normalized(attribute(node, "value"))
    if (!key || !value) continue
    if (key === "musicName") result.musicName = value
    else if (key === "artists") result.artists = value
    else if (key === "ncmMusicId") result.ncmId = value
  }
  return result
}
