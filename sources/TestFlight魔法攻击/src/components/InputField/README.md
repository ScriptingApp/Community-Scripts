# InputField

最简用法只需`<InputField title="内容" value={value} onChanged={setValue}/>`。密码、外观和焦点协调均按需提供。

受控文本输入框，带常驻清空位、可选密码显隐、局部焦点描边。无账号、验证码、主题或网络依赖。设计见 [DESIGN.md](DESIGN.md)。

```tsx
import { useState } from "scripting"
import { InputField } from "./src/components/InputField"
export function TokenField() {
  const [value, setValue] = useState("")
  return <InputField title="访问令牌" value={value} onChanged={setValue} secure
    labels={{ clear: "清空令牌", reveal: "显示令牌", conceal: "隐藏令牌" }}
    appearance={{ fill: "#F5F2E9", border: "#D1C9BA", accent: "#8D563D", secondary: "#80796D" }}
    inputOptions={{ keyboardType: "asciiCapable", font: { name: "Menlo-Regular", size: 13 } }} />
}
```

| 参数 | 默认 | 含义 |
| --- | --- | --- |
| title | 必填 | 原生输入提示 |
| value/onChanged | 必填 | 受控字符串；回调通知宿主保存草稿 |
| appearance | 系统语义默认外观 | 可只覆盖fill/border/accent/secondary中需要的颜色 |
| secure | false | 提供眼睛按钮，默认SecureField，显隐保值 |
| disabled | false | 禁止编辑、清空和切换显隐 |
| minimumHeight | 46 | 外壳最小高度；两侧动作各44pt命中 |
| labels | Clear/Show/Hide | 可只覆盖clear/reveal/conceal中的一个文案 |
| inputOptions | 见下 | 原生输入修饰器，嵌套以免套到自定义组件外壳 |
| focus | 无 | 可选协调器，只需activate(blur)/release(blur) |

inputOptions支持Scripting的font、kerning、keyboardType、textInputAutocapitalization、autocorrectionDisabled。默认系统13pt字体、普通键盘、never大写、禁用纠错；可按场景覆盖。圆角10pt，焦点描边用accent，常态用border。内容空时清空按钮不可见且不命中，但仍保留44pt空间避免文本横跳；密码眼睛只在secure模式存在。

focused/revealed是本组件私有state。调用者仅接收文字更新，不接收逐次焦点/眼睛动画。对外可选focus协调器登记稳定的blur动作；卸载释放。页面需要关闭键盘时，协调器主动调用当前blur并执行Keyboard.hide；如要先失焦、下一事件循环再提交/关闭，仍在业务层实现。清空不替宿主取消请求或重置其他字段；限流后的密码和验证码保留规则也属于宿主。

依赖Scripting、`src/hooks/animateState.ts`与`src/hooks/useStableAction.ts`。复制这些模块即可接入，默认焦点/显隐沿用0.28s smooth动画。旧LoginField映射项目主题、邮箱/数字键盘与验证码字体，无需更改调用点。

默认填色secondarySystemBackground、边线separator、强调systemBlue、次级文字secondaryLabel，不创建主题订阅；现有业务传完整外观时保持原样。
