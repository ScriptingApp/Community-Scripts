import { Button, Navigation, useEffect, useState } from "scripting";
import { getAppLanguage, onLanguageChange, tr } from "../localization"

export default function CloseButton() {
  const [, setLanguage] = useState(getAppLanguage)
  useEffect(() => onLanguageChange(setLanguage), [])
  return (
    <Button title="" accessibilityLabel={tr("关闭")} systemImage="xmark" action={Navigation.useDismiss()} />
  );
}
