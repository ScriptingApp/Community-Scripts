import {
  List,
  NavigationStack,
  Section,
  Script,
  Text,
  TextField,
  useState,
  Button,
  Navigation,
} from "scripting";

export function View() {
  const dismiss = Navigation.useDismiss();

  return (
    <NavigationStack>
      <List
        navigationTitle={Script.name}
        navigationBarTitleDisplayMode={"inline"}
        toolbar={{
          topBarTrailing: [<Button title={"完成"} action={dismiss} />],
        }}>
        <Section
          header={<Text>示例</Text>}
          footer={
            <Text
              attributedString={`**使用前提：**
· 需要先在 **智能助手** > **设置（页面右上角）** 配置 **Gemini**
· 需要在系统设置中启用 **设置** > **通用** > **键盘** > **键盘** > **添加新键盘** > **第三方键盘** > 选择 **Scripting**，并启用 **允许完全访问**

**使用方法：**
· 将键盘切换至 **Scripting**
· 选中输入框中的文本后，点击目标功能按钮`}
            />
          }>
          <TestView />
        </Section>
      </List>
    </NavigationStack>
  );
}

function TestView() {
  const [query, setQuery] = useState("你在做什么");

  return (
    <TextField
      title="请输入影视名称"
      autofocus={true}
      value={query}
      onChanged={setQuery}
    />
  );
}
