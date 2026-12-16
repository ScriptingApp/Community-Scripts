import type { EditableListEntry } from "../types"

export type MoveDiff<T extends EditableListEntry> = {
  item: T
  fromIndex: number
  toIndex: number
}

/** 在同一组列表项中识别一次移动。 */
export const resolveMoveDiff = <T extends EditableListEntry>(previousItems: T[], nextItems: T[]): MoveDiff<T> | undefined => {
  if (previousItems.length !== nextItems.length) return undefined
  let firstChangedIndex = -1
  let lastChangedIndex = -1

  for (let index = 0; index < previousItems.length; index += 1) {
    if (previousItems[index].id === nextItems[index].id) continue

    if (firstChangedIndex === -1) firstChangedIndex = index
    lastChangedIndex = index
  }

  if (firstChangedIndex === -1) return undefined

  const previousIds = new Set(previousItems.map(item => item.id))
  if (nextItems.some(item => !previousIds.delete(item.id))) return undefined

  if (previousItems[firstChangedIndex].id === nextItems[lastChangedIndex].id) {
    return {
      item: previousItems[firstChangedIndex],
      fromIndex: firstChangedIndex,
      toIndex: lastChangedIndex,
    }
  }

  if (previousItems[lastChangedIndex].id === nextItems[firstChangedIndex].id) {
    return {
      item: previousItems[lastChangedIndex],
      fromIndex: lastChangedIndex,
      toIndex: firstChangedIndex,
    }
  }

  return undefined
}
