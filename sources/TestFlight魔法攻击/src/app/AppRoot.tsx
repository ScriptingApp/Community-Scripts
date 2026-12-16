import { createStartup } from "./startup/controller"
import { StartupContext, StartupReveal, useStartup } from "./startup/context"
import { StartupLayer } from "./startup/StartupScene"
import { createPreparation, type PreparationController } from "./preparation/controller"
import { PreparationScreen } from "./preparation/PreparationScreen"
import { useBusState } from "../hooks/useBusState"
import { GeometryReader, ZStack, VStack, useState, NavigationStack, Toolbar, ToolbarItem, ToolbarSpacer, useRef, useEffect } from "scripting"
import type { VirtualNode } from "scripting"
import type { RelayModel } from "../pages/relay/useRelay"
import { useAppearance } from "../theme/useAppearance"
import { PageBackground } from "./chrome/PageBackground"
import { ThemeContext, themes, type Appearance } from "../theme"
import { WorkspaceHeader, WorkspaceBottomBar } from "./chrome/WorkspaceChrome"
import { createModalPresentation } from "../pages/accounts/presentation/modalPresentation"
import { LiveRelayPage, RelayPage } from "../pages/relay/RelayPage"
import { ReportWidth } from "../layouts/ReportWidth"
import { WorkspaceBody } from "./WorkspaceBody"
import { createAccountSelection } from "../pages/accounts/selection/controller"
import type { AccountClient } from "../accounts/types"
import type { WorkspaceNavigation, WorkspaceSection } from "./navigation/workspaceRoute"
import { createWorkspaceRoute } from "./navigation/workspaceRoute"
import { pageLayout } from "../layouts/pageLayout"
import { createDockMenu, DockMenuOverlay } from "./dock/DockMenu"
import { useStableAction } from "../hooks/useStableAction"

type PageProps = { initialPage?: number; initialAppearance?: Appearance; workspace?: boolean; accountClient?: AccountClient; preparation?: PreparationController; reducedMotion?: boolean }
// 展示层接收外部模型，使原生截图夹具无需执行真实设备操作。
export const RelayView = ({ model, initialPage = 0, initialAppearance, workspace = false, accountClient, preparation }: PageProps & { model?: RelayModel }): VirtualNode => {
 const [width, setWidth] = useState(0)
 const startup = useStartup()
 const { appearance, scheme, changeAppearance } = useAppearance(initialAppearance)
 const theme = themes[scheme]
 const { wide, inset } = pageLayout(width)
 const [modal] = useState(createModalPresentation)
 const [accountSelection] = useState(createAccountSelection)
 const [route] = useState(createWorkspaceRoute)
 const [dockMenu] = useState(()=>createDockMenu(accountSelection,modal))
 const navigate = useStableAction((next: WorkspaceSection): void => {
   if (modal.visible.read() || accountSelection.mode.read().busy || next === route.source.read()) return
   dockMenu.dismiss()
   if (next !== "accounts") accountSelection.leave()
   route.onSelect(next)
 })
 const selection: WorkspaceNavigation = { source: route.source, onSelect: navigate, openMenu:dockMenu.open, blocked:modal.visible }
 const navigation = workspace ? selection : undefined
 const relayClose = useRef<RelayModel["close"] | undefined>()
 const bindClose = useStableAction((close: RelayModel["close"]): (() => void) => {
   relayClose.current = close
   return () => { if (relayClose.current === close) relayClose.current = undefined }
 })
 const close = useStableAction(async (): Promise<void> => { if (model) await model.close(); else await relayClose.current?.() })
 const relayProps = { width, wide, initialPage, navigation }
 const relayContent = model ? <RelayPage {...relayProps} model={model} /> : <LiveRelayPage {...relayProps} bindClose={bindClose} preparation={preparation} />

 // 外层始终覆盖全屏；正文保留顶部与两侧避让，底部让滚动内容延伸到透明工具栏下方。
 const content = (safeArea?: { top: number; bottom: number; leading: number; trailing: number }): VirtualNode => <ThemeContext.Provider value={theme}>
 <ZStack frame={{ minWidth: 0, maxWidth: Infinity, maxHeight: Infinity, alignment: "top" }}
   ignoresSafeArea={workspace ? true : { regions: "container", edges: "bottom" }}
   {...(workspace ? {
     navigationBarVisibility: "hidden" as const,
     bottomBarVisibility: "automatic" as const,
     scrollEdgeEffectHidden: { edges: "bottom" as const, hidden: true },
     toolbarBackground: { style: "clear" as const, bars: ["bottomBar" as const] },
     toolbarBackgroundVisibility: { visibility: "hidden" as const, bars: ["navigationBar" as const, "bottomBar" as const] },
   } : {})}
   toolbar={workspace && !wide && width > 0 ? <Toolbar>
     <ToolbarSpacer placement="bottomBar" sizing="flexible" />
     <ToolbarItem placement="bottomBar" sharedBackgroundVisibility="hidden">
       <StartupReveal part="navigation"><WorkspaceBottomBar modal={modal} selection={accountSelection} navigation={selection} width={width - 48} /></StartupReveal>
     </ToolbarItem>
     <ToolbarSpacer placement="bottomBar" sizing="flexible" />
   </Toolbar> : undefined}
   presentationBackground="clear" preferredColorScheme={appearance === "system" ? undefined : scheme}
   environments={{ colorScheme: scheme }} foregroundStyle={theme.textPrimary}
   background={<PageBackground />} overlay={startup ? <ZStack ignoresSafeArea><DockMenuOverlay controller={dockMenu} selection={accountSelection}/><StartupLayer/></ZStack> : workspace?<DockMenuOverlay controller={dockMenu} selection={accountSelection}/>:undefined}>
 <VStack spacing={0} {...(safeArea ? { padding: { ...safeArea, bottom: 0 } } : {})} frame={{ minWidth: 0, maxWidth: Infinity, maxHeight: Infinity, alignment: "top" }} {...(workspace ? { clipped: false } : {})}
   background={<GeometryReader>{g => <ReportWidth width={g.size.width} onWidth={setWidth} />}</GeometryReader>}>
   {width > 0 ? <VStack spacing={0} frame={{ maxWidth: Infinity, maxHeight: Infinity }}>
       {/* 工作区共用全屏纸面，顶栏不另铺会挡住蒙层的独立背景。 */}
       <StartupReveal part="chrome"><WorkspaceHeader modal={modal} transparentBackground={workspace} width={width} inset={inset} wide={wide} appearance={appearance} scheme={scheme} changeAppearance={changeAppearance} close={close} /></StartupReveal>

     {/* 平板两栏各自滚动，手机保留单一整页滚动视口。 */}
     {workspace ? <WorkspaceBody accountSelection={accountSelection} width={width} navigation={selection} accountClient={accountClient} modal={modal} relay={relayContent} /> : relayContent}
     </VStack> : null}
 </VStack></ZStack></ThemeContext.Provider>
 return workspace ? <NavigationStack ignoresSafeArea><GeometryReader>{geometry => content(geometry.safeAreaInsets)}</GeometryReader></NavigationStack> : content()
}
const commitPreparation = (change: () => void): void => change()
// 宿主只订阅可见性；字节和阶段更新只进入准备页的读数组件。
const PreparationOverlay = ({ controller }: { controller: PreparationController }): VirtualNode | null => {
  const visible = useBusState(controller.visible, commitPreparation)
  return visible ? <PreparationScreen controller={controller} /> : null
}
export const AppRoot = (props: PageProps = {}): VirtualNode => {
  const [preparation] = useState(createPreparation)
  const [startup] = useState(() => createStartup({ reducedMotion: props.reducedMotion }))
  useEffect(() => {
    void startup.run(async (stop, report) => {
      const { prepareStartup } = await import("./preparation/startup")
      if (!stop()) await prepareStartup(stop, report)
    }).catch(() => {})
    return () => { startup.dispose(); preparation.dispose() }
  }, [startup, preparation])
  return <StartupContext.Provider value={startup}><ZStack frame={{ maxWidth: Infinity, maxHeight: Infinity }}>
    <RelayView {...props} preparation={preparation} workspace />
    <PreparationOverlay controller={preparation} />
  </ZStack></StartupContext.Provider>
}
