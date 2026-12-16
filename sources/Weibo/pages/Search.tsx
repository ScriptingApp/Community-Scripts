import { Button, HStack, Navigation, Spacer, Text, useEffect, useMemo, WebView } from 'scripting'

export default function Search({ url }: { url: string }) {
  const dismiss = Navigation.useDismiss()
  const controller = useMemo(() => new WebViewController(), [])

  useEffect(() => {
    (async () => {
      await controller.loadURL(url)
      // 执行 JS 增加 style 样式，修改样式
      controller.evaluateJavaScript(`
        const style = document.createElement('style');
        style.innerHTML = \`
          /** 隐藏相关搜索
          .card.card11 { display: none !important; }
          /** 隐藏底部评论输入 */
          .m-tab-bar.m-bar-panel.m-container-max { display: none !important; }
        \`;
        document.head.appendChild(style);
      `)
    })()
  }, [])

  return (
    <WebView
      navigationBarTitleDisplayMode='inline'
      controller={controller}
     // navigationBarBackButtonHidden
      ignoresSafeArea={{
        regions: "container",
        edges: "bottom"
      }}
      
    />
  )
}


// safeAreaInset={{
//         top: {
//           alignment: "center",
//           content:
//             <Text
//               font="headline"
//               multilineTextAlignment="center"
//               frame={{
//                 maxWidth: "infinity"
//               }}
//               background="barMaterial"
//               overlay={{
//                 alignment: "trailing",
//                 content: <Button
//                   title="Back"
//                   systemImage="house.fill"
//                   action={dismiss}
//                   labelStyle="iconOnly"
//                   padding={{
//                     trailing: true
//                   }}
//                 />
//               }}
//             >Weibo</Text>


//         }
//       }}