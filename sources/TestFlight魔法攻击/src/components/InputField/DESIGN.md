# InputField 设计

value为宿主受控数据；focused/revealed仅由当前输入框消费。焦点协调只依赖activate/release结构接口，页面失焦及下轮提交仍属于业务流程。卸载释放焦点回调，不把密码或验证码放进bus。

提供title/value/onChanged、可选appearance、secure、inputOptions及最小高度。inputOptions嵌套Scripting输入修饰器，避免font/keyboardType等参数被框架同时套到整个自定义组件。clear/reveal/conceal本地化文案由labels传入。默认普通键盘/系统13pt/46pt高度，清空和眼睛各44pt命中；清空按钮隐藏时仍占位。

LoginField适配账号、密码、验证码字体/字距/键盘和项目主题。SecureField与TextField切换保值并恢复焦点；使用原有animateState(.28)而不向父表单传播显隐状态。没有新订阅或逐帧JS工作。

2026-11-06：基础受控文字不要求外观对象。appearance/labels按字段覆盖默认值，不引入主题或焦点协调器的强制依赖。
