import type { AccountSelection } from "../../pages/accounts/selection/controller"
import type { CardOrigin } from "../../pages/accounts/presentation/CardSource"
import { dockFocus } from "./dockFocus"

// 触摸与辅助功能共用原有编辑命令；跨按钮拖动不会改变按下时的目标。
export const canUseDockAction=(selection:AccountSelection,index:number):boolean=>
 !selection.busy.read()&&(index<2||selection.controls.read().ids.length>0)
export const runDockAction=(selection:AccountSelection,index:number,origin:CardOrigin|null):void=>{
 if(!selection.editing.read()||selection.confirmation.read()||!canUseDockAction(selection,index))return
 if(index===0){dockFocus(selection).write("done");selection.leave()}
 else if(index===1){dockFocus(selection).write("select");selection.invertSelection()}
 else if(index===2){dockFocus(selection).write("refresh");void selection.refresh()}
 else if(origin){dockFocus(selection).write("delete");selection.requestDelete(origin)}
}
