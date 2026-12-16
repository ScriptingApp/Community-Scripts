import { AppEvents, useEffect, useRef, useState } from "scripting"
import type { ColorScheme, ScenePhase } from "scripting"
import { savedAppearance, type Appearance } from "."
import { scheduleUI } from "../hooks/scheduleUI"

type AppearanceState = { appearance: Appearance; scheme: ColorScheme }

export const useAppearance = (initialAppearance?: Appearance) => {
  const [state, setState] = useState<AppearanceState>(() => {
    const appearance = initialAppearance ?? savedAppearance()
    return { appearance, scheme: appearance === "system" ? Device.colorScheme : appearance }
  })
  const current = useRef(state)
  const preferenceVersion = useRef(0)
  const mounted = useRef(true)

  const apply = (appearance: Appearance, systemScheme: ColorScheme): void => {
    const previous = current.current
    const scheme = appearance === "system" ? systemScheme : appearance
    if (previous.appearance === appearance && previous.scheme === scheme) return
    const next = { appearance, scheme }
    // 事件回调必须在下次渲染前就能读到新偏好。
    current.current = next
    // 即使配色相同，也必须通过原生事务提交；直接更新可能阻塞主题菜单的事件回调。
    void withAnimation(Animation.smooth({ duration: 0.24, extraBounce: 0 }), () => {
      if (!mounted.current || current.current !== next) return
      setState(next)
    })
  }

  const changeAppearance = (appearance: Appearance): void => {
    preferenceVersion.current++
    // 立即查询系统主题，手动主题生效期间系统配色可能已改变。
    const systemScheme = Device.colorScheme
    if (current.current.appearance !== appearance) Storage.set("relay_appearance", appearance)
    apply(appearance, systemScheme)
  }

  useEffect(() => {
    mounted.current = true
    let active = true, queued = false
    let pending: { scheme: ColorScheme; version: number } | undefined
    let timer: ReturnType<typeof setTimeout> | undefined
    const notify = (scheme: ColorScheme): void => {
      if (current.current.appearance !== "system") return
      pending = { scheme, version: preferenceVersion.current }
      if (queued) return
      queued = true
      timer = scheduleUI(() => {
        queued = false
        const latest = pending
        pending = undefined
        if (!active || !latest || latest.version !== preferenceVersion.current || current.current.appearance !== "system") return
        apply("system", latest.scheme)
      })
    }
    const colorChanged = (scheme: ColorScheme): void => {
      notify(scheme)
    }
    const phaseChanged = (phase: ScenePhase): void => {
      if (phase === "active") notify(Device.colorScheme)
    }
    AppEvents.colorScheme.addListener(colorChanged)
    AppEvents.scenePhase.addListener(phaseChanged)
    // 补查首次渲染到注册监听之间可能发生的变化。
    if (current.current.appearance === "system") apply("system", Device.colorScheme)
    return () => {
      mounted.current = false
      active = false
      clearTimeout(timer)
      AppEvents.colorScheme.removeListener(colorChanged)
      AppEvents.scenePhase.removeListener(phaseChanged)
    }
  }, [])

  return { ...state, changeAppearance }
}
