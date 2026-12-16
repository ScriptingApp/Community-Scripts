// 宽度来自实时内容视口，不使用 Device.screen 或缓存尺寸。
export const pageLayout = (width: number) => {
 const wide = width >= 760
 const inset = wide ? Math.min(44, Math.max(28, width * 0.035)) : 24
 const workInset = Math.min(56, Math.max(28, width * 0.044))
 const leftWidth = wide ? Math.min(360, Math.max(260, width * 0.32)) : width
 return { wide, inset, workInset, leftWidth, workWidth: width - leftWidth - workInset * 2 }
}
