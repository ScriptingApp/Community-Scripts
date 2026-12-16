# 账号操作按钮

账号页的登录、验证码、详情和确认内容共用这组无状态控件。它们依赖账号页主题，不依赖卡片数据、账号模型或同步进度。

```tsx
<AccountButton title="刷新数据" symbol="arrow.clockwise"
  disabled={!!operation} action={refresh} />
<CloseAccountButton action={close} />
```

`AccountButton` 必填 `title`、`action`；可选 `symbol`、`disabled`、`variant`。`variant` 为 `secondary`（默认）、`primary`、`danger`、`neutral`。保留原有 46pt 最小高度、12pt 圆角及主题配色。

`CloseAccountButton` 只接收 `action`，保留 44pt 命中区、36pt 圆形底板和系统取消快捷键。

控件不创建操作锁、延时任务或动画事务；流程校验和焦点交接由调用方负责。`AccountElements` 只保留卡片身份和状态显示，不再导出这些按钮，避免旧路径转发层。

`animatedTitle` 默认 true，仅控制按钮内文字的透明度过渡。登录错误/进度已由外层高度事务协调时，传false以避免文字再独立淡入淡出；不要给按钮的位置、frame或父布局再加一套移动动画。按钮无请求状态，disabled只是交互表达，调用方仍负责拒绝重复网络操作。
