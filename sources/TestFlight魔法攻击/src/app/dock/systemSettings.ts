// iPhone 使用设置首页；app-settings: 会进入本 App 的设置。
export const openSystemSettings=async():Promise<boolean>=>{
 const url=Device.isiOSAppOnMac?"x-apple.systempreferences:":"App-prefs:"
 try { return await Safari.openURL(url) }
 catch { return false }
}
