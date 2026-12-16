// Self-contained README example; compiled by project typecheck.
import { useState } from "scripting"
import { InputField } from "./index"
export function TokenField() {
  const [value, setValue] = useState("")
  return <InputField title="访问令牌" value={value} onChanged={setValue} secure
    labels={{ clear: "清空令牌", reveal: "显示令牌", conceal: "隐藏令牌" }}
    appearance={{ fill: "#F5F2E9", border: "#D1C9BA", accent: "#8D563D", secondary: "#80796D" }}
    inputOptions={{ keyboardType: "asciiCapable", font: { name: "Menlo-Regular", size: 13 } }} />
}

export function BasicFieldExample() {
 const [value, setValue] = useState("")
 return <InputField title="内容" value={value} onChanged={setValue}/>
}
