import { Button, HStack, Image, Spacer, Text, VStack, useEffect, useMemo } from "scripting"
import type { Rect, VirtualNode } from "scripting"
import { createStateSource } from "../../shared/EventBus"
import { useBusState } from "../../hooks/useBusState"
import { useStableAction } from "../../hooks/useStableAction"
import type { CardOrigin } from "../../pages/accounts/presentation/CardSource"
import type { ModalPresentation } from "../../pages/accounts/presentation/modalPresentation"
import type { AccountSelection } from "../../pages/accounts/selection/controller"
import type { WorkspaceSection } from "../navigation/workspaceRoute"
import { LiquidDockMenu } from "../../components/LiquidDock"
import { workspaceDockAppearance } from "./workspaceDockAdapter"
import { useTheme } from "../../theme"
import { cardExpansionFeedback } from "../../feedback"
import { openSystemSettings } from "./systemSettings"

type Menu = { id:number; section:WorkspaceSection; origin:CardOrigin; anchor:Rect }
// 菜单只通知本浮层；借用已有轻量菜单互斥入口，不把状态提升到页面 hook。
export const createDockMenu=(selection:AccountSelection,modal:ModalPresentation)=>{
 const source=createStateSource<Menu|null>(null)
 let alive=true,serial=0
 let releasePress:(()=>void)|undefined
 const release=():void=>{const action=releasePress;releasePress=undefined;action?.()}
 const dismiss=():void=>{source.write(null);release();if(modal.menu.read()===registration)modal.menu.write(null)}
 const registration={dismiss}
 const open=(section:WorkspaceSection,origin:CardOrigin,anchor=origin.frame,onPresented?:()=>void):boolean=>{
   if(!alive||modal.visible.read()||selection.busy.read()||selection.editing.read()||selection.confirmation.read()||source.read()?.section===section)return false
   modal.menu.read()?.dismiss()
   releasePress=onPresented
   source.write({id:++serial,section,origin,anchor});modal.menu.write(registration)
   cardExpansionFeedback()
   return true
 }
 const presented=(menu:Menu):void=>{if(source.read()===menu)release()}
 const execute=(kind:"settings"|"refresh"|"delete"):void=>{
   const menu=source.read();if(!menu)return
   if(kind!=="settings"&&!selection.canRunAll.read())return
   dismiss()
   if(kind==="settings")void openSystemSettings().then(ok=>{if(alive&&!ok)selection.notify("无法打开系统设置")})
   else if(kind==="refresh")void selection.refreshAll()
   else selection.requestDeleteAll(menu.origin)
 }
 const start=():()=>void=>{
   const stops=[modal.visible.subscribe(()=>{if(modal.visible.read())dismiss()}),selection.mode.subscribe(()=>{if(selection.editing.read()||selection.busy.read())dismiss()})]
   return()=>stops.forEach(stop=>stop())
 }
 return {source,open,presented,dismiss,execute,start,dispose:():void=>{alive=false;dismiss()}}
}
export type DockMenuController=ReturnType<typeof createDockMenu>
const direct=(change:()=>void):void=>change()
export const DockMenuOverlay=({controller,selection}:{controller:DockMenuController;selection:AccountSelection}):VirtualNode=>{
 const menu=useBusState(controller.source,direct),theme=useTheme()
 const appearance=useMemo(()=>workspaceDockAppearance(theme),[theme])
 const presentation=useMemo(()=>menu?{id:menu.id,anchor:menu.anchor,width:220,height:menu.section==="accounts"?104:52,
   onPresented:()=>controller.presented(menu),content:menu.section==="accounts"?<AccountMenuRows controller={controller} selection={selection}/>:<MenuRow title="系统设置" icon="gearshape" action={()=>controller.execute("settings")}/>} :null,[menu,controller,selection])
 useEffect(()=>{const stop=controller.start();return()=>{stop();controller.dispose()}},[controller])
 return <LiquidDockMenu presentation={presentation} appearance={appearance} onDismiss={controller.dismiss}/>
}
const AccountMenuRows=({controller,selection}:{controller:DockMenuController;selection:AccountSelection}):VirtualNode=>{
 const enabled=useBusState(selection.canRunAll,direct)
 return <VStack spacing={0}>
   <MenuRow title="刷新全部" icon="arrow.trianglehead.2.clockwise.rotate.90" disabled={!enabled} action={()=>controller.execute("refresh")}/>
   <MenuRow title="删除全部" icon="trash" disabled={!enabled} danger action={()=>controller.execute("delete")}/>
 </VStack>
}
const MenuRow=({title,icon,action,disabled=false,danger=false}:{title:string;icon:string;action:()=>void;disabled?:boolean;danger?:boolean}):VirtualNode=>{
 const theme=useTheme(),activate=useStableAction(action)
 return <Button action={activate} buttonStyle="plain" disabled={disabled} accessibilityLabel={title}>
   <HStack spacing={12} padding={{horizontal:18}} frame={{width:220,height:52}} contentShape="rect" opacity={disabled?.35:1} foregroundStyle={danger?theme.statusDanger:theme.textPrimary}>
     <Image systemName={icon} font={18} frame={{width:24}}/><Text font={{name:"PingFangSC-Regular",size:14}}>{title}</Text><Spacer/>
   </HStack>
 </Button>
}
