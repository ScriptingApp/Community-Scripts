import type { StartupController } from "./controller"
import { artwork } from "./artwork"
import { startupLayout, startupTargets } from "./layout"
import { scheduleUI } from "../../hooks/scheduleUI"

export type StartupWebLayout = {
  width: number; height: number; origin: {x:number;y:number}
  dark: boolean; paperColor: string; border: string; textPrimary: string; textSecondary: string; accent: string
}
type Browser = Pick<WebViewController, "addScriptMessageHandler" | "callAsyncJavaScript" | "loadFile" | "dispose">

// One controller/document per presentation. Web pulls the latest coarse snapshot
// through message replies; no repeated JS evaluation or frame traffic from native.
export const createStartupWebSession = (web: Browser, controller: StartupController, layout: StartupWebLayout, file: string, directory: string, onError: (message: string) => void) => {
  let alive = true, dirty = true, current = layout, landmarkStamp = ""
  const snapshot = () => ({ ...current, ...startupTargets(controller.landmarks,current.origin,current), ...startupLayout(current), reducedMotion: controller.reducedMotion,
    progress: controller.progress.read(), phase: controller.phase.read(), error: controller.error.read() })
  const changed = (): void => { dirty = true }
  const subscriptions = [controller.progress.subscribe(changed), controller.phase.subscribe(changed), controller.error.subscribe(changed)]
  const start = async (): Promise<void> => {
    try {
      await web.addScriptMessageHandler<{type:string;reducedMotion?:boolean}, boolean | ReturnType<typeof snapshot> | null>("startup", event => {
        if (!alive) return false
        // This path only reads snapshots. Native UI mutation remains deferred.
        if (event.type === "state") {
          const stamp=[...controller.landmarks].map(([name,r])=>`${name}:${r.x},${r.y},${r.width},${r.height}`).join(";")
          if(stamp!==landmarkStamp){dirty=true;landmarkStamp=stamp}
          if (!dirty) return null
          dirty = false
          return snapshot()
        }
        return new Promise<boolean | ReturnType<typeof snapshot>>(resolve => scheduleUI(() => {
          if (!alive) { resolve(false); return }
          if (event.type === "retry") {
            if (controller.phase.read() !== "error") { resolve(false); return }
            controller.retry()
            // Return the restarted state directly: a fast repeated failure can
            // otherwise occur entirely between two 160ms state polls.
            resolve(snapshot())
            return
          }
          if (event.type === "handoff") controller.beginHandoff(event.reducedMotion === true)
          else if (event.type === "complete") controller.finish()
          resolve(true)
        }))
      })
      if (!alive) return
      if (!await web.loadFile(file, directory)) throw new Error("本地 Web 页面未能载入")
      if (!alive) return
      await web.callAsyncJavaScript("return window.startup.initialize(config, glyphs)", {
        config: snapshot(), glyphs: artwork.map(({outline,transform}) => ({outline,transform: [...transform]})),
      })
    } catch (error) {
      if (!alive) return
      scheduleUI(() => {
        if (!alive) return
        onError(`启动动画加载失败：${error instanceof Error ? error.message : String(error)}`)
      })
    }
  }
  return { start, update: (next: StartupWebLayout): void => { current = next; changed() },
    dispose: (): void => {
      if (!alive) return
      alive = false
      subscriptions.forEach(unsubscribe => unsubscribe())
      web.dispose()
    },
  }
}
