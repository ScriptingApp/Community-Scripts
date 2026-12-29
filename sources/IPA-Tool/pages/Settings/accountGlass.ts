import { Script } from "scripting"
import { tr } from "../../localization"

type Appearance = "light" | "dark"

const readMaterial = (appearance: Appearance) => {
  if (typeof Script?.directory !== "string" ||
    typeof UIImage === "undefined" || typeof UIImage.fromData !== "function") return
  const path = `${Script.directory}/assets/account-glass/login-${appearance}.png`
  try {
    return UIImage.fromData(FileManager.readAsDataSync(path), 2) ?? undefined
  } catch (error) {
    console.warn(tr("账号材质读取失败"), appearance, error)
    return undefined
  }
}

const materials = {
  light: readMaterial("light"),
  dark: readMaterial("dark"),
}

export const getAccountGlass = (dark: boolean) => materials[dark ? "dark" : "light"]
