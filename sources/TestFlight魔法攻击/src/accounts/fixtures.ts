import type { AccountApp, StoreAccount } from "./types"

// 这些都是展示用假数据；每条账号返回完整清单，数量与数组长度一致。
const appCatalog = [
  ["testflight", "TestFlight", "3.7.0"], ["things3", "Things 3", "3.21.4"], ["procreate", "Procreate", "5.4.1"],
  ["pages", "Pages", "14.4"], ["numbers", "Numbers", "14.4"], ["keynote", "Keynote", "14.4"],
  ["garageband", "GarageBand", "2.3.17"], ["imovie", "iMovie", "3.0.4"], ["shortcuts", "快捷指令", "6.0"],
  ["music", "Apple Music", "4.9"], ["books", "图书", "4.7"], ["podcasts", "播客", "3.9"],
  ["bear", "Bear", "2.4"], ["drafts", "Drafts", "47.0"], ["obsidian", "Obsidian", "1.8.9"],
  ["notion", "Notion", "1.7"], ["todoist", "Todoist", "25.10"], ["fantastical", "Fantastical", "4.1"],
  ["overcast", "Overcast", "2026.1"], ["pocketcasts", "Pocket Casts", "7.8"], ["halide", "Halide", "2.19"],
  ["darkroom", "Darkroom", "6.9"], ["pixelmator", "Pixelmator", "3.0"], ["scripting", "Scripting", "3.3"],
] as const
export const sampleApps = (count = 24): AccountApp[] => appCatalog.slice(0, count).map(([id, name, version], index) => ({ id, name, version, expirationState: index % 4 ? "unexpired" : "expired" }))
export const sampleAppData = (count: number) => {
  const apps = sampleApps(count)
  return { apps, appCount: apps.length, appCounts: { unexpired: apps.filter(app => app.expirationState === "unexpired").length, expired: apps.filter(app => app.expirationState === "expired").length, unknown: 0 } }
}
export const sampleAccounts = (): StoreAccount[] => [
  { id: "demo-cn", appleId: "studio.cn@example.com", monogram: "D", region: { code: "CN", name: "中国大陆" }, state: "ready", ...sampleAppData(24), updatedAt: "2026-10-31T08:20:00Z" },
  { id: "demo-us", appleId: "studio.us@example.com", monogram: "E", region: { code: "US", name: "美国" }, state: "ready", ...sampleAppData(16), updatedAt: "2026-10-31T08:04:00Z" },
  { id: "demo-jp", appleId: "studio.jp@example.com", monogram: "R", region: { code: "JP", name: "日本" }, state: "expired", ...sampleAppData(8), updatedAt: "2026-10-30T08:00:00Z" },
]
