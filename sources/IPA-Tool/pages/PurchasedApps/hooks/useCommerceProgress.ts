import { useCallback } from "scripting"
import { createGlobalState } from "../../../modules/createGlobalStateUtils"

type Progress = { owner: symbol; completed: number; total: number }
type ProgressState = Progress | null
const progressStore = createGlobalState<ProgressState, (_state: ProgressState, next: ProgressState) => ProgressState>(
  (_state, next) => next, null,
)
let filling: Promise<void> | undefined

/** 只有底部进度条订阅；写入进度不通知列表。 */
export const useCommerceProgress = (owner: symbol) =>
  progressStore.useSelector(useCallback(state => state?.owner === owner ? state : null, [owner]))

export const showCommerceProgress = (owner: symbol, completed: number, total: number) => {
  const current = progressStore.getState()
  if (current?.owner === owner && current.completed === completed && current.total === total) return
  const animation = withAnimation(() => { progressStore.dispatchState({ owner, completed, total }) })
  filling = completed === total ? animation : undefined
}

export const hideCommerceProgress = (owner: symbol, immediately = false) => {
  const current = progressStore.getState()
  if (current?.owner !== owner) return
  const hide = () => {
    if (progressStore.getState() !== current) return
    filling = undefined
    void withAnimation(() => { progressStore.dispatchState(null) })
  }
  if (!immediately && filling) void filling.then(hide, hide)
  else hide()
}
