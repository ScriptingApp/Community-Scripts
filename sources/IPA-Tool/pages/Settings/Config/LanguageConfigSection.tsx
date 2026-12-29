import { Picker, Text, useState } from "scripting"
import type { ToastType } from "../../../components/Toast"
import { getLanguagePreference, setLanguagePreference, tr } from "../../../localization"
import { ConfigItem } from "./ConfigItem"
import { ConfigSection } from "./ConfigSection"

export function LanguageConfigSection({ showToast }: { showToast: (type: ToastType, message: string) => void }) {
  const [preference, setPreference] = useState(getLanguagePreference)
  const changeLanguage = (next: string) => {
    if (next !== "system" && next !== "zh-Hans" && next !== "zh-Hant" && next !== "en") return
    if (setLanguagePreference(next)) {
      setPreference(next)
    } else {
      showToast("error", tr("无法保存语言设置，请重试"))
    }
  }
  const title = tr("应用语言")
  return (
    <ConfigSection title={tr("语言")}>
      <ConfigItem title={title} showSeparator={false}>
        <Picker label={<Text>{title}</Text>} labelsHidden pickerStyle="menu" value={preference} onChanged={changeLanguage}>
          <Text tag="system">{tr("跟随系统")}</Text>
          <Text tag="zh-Hans">简体中文</Text>
          <Text tag="zh-Hant">繁體中文</Text>
          <Text tag="en">English</Text>
        </Picker>
      </ConfigItem>
    </ConfigSection>
  )
}
