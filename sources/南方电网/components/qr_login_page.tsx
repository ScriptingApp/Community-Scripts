import { Button, Image, Link, List, Navigation, NavigationStack, ProgressView, Section, Text, VStack, fetch, useEffect, useState } from "scripting"
import { QR_POLL_INTERVAL_MS } from "../constants"
import { createLoginQrCode, queryQrLoginStatus } from "../api/auth"
import type { LoginChannel } from "../types"

export function QRLoginPage({ channel }: { channel: LoginChannel }) {
  const dismiss = Navigation.useDismiss()
  const [qrImageUrl, setQrImageUrl] = useState("")
  const [statusText, setStatusText] = useState("正在生成二维码…")
  const [isLoading, setIsLoading] = useState(true)
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle")

  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined

    async function bootstrap() {
      try {
        const result = await createLoginQrCode(channel)
        if (cancelled) {
          return
        }

        setQrImageUrl(result.qrImageUrl)
        setStatusText("请在 5 分钟内扫码确认登录")
        setIsLoading(false)

        const poll = async () => {
          try {
            const status = await queryQrLoginStatus(result.loginId)
            if (cancelled) {
              return
            }

            if (status.ok && status.token) {
              dismiss(status.token)
              return
            }
          } catch (error: any) {
            if (!cancelled) {
              setStatusText(String(error?.message ?? error))
            }
          }

          if (!cancelled) {
            timer = setTimeout(poll, QR_POLL_INTERVAL_MS)
          }
        }

        timer = setTimeout(poll, QR_POLL_INTERVAL_MS)
      } catch (error: any) {
        if (!cancelled) {
          setStatusText(String(error?.message ?? error))
          setIsLoading(false)
        }
      }
    }

    bootstrap()

    return () => {
      cancelled = true
      if (timer) {
        clearTimeout(timer)
      }
    }
  }, [channel, dismiss])

  async function saveQrToPhotos() {
    if (!qrImageUrl) {
      return
    }

    try {
      setSaveState("saving")
      setStatusText("正在保存二维码到相册…")
      const response = await fetch(qrImageUrl, {
        timeout: 20,
      })
      if (!response.ok) {
        throw new Error(`二维码下载失败（HTTP ${response.status}）`)
      }

      const buffer = await response.arrayBuffer()
      const imageData = Data.fromArrayBuffer(buffer)
      if (!imageData) {
        throw new Error("二维码图片转换失败")
      }

      const ok = await Photos.savePhoto(imageData, {
        fileName: `csg-login-${Date.now()}.png`,
      })
      if (!ok) {
        throw new Error("保存到相册失败")
      }

      setSaveState("saved")
      setStatusText("二维码已保存。请跳转到目标 App 的扫一扫，并从相册选择这张二维码。")
    } catch (error: any) {
      setSaveState("idle")
      setStatusText(String(error?.message ?? error))
    }
  }

  async function openScannerApp() {
    const url = getScannerURL(channel)
    if (!url) {
      setStatusText("未找到南网在线稳定的公开 deep link。请手动打开南网在线，进入扫一扫并从相册识别刚保存的二维码。")
      return
    }

    const ok = await Safari.openURL(url)
    if (!ok) {
      setStatusText("唤起失败。请确认目标 App 已安装，或手动打开其扫一扫页面。")
    }
  }

  return <NavigationStack>
    <List
      navigationTitle="扫码登录"
      navigationBarTitleDisplayMode="inline"
      toolbar={{
        cancellationAction: <Button title="关闭" action={() => dismiss()} />,
      }}
    >
      <Section>
        <VStack spacing={12} padding={{ vertical: 12 }}>
          {isLoading ? (
            <ProgressView progressViewStyle="circular" />
          ) : qrImageUrl ? (
            <Image
              imageUrl={qrImageUrl}
              frame={{ width: 220, height: 220 }}
              clipShape={{ type: "rect", cornerRadius: 20 }}
            />
          ) : (
            <Image systemName="qrcode" font={80} foregroundStyle="secondaryLabel" />
          )}
          <Text>{statusText}</Text>
          {qrImageUrl ? (
            <Link url={qrImageUrl}>
              <Text foregroundStyle="systemBlue">打开二维码原图</Text>
            </Link>
          ) : null}
        </VStack>
      </Section>

      <Section
        header={<Text>使用步骤</Text>}
        footer={<Text>微信和支付宝 deep link 来自公开社区资料，可能会随客户端版本变化；南网在线暂未内置跳转。</Text>}
      >
        <Text>1. 先保存二维码到相册。</Text>
        <Text>2. 打开目标 App 的扫一扫。</Text>
        <Text>3. 在扫一扫页面从相册选择刚保存的二维码。</Text>
        <Text>4. 确认登录后，脚本会自动轮询并完成登录。</Text>
      </Section>

      <Section
        header={<Text>操作</Text>}
        footer={<Text>{channel === "app" ? "南网在线请手动切到扫一扫并从相册识别。" : "如果一键跳转失败，可以手动打开对应 App 的扫一扫。"}</Text>}
      >
        <Button
          title={saveState === "saving" ? "正在保存…" : saveState === "saved" ? "重新保存二维码" : "保存二维码到相册"}
          action={saveQrToPhotos}
        />
        <Button
          title={scannerButtonTitle(channel)}
          action={openScannerApp}
        />
      </Section>
    </List>
  </NavigationStack>
}

function scannerButtonTitle(channel: LoginChannel) {
  switch (channel) {
    case "wechat":
      return "打开微信扫一扫"
    case "alipay":
      return "打开支付宝扫一扫"
    default:
      return "查看南网在线操作说明"
  }
}

function getScannerURL(channel: LoginChannel) {
  switch (channel) {
    case "wechat":
      return "weixin://scanqrcode"
    case "alipay":
      return "alipayqr://platformapi/startapp?saId=10000007"
    default:
      return null
  }
}
