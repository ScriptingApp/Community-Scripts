// PostScript 字体名称对应已选定的 Web 设计稿，不使用平台默认字体。
export const typography = {
  wordmark: { name: "Baskerville-Italic", size: 79 },
  wordmarkCompact: { name: "Baskerville-Italic", size: 59 },
  headline: { name: "PingFangSC-Regular", size: 19 },
  intro: { name: "PingFangSC-Regular", size: 22 },
  // 空状态的书页标题使用宋体，与艺术字和纸页插画呼应。
  emptyHeadline: { name: "STSongti-SC-Regular", size: 24 },
  emptyHeadlineCompact: { name: "STSongti-SC-Regular", size: 23 },
  collectionLabel: { name: "STSongti-SC-Regular", size: 14 },
  collectionCount: { name: "Baskerville-Italic", size: 18 },
  label: { name: "PingFangSC-Regular", size: 12 },
  body: { name: "PingFangSC-Regular", size: 11 },
  caption: { name: "PingFangSC-Regular", size: 10 },
  utility: { name: "PingFangSC-Regular", size: 11 },
  micro: { name: "Menlo-Regular", size: 8 },
} as const
