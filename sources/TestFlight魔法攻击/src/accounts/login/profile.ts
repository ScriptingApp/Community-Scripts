// 与已实测的 Node /native 配套配置一致；登录与 TF 使用各自对应的 UA。
export const storeEndpoint = "https://auth.itunes.apple.com/auth/v1/native"
export const storeHeaders = {
  "User-Agent": "MacAppStore/3.0 com.apple.TestFlight/4.4.0 (Macintosh; OS X 27.2; 26B123) AppleWebKit/2625.2.8.11.9 AMS/1 (dt:1)",
  "X-Apple-Client-Application": "com.apple.TestFlight", "X-Apple-Product-Type": "Mac16,12",
  "Accept-Language": "zh-Hans-SG", "X-Apple-Tz": "28800",
  Accept: "*/*", "Content-Type": "application/x-apple-plist",
}
// 登录匹配的公开协议配置；中转自行初始化或复用设备标识，不与登录 GUID 混用。
export const testFlightDevice = {
  deviceModel: "Mac16,12",
  headers: {
    "User-Agent": "MacAppStore/3.0 OasisBuild/692.1 Oasis/4.4.0 (Macintosh; OS X 27.2; 26B123) AppleWebKit/2625.2.8.11.9 AMS/1 (dt:1) TSE/0",
    "Accept-Language": "en-US", "X-Apple-Device-Model": "Mac16,12",
  },
}
