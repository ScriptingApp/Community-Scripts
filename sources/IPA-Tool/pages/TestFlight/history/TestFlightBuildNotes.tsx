import { Button, Image, ProgressView, useEffect, useRef, useState } from "scripting"
import { getLanguagePreference, tr } from "../../../localization"

const automaticTranslationTimeoutMs = 15_000
const manualTranslationTimeoutMs = 30_000

class TranslationTimeoutError extends Error {
  constructor() {
    super(tr("系统翻译等待超时"))
    this.name = "TranslationTimeoutError"
  }
}

const awaitTranslation = async (run: () => Promise<string>, deadline: number) => {
  const remaining = deadline - Date.now()
  if (remaining <= 0) throw new TranslationTimeoutError()
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new TranslationTimeoutError()), remaining)
    })
    return await Promise.race([run(), timeout])
  } finally {
    if (timer !== undefined) clearTimeout(timer)
  }
}

type NotesTranslation =
  | { status: "original" | "loading" | "failed" | "alreadyInTarget" }
  | { status: "translated"; text: string; visible: boolean }

export const useTestFlightTranslation = () =>
  useState(() => typeof Translation === "function" ? new Translation() : undefined)[0]

const languageKey = (value: string) => {
  const [language, ...parts] = value.toLowerCase().split(/[-_]/)
  if (language !== "zh") return language
  if (parts.includes("hans")) return "zh-hans"
  if (parts.includes("hant") || parts.some(part => ["tw", "hk", "mo"].includes(part))) return "zh-hant"
  return "zh-hans"
}

const detectLanguage = (text: string) => {
  const hypothesis = typeof NaturalLanguage !== "undefined"
    ? NaturalLanguage.languageHypotheses?.(text, { maximumCount: 1 })?.[0] : undefined
  return hypothesis && hypothesis.confidence >= 0.8 ? hypothesis.language : undefined
}

const splitNotesByLanguage = (notes: string, source?: string) => {
  const parts = notes.split(/(\r\n|\n|\r)/)
  const sections: { start: number; end: number; source?: string }[] = []
  for (let index = 0; index < parts.length; index += 2) {
    if (!parts[index].trim()) continue
    const language = parts.length === 1 ? source : detectLanguage(parts[index]) ?? source
    const previous = sections.at(-1)
    if (previous && previous.end === index - 2 && previous.source === language) {
      previous.end = index
    } else {
      sections.push({ start: index, end: index, source: language })
    }
  }
  return { parts, sections }
}

type NotesResult = { input: string; target?: string; state: NotesTranslation }
// Keep the completed status and display choice across navigation for this script run.
const completedNotes = new Map<string, NotesResult>()
const translationCacheLimit = 128
const preferredTarget = () => {
  const preference = getLanguagePreference()
  return preference === "system" ? Device.preferredLanguages?.[0] || Device.systemLanguageTag || undefined : preference
}
const notesCacheKey = (notes?: string, target?: string) => notes?.trim() ? JSON.stringify([notes, target]) : undefined

export const readCachedTestFlightNotesText = (notes?: string) => {
  const key = notesCacheKey(notes, preferredTarget())
  const state = key === undefined ? undefined : completedNotes.get(key)?.state
  return state?.status === "translated" && state.visible ? state.text : notes
}

type NotesGate = { isReady: () => boolean; onReady: (resume: () => void) => () => void }

export const useTestFlightNotes = (notes?: string, translation?: Translation, active = true, gate?: NotesGate) => {
  const target = preferredTarget()
  const cacheKey = notesCacheKey(notes, target)
  const readCompleted = () => cacheKey === undefined ? undefined : completedNotes.get(cacheKey)
  // A remounted card can measure cached text on its first layout; only new results need the gate.
  const [result, setResult] = useState<NotesResult | undefined>(readCompleted)
  const cached = useRef<NotesResult>()
  const current = result?.input === notes && result?.target === target ? result : undefined
  const completed = readCompleted()
  const state = (completed ?? current)?.state
  // Restore the status immediately; only the text waits for the card to expand.
  const displayed = (gate ? current : completed ?? current)?.state
  const pending = useRef<symbol>()
  const canPublish = () => gate?.isReady() ?? true
  const loading = state?.status === "loading"
  const alreadyInTarget = state?.status === "alreadyInTarget"
  const prefersTranslation = state?.status === "translated" && state.visible
  const showTranslation = displayed?.status === "translated" && displayed.visible

  const save = (input: string, state: NotesTranslation) => {
    const next = { input, target, state }
    cached.current = next
    if (cacheKey !== undefined && (state.status === "translated" || state.status === "alreadyInTarget")) {
      completedNotes.delete(cacheKey)
      completedNotes.set(cacheKey, next)
      if (completedNotes.size > translationCacheLimit) {
        const oldest = completedNotes.keys().next().value
        if (oldest !== undefined) completedNotes.delete(oldest)
      }
    }
    if (canPublish()) setResult(next)
  }

  const translate = async (automatic: boolean) => {
    if (!notes?.trim() || !translation || pending.current) return
    const completed = readCompleted()
    if (completed) {
      if (canPublish()) setResult(completed)
      return
    }
    const token = Symbol()
    const deadline = Date.now() + (automatic ? automaticTranslationTimeoutMs : manualTranslationTimeoutMs)
    pending.current = token
    let phase = "detectLanguage"
    let sourceLanguage: string | undefined
    const logTranslationError = (error: unknown) => {
      const code = error != null && typeof error === "object" && "code" in error ? error.code : undefined
      console.warn(automatic ? "[TF 自动翻译] 异常" : "[TF 手动翻译] 异常", { phase, source: sourceLanguage, target,
        name: error instanceof Error ? error.name : undefined,
        message: error instanceof Error ? error.message.replaceAll(notes, "[正文]").slice(0, 240) : undefined,
        code: typeof code === "number" || typeof code === "string" ? code : undefined,
        stale: pending.current !== token })
    }
    const translateSection = async (input: string, target: string, source?: string) => {
      const options = { text: input, source, target }
      if (!automatic || !source) {
        phase = "translate"
        return awaitTranslation(() => translation.translate(options), deadline)
      }
      phase = "translateInstalled"
      try {
        return await awaitTranslation(() => translation.translateInstalled({ ...options, source }), deadline)
      } catch (error) {
        if (error instanceof TranslationTimeoutError) throw error
        logTranslationError(error)
        if (pending.current !== token) return
        if (!canPublish()) {
          save(notes, { status: "original" })
          return
        }
        phase = "translateFallback"
        return awaitTranslation(() => translation.translate(options), deadline)
      }
    }
    try {
      const source = detectLanguage(notes)
      sourceLanguage = source
      const { parts, sections } = splitNotesByLanguage(notes, source)
      const targetKey = target && languageKey(target)
      const foreign = sections.filter(section => section.source && languageKey(section.source) !== targetKey)
      if (targetKey && !foreign.length && sections.every(section => section.source)) {
        if (automatic) console.log("[TF 自动翻译] 已判定为目标语言", { source, target })
        save(notes, { status: "alreadyInTarget" })
        return
      }
      if (automatic && (!foreign.length || !target || typeof translation.translateInstalled !== "function")) {
        console.log("[TF 自动翻译] 跳过", !foreign.length ? "未识别到需翻译的语言" : !target ? "缺少目标语言" : "设备不支持 translateInstalled")
        return
      }
      save(notes, { status: "loading" })
      let text: string
      if (target && foreign.length) {
        for (const section of foreign) {
          const input = parts.slice(section.start, section.end + 1).join("")
          sourceLanguage = section.source
          const translated = await translateSection(input, target, section.source)
          if (translated === undefined) return
          if (pending.current !== token) {
            if (automatic) console.log("[TF 自动翻译] 结果已过期，未显示")
            return
          }
          phase = "readTranslationResult"
          if (!translated.trim()) continue
          parts[section.start] = translated
          parts.fill("", section.start + 1, section.end + 1)
        }
        text = parts.join("")
      } else {
        phase = "translate"
        text = await awaitTranslation(() => translation.translate({ text: notes, source, target }), deadline)
      }
      if (pending.current !== token) return
      const changed = !!text.trim() && text !== notes
      if (automatic && !changed) console.log("[TF 自动翻译] 未产生新译文", { source: sourceLanguage, target })
      if (automatic && changed && !canPublish()) console.log("[TF 自动翻译] 已缓存译文，等待卡片展开")
      save(notes, changed ? { status: "translated", text, visible: true } : { status: "original" })
    } catch (error) {
      logTranslationError(error)
      if (pending.current === token) save(notes, { status: automatic ? "original" : "failed" })
    } finally {
      if (pending.current === token) pending.current = undefined
    }
  }

  useEffect(() => () => {
    pending.current = undefined
    cached.current = undefined
  }, [notes, target, translation])
  useEffect(() => {
    if (!active || !notes?.trim() || !translation) return
    const resume = () => {
      const saved = readCompleted() ?? cached.current
      if (saved) {
        if (saved.state.status === "translated" && !saved.state.visible) {
          console.log("[TF 自动翻译] 命中缓存，保留上次选择的原文")
        }
        setResult(previous => previous === saved ? previous : saved)
      } else {
        void translate(true)
      }
    }
    if (gate) return gate.onReady(resume)
    resume()
  }, [active, notes, target, translation, gate])

  const toggle = () => {
    if (!canPublish()) return
    const latest = readCompleted()?.state ?? state
    if (latest?.status === "alreadyInTarget" || latest?.status === "loading") return
    if (notes && latest?.status === "translated") {
      save(notes, { ...latest, visible: !latest.visible })
      return
    }
    return translate(false)
  }

  const action = notes?.trim() && translation ? (
    <Button action={toggle} buttonStyle="borderless" disabled={loading || alreadyInTarget}
      accessibilityLabel={loading ? tr("正在翻译") : alreadyInTarget ? tr("无需翻译") : prefersTranslation ? tr("看原文") : state?.status === "translated" ? tr("看译文") : tr("翻译")}>
      {loading ? <ProgressView controlSize="small" frame={{ width: 44, height: 44 }} accessibilityHidden /> : (
        <Image systemName="translate" font="body" opacity={showTranslation || alreadyInTarget ? 0.4 : 1}
          frame={{ width: 44, height: 44 }} contentShape="rect" accessibilityHidden />
      )}
    </Button>
  ) : null

  return { action, text: showTranslation ? displayed.text : notes, failed: state?.status === "failed" }
}
