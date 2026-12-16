export const accountCardColors = ["pearl", "ice", "violet", "mint", "sand", "rose"] as const

export type AccountCardColor = (typeof accountCardColors)[number]

export const isAccountCardColor = (value: unknown): value is AccountCardColor =>
  accountCardColors.some(color => color === value)

export const nextAccountCardColor = (accounts: readonly { cardColor?: AccountCardColor }[]): AccountCardColor => {
  const counts = new Map(accountCardColors.map(color => [color, 0]))
  for (const { cardColor } of accounts) {
    if (cardColor) counts.set(cardColor, (counts.get(cardColor) ?? 0) + 1)
  }
  return accountCardColors.reduce((least, color) => counts.get(color)! < counts.get(least)! ? color : least)
}
