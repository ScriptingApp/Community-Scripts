import type { StoreAccount } from "./types"

const sameFields = <T extends object>(left: T, right: T): boolean => {
  const keys = Object.keys(left) as (keyof T)[]
  return keys.length === Object.keys(right).length && keys.every(key => Object.is(left[key], right[key]))
}

// HTTP 解码每次产生新对象；在数据入口复用未变快照，视图无需各自深比较。
export const reconcileAccount = (previous: StoreAccount | undefined, value: StoreAccount): StoreAccount => {
  if (!previous || previous === value) return value
  const apps = previous.apps.length === value.apps.length && previous.apps.every((app, i) => sameFields(app, value.apps[i])) ? previous.apps : value.apps
  const region = previous.region && value.region && sameFields(previous.region, value.region) ? previous.region : value.region
  const appCounts = previous.appCounts && value.appCounts && sameFields(previous.appCounts, value.appCounts) ? previous.appCounts : value.appCounts
  const next = { ...value, apps, region, ...(appCounts ? { appCounts } : {}) }
  return sameFields(previous, next) ? previous : next
}
