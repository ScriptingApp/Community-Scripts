import { List, Text, Section, ColorPicker, useState, Picker, Navigation, Button, AreaChart, useMemo } from 'scripting'
import type { Color } from 'scripting'
import { OpenDestination, Settings, settingsKey } from "../utils/const"


export default function SettingsPage() {
  const dismiss = Navigation.useDismiss()
  const originSettings = useMemo(() => Storage.get<Settings>(settingsKey), [])
  const [settings, setSettings] = useState<Settings>(() => originSettings ?? {
    textColor: '#333',
    openDestination: "h5"
  })

  const onColorChange = (color: Color) => {
    setSettings(prev => ({
      ...prev,
      textColor: color
    }))
  }
  const onDestinationChanged = (des: OpenDestination) => {
    setSettings(prev => ({
      ...prev,
      openDestination: des
    }))
  }
  const isReady = useMemo(() =>
    originSettings?.openDestination != settings.openDestination || originSettings?.textColor != settings.textColor, [originSettings, settings])

  const save = () => {
    Storage.set(settingsKey, settings)
    dismiss()
  }

  return (
    <List
      navigationTitle='设置'
      navigationBarTitleDisplayMode='inline'
      toolbar={{
        confirmationAction: <Button
          title="保存"
          action={save}
          disabled={!isReady}
        />
      }}
    >
      <Section
        header={<Text>设置</Text>}
      >
        <Picker title='客户端'
          pickerStyle='navigationLink'
          value={settings.openDestination}
          onChanged={onDestinationChanged as any}>
          <Text tag='h5'>H5</Text>
          <Text tag='weiboIntlApp'>微博国际版</Text>
        </Picker>
        {/* <ColorPicker
          title='字体颜色'
          value={settings.textColor}
          onChanged={onColorChange}
        ></ColorPicker> */}
      </Section>
    </List>
  )
}
