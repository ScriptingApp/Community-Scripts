# 根布局入口

[AppRoot.tsx](AppRoot.tsx)是正式页面根入口；[WorkspaceBody.tsx](WorkspaceBody.tsx)组装两个常驻页面。`chrome/`是背景/顶栏，`navigation/`是路由与侧栏导航，`dock/`是项目底栏及菜单组装；通用Tab实现在`../components/LiquidDock`。

`startup/`负责镜像下载期间的 Web 启动动画、首页落点和分区交接，见[模块说明](startup/README.md)。`preparation/startup.ts`只准备本地镜像资源；`preparation/controller.ts`和`PreparationScreen.tsx`承接后续设备签名、上传、挂载的进度，不用本地文件存在代替设备初始化检查。

完整导航见[UI根组件树](../../../../docs/architecture/ui-tree.md)及[项目结构](../../项目结构.md)。布局与业务状态仍各自归属，根目录重组不意味着将局部状态提升到根宿主。
