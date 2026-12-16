export type LoginChannel = "app" | "wechat" | "alipay"

export type CSGAccount = {
  accountNumber: string
  areaCode: string
  eleCustomerId: string
  meteringPointId: string
  meteringPointNumber: string
  address: string
  userName: string
}

export type StoredSettings = {
  loginChannel: LoginChannel
  paymentNumber: string
  selectedAccount: CSGAccount | null
  linkedAccounts: CSGAccount[]
  customerNumber: string | null
  lastSyncAt: string | null
}

export type MonthDayRecord = {
  date: string
  charge: number
  kwh: number
}

export type LadderInfo = {
  ladder: number | null
  remainingKwh: number | null
  tariff: number | null
}

export type WidgetData = {
  account: CSGAccount
  balance: number
  arrears: number
  monthTotalCharge: number | null
  monthTotalKwh: number | null
  ladder: LadderInfo
  latestDay: MonthDayRecord | null
  yesterdayKwh: number | null
  refreshedAt: string
}
