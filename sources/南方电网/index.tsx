import {
  Button,
  List,
  Navigation,
  NavigationStack,
  Picker,
  Script,
  Section,
  Text,
  TextField,
  Widget,
  useEffect,
  useState,
} from "scripting"
import { LOGIN_CHANNELS } from "./constants"
import { QRLoginPage } from "./components/qr_login_page"
import { clearAllSettings, patchSettings, readSettings, setAuthToken } from "./storage"
import { syncLinkedAccounts } from "./services/power"
import type { CSGAccount, LoginChannel } from "./types"
import { accountLabel, findAccountByPaymentNumber, formatTimestamp } from "./utils/format"

function MainView() {
  const dismiss = Navigation.useDismiss()
  const initialSettings = readSettings()

  const [loginChannel, setLoginChannel] = useState<LoginChannel>(initialSettings.loginChannel)
  const [paymentNumber, setPaymentNumber] = useState(initialSettings.paymentNumber)
  const [linkedAccounts, setLinkedAccounts] = useState<CSGAccount[]>(initialSettings.linkedAccounts)
  const [selectedAccountNumber, setSelectedAccountNumber] = useState(initialSettings.selectedAccount?.accountNumber ?? "")
  const [lastSyncAt, setLastSyncAt] = useState(initialSettings.lastSyncAt)
  const [status, setStatus] = useState(initialSettings.customerNumber ? "已保存登录态" : "尚未登录")

  useEffect(() => {
    const selectedAccount = linkedAccounts.find((item) => item.accountNumber === selectedAccountNumber) ?? null
    patchSettings({
      loginChannel,
      paymentNumber,
      linkedAccounts,
      selectedAccount,
      lastSyncAt,
    })
  }, [lastSyncAt, linkedAccounts, loginChannel, paymentNumber, selectedAccountNumber])

  useEffect(() => {
    const matched = findAccountByPaymentNumber(linkedAccounts, paymentNumber)
    if (matched) {
      setSelectedAccountNumber(matched.accountNumber)
    }
  }, [linkedAccounts, paymentNumber])

  async function handleQrLogin() {
    try {
      const token = await Navigation.present<string>(<QRLoginPage channel={loginChannel} />)
      if (!token) {
        return
      }

      setAuthToken(token)
      setStatus("登录成功，正在同步账户…")
      const accounts = await syncLinkedAccounts()
      const latest = readSettings()

      setLinkedAccounts(accounts)
      setSelectedAccountNumber(latest.selectedAccount?.accountNumber ?? "")
      setLastSyncAt(latest.lastSyncAt)
      setStatus(`已登录，共同步 ${accounts.length} 个缴费号`)
    } catch (error: any) {
      setStatus(String(error?.message ?? error))
    }
  }

  async function handleSyncAccounts() {
    try {
      setStatus("正在同步账户…")
      const accounts = await syncLinkedAccounts()
      const latest = readSettings()
      setLinkedAccounts(accounts)
      setSelectedAccountNumber(latest.selectedAccount?.accountNumber ?? "")
      setLastSyncAt(latest.lastSyncAt)
      setStatus(`同步完成，共 ${accounts.length} 个缴费号`)
    } catch (error: any) {
      setStatus(String(error?.message ?? error))
    }
  }

  function handleClear() {
    clearAllSettings()
    setLinkedAccounts([])
    setSelectedAccountNumber("")
    setPaymentNumber("")
    setLastSyncAt(null)
    setStatus("已清除登录态和配置")
  }

  return <NavigationStack>
    <List
      navigationTitle="南方电网"
      navigationBarTitleDisplayMode="inline"
      toolbar={{
        cancellationAction: <Button title="关闭" action={dismiss} />,
      }}
    >
      <Section
        header={<Text>状态</Text>}
        footer={<Text>首次使用建议先扫码登录，再选择或填写需要展示的缴费号。</Text>}
      >
        <Text>{status}</Text>
        <Text>上次同步：{formatTimestamp(lastSyncAt)}</Text>
      </Section>

      <Section
        header={<Text>登录</Text>}
        footer={<Text>这版默认使用扫码登录。进入二维码页后，请先保存到相册，再跳转微信或支付宝扫一扫并从相册识别。</Text>}
      >
        <Picker title="扫码渠道" value={loginChannel} onChanged={(value: string) => setLoginChannel(value as LoginChannel)}>
          {LOGIN_CHANNELS.map((item) => (
            <Text tag={item.value}>{item.label}</Text>
          ))}
        </Picker>

        <Button title="开始扫码登录" action={handleQrLogin} />
        <Button title="同步绑定账户" action={handleSyncAccounts} />
      </Section>

      <Section
        header={<Text>缴费号</Text>}
        footer={<Text>如果登录账户下有多个绑定户号，可以直接填写缴费号，或在下面列表中选择。</Text>}
      >
        <TextField
          title="缴费号"
          value={paymentNumber}
          onChanged={setPaymentNumber}
          keyboardType="numberPad"
        />

        {linkedAccounts.length > 0 ? (
          <Picker title="已绑定账户" value={selectedAccountNumber} onChanged={setSelectedAccountNumber}>
            <Text tag="">未选择</Text>
            {linkedAccounts.map((account) => (
              <Text tag={account.accountNumber}>{accountLabel(account)}</Text>
            ))}
          </Picker>
        ) : (
          <Text>暂无已同步账户</Text>
        )}
      </Section>

      <Section
        header={<Text>小组件</Text>}
        footer={<Text>配置完成后，可直接预览并添加到桌面。</Text>}
      >
        <Button title="预览小组件" action={() => Widget.preview()} />
        <Button title="清除登录与配置" action={handleClear} role="destructive" />
      </Section>
    </List>
  </NavigationStack>
}

async function run() {
  await Navigation.present(<MainView />)
  Script.exit()
}

run()
