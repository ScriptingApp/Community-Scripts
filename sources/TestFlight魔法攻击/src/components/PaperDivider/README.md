# PaperDivider

最简用法为`<PaperDivider/>`，只在需要折痕时提供`crease`。

静态纸张折痕／细线。没有主题或业务依赖，无hook、订阅或动画；两种方向均只占用1pt布局，折痕光影通过overlay溢出显示。

```tsx
import { VStack } from "scripting"
import { PaperDivider } from "./src/components/PaperDivider"
export function Dividers() {
  return <VStack spacing={24}>
    <PaperDivider color="#D8D2C8" />
    <PaperDivider crease={{ depth: 6, shadow: "#302D2928", highlight: "#FFFFFFDD",
      profile: [0.3, 0.5, 0.72] }} />
  </VStack>
}
```

| 参数 | 默认 | 含义 |
| --- | --- | --- |
| axis | horizontal | horizontal上暗下亮；vertical左暗右亮 |
| color | #808080 | 普通细线颜色；有crease时忽略 |
| crease | 无 | `{depth,shadow,highlight,profile,edge?}`；提供时显示折痕 |

depth是绘制厚度（pt），不增加布局占位；profile是肩部、阴影终点、反光位置三元组（0..1）。无edge为5站点柔暗轮廓；有edge为9站点硬折点轮廓，保留项目浅色模式的窄阴影与下沿反光。profile须递增，edge轮廓还需给shadowEnd±.04、reflection-.03/+.04预留有效位置。颜色支持Scripting Color，包括透明色。宿主不要裁切overlay，需要留白时自行padding。

装饰不接收输入、隐藏于辅助功能。主题选择及不同场景的对比度由宿主提供，组件不自行读取系统主题。复制整个目录即可使用，仅依赖Scripting。入口导出组件、PaperDividerProps、PaperCrease。旧PaperRule保留为项目主题适配层，crease/vertical调用不变。
