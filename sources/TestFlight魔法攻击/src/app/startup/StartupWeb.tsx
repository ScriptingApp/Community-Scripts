import { GeometryReader, Path, Rectangle, Script, WebView, useEffect, useRef, useState } from "scripting"
import type { Rect, VirtualNode } from "scripting"
import type { StartupController } from "./controller"
import { createStartupWebSession, type StartupWebLayout } from "./webSession"

export const StartupWeb = ({ controller, onError, ...layout }: StartupWebLayout & { controller: StartupController; onError: (message: string) => void }): VirtualNode => {
  const [web] = useState(() => new WebViewController({ ephemeral: true, settings: {
    isOpaque: false, backgroundColor: "rgba(0,0,0,0)", underPageBackgroundColor: "rgba(0,0,0,0)",
    isScrollEnabled: false, bounces: false, allowsLinkPreview: false,
    showsHorizontalScrollIndicator: false, showsVerticalScrollIndicator: false,
  } }))
  const session = useRef<ReturnType<typeof createStartupWebSession> | undefined>(undefined)
  const viewport = useRef<Rect | undefined>(undefined)
  // JSX may carry native identity/modifier fields. Never spread those into
  // callAsyncJavaScript: undefined, functions and host values are not JSON.
  const measured = (): StartupWebLayout => ({
    width: viewport.current?.width ?? layout.width, height: viewport.current?.height ?? layout.height,
    origin: {x:viewport.current?.x ?? layout.origin.x,y:viewport.current?.y ?? layout.origin.y},
    dark:layout.dark,paperColor:layout.paperColor,border:layout.border,textPrimary:layout.textPrimary,
    textSecondary:layout.textSecondary,accent:layout.accent,
  })
  useEffect(() => {
    const directory = Path.join(Script.directory, "assets")
    const active = createStartupWebSession(web, controller, measured(), Path.join(directory, "startup-web/index.html"), directory, onError)
    session.current = active
    void active.start()
    return () => { active.dispose(); session.current = undefined }
  }, [web, controller])
  useEffect(() => { session.current?.update(measured()) }, [layout.width,layout.height,layout.origin.x,layout.origin.y,layout.dark,layout.paperColor,layout.border,layout.textPrimary,layout.textSecondary,layout.accent])
  return <WebView controller={web} frame={{width:layout.width,height:layout.height}} ignoresSafeArea
    background={<GeometryReader ignoresSafeArea coordinateSpaces={["global"]}>{g=>{
      // The WebView can be placed differently from its safe-area-ignoring
      // parent. Measure the actual drawing surface, not that parent's frame.
      const frame=g.frame("global")
      if(frame.width>0&&frame.height>0){viewport.current=frame;session.current?.update(measured())}
      return <Rectangle fill="clear" allowsHitTesting={false}/>
    }}</GeometryReader>}/>
}
