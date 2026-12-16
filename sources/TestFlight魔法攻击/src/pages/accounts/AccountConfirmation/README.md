# 账号确认内容

`AccountConfirmation` 是账号页内部复用组件，供单账号删除、批量删除、重置登录使用。它统一标题、身份、说明、补充说明、错误、取消与危险操作按钮，以及内容高度报告；不处理请求、选中、蒙层、动画和回缩目标。

```tsx
<AccountConfirmation title="重置登录？"
  message="清空登录数据，下次登录重新创建设备身份。"
  note="RSD 配对和中转配置保留。" error={state.error}
  width={target.width} onHeight={report}
  cancel={{ title: "取消", disabled: state.busy, action: controller.dismiss }}
  confirm={{ title: state.busy ? "正在重置" : "重置登录", disabled: state.busy,
    action: () => { void controller.confirm() } }} />
```

必填：`title`、`message`、`cancel`、`confirm`。动作对象包含 `title`、`action`，可选 `disabled`、`symbol`；确认按钮固定使用现有危险样式。

可选内容：`identity`、`note`、`error`。`animateError` 默认 false，控制错误文字的原生透明度过渡。默认 `inset=24`、`gap=18`；单账号删除保持原来的 25/20。不要使用 `padding` 作为业务属性名：Scripting 会把它作为自定义组件的外层修饰符，再次叠加内边距。

尺寸：`width` 不传则填满可用宽度；`onHeight` 接收内容高度，经过 `ReportHeight` 的半点归整和有限正数过滤。调用方继续使用 `useMeasuredCardHeight` 合并同轮测量、拒绝卸载后的回调，再计算目标尺寸。滚动和可见性由外层拥有；不能把测量回调当成动画完成回调。

状态：组件没有 bus、请求或本地 state。批量进度只更新批量确认浮层；重置进度只更新重置浮层；共享展示不意味着共享控制器。按钮禁用由调用方传入，控制器仍需拒绝重复请求和忙碌时取消。

`AccountDeleteConfirmation` 保留单账号删除的业务文案和动作适配；它不再实现另一份确认布局。

最简使用可省略width、onHeight、inset和gap；确认内容直接随父布局排版。只有需要动态形变尺寸时才登记onHeight，不需要另建测量source。错误、忙碌与重试状态应仅在该确认内容的宿主消费，业务根和账号列表不订阅它们。
