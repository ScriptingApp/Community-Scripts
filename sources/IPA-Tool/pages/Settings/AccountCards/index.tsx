import { EnvironmentValuesReader, useMemo, useRef, useState, type Size } from "scripting"
import type { AccountSummary } from "../../../hooks/useAuth"
import { tr } from "../../../localization"
import { displayError, showActionSheet, showAlert } from "../../../localization/feedback"
import AccountCarousel from "./AccountCarousel"

type Props = {
  accounts: AccountSummary[]
  viewport: Size
  activeAccount: string
  onSwitch: (account: string) => Promise<unknown>
  onDelete: (account: string) => Promise<unknown>
  onLogin: (account: AccountSummary) => void
  onDeselect: () => void
}

export default function AccountCards({
  accounts, viewport, activeAccount, onSwitch, onDelete, onLogin, onDeselect,
}: Props) {
  const [action, setAction] = useState<{ pending: string } | null>(null)
  const operation = useRef(false)
  const identities = useMemo(() => accounts.map(({ account, username, storeFront, cardColor }) => ({
    account, username, storeFront, cardColor,
  })), [accounts])

  const perform = async (title: string, run: () => Promise<void>, pending = "") => {
    if (operation.current) return
    operation.current = true
    setAction({ pending })
    try {
      await run()
    } catch (error) {
      await showAlert({ title, message: displayError(error) })
    } finally {
      operation.current = false
      setAction(null)
    }
  }
  const select = (account: string) => {
    if (account === activeAccount) return perform(tr("取消选择账号失败"), async () => onDeselect())
    return perform(tr("切换账号失败"), async () => {
      await onSwitch(account)
    }, account)
  }
  const remove = (account: string) => perform(tr("删除账号失败"), async () => {
    const choice = await showActionSheet({
      title: tr("删除账号？"),
      message: tr("将移除 {0} 及其本地登录数据。", account),
      actions: [{ label: tr("删除"), destructive: true }],
    })
    if (choice === 0) await onDelete(account)
  })
  const login = (account: string) => {
    if (operation.current) return
    const saved = accounts.find(item => item.account === account)
    if (saved) onLogin(saved)
  }
  return (
    <EnvironmentValuesReader keys={["colorScheme"]}>
      {({ colorScheme }) => (
        <AccountCarousel accounts={identities} viewport={viewport} active={activeAccount}
          locked={action !== null} pending={action?.pending ?? ""} dark={colorScheme === "dark"}
          onSelect={select} onDelete={remove} onLogin={login} />
      )}
    </EnvironmentValuesReader>
  )
}
