// 只在有效的用户操作入口调用，不订阅状态，也不参与视图刷新。
export const cardExpansionFeedback = (): void => HapticFeedback.softImpact()
export const accountSelectionFeedback = (): void => HapticFeedback.selection()
