import {
  HStack,
  VStack,
  Spacer,
  Text,
  Button,
  Image,
  Script,
  Divider,
} from "scripting";
import { SelectedButton_2 } from "./func/2/common";
import { SelectedButton_3 } from "./func/3/common";

export function View() {
  return (
    <VStack padding>
      <ToolbarView />
      <Divider />
      <ButtonView />
      <Divider />
      <DescriptionView />
      <Spacer />
    </VStack>
  );
}

function ToolbarView() {
  return (
    <HStack>
      <HStack>
        <Button
          contentShape={"circle"}
          buttonBorderShape={"circle"}
          buttonStyle={"bordered"}
          foregroundStyle={{
            light: "darkGray",
            dark: "lightGray",
          }}
          action={async () => {
            await CustomKeyboard.dismissToHome();
          }}>
          <Image systemName="chevron.left" padding={2} />
        </Button>

        <Text font={"title2"} fontWeight={"semibold"}>
          {Script.name}
        </Text>
      </HStack>

      <Spacer />

      <Button
        buttonBorderShape={"circle"}
        buttonStyle={"bordered"}
        action={() => {
          CustomKeyboard.dismiss();
        }}>
        <Image
          font={"caption"}
          fontWeight={"bold"}
          systemName="xmark"
          padding={4}
          foregroundStyle={{
            light: "darkGray",
            dark: "lightGray",
          }}
        />
      </Button>
    </HStack>
  );
}

function ButtonView() {
  return (
    <>
      {/* 第一行 */}
      <HStack buttonStyle={"bordered"} buttonBorderShape={"roundedRectangle"}>
        <SelectedButton_2
          des="根据语境自动回复选中的文本"
          icon="bubble.left.and.bubble.right"
          title="回复"
          prompt="请根据以下对话或语境内容进行自然、连贯的回复，并保持与输入相同的语言输出（输入中文则输出中文，输入英文则输出英文）。回复需符合语境和上下文逻辑。语境："
        />
        <SelectedButton_2
          des="翻译所选文本（中文→英文，其它语言→中文）"
          icon="translate"
          title="翻译"
          prompt="请将以下文本进行翻译：若输入为中文，则翻译为英文；若输入为其他语言（如英文），则翻译为中文。要求翻译准确、自然、流畅。文本："
        />
      </HStack>

      {/* 第二行 */}
      <HStack buttonStyle={"bordered"} buttonBorderShape={"roundedRectangle"}>
        <SelectedButton_3
          des="将选中的文本改写得更友好"
          icon="face.smiling.inverse"
          title="友好"
          prompt="请将以下文本改写为轻松、友好、亲切的表达方式，注意必须用与输入相同的语言回答（输入中文则输出中文，输入英文则输出英文）。要求让语气更温和、更易于交流。文本："
        />
        <SelectedButton_3
          des="将选中的文本改写得更正式"
          icon="briefcase"
          title="正式"
          prompt="请将以下文本改写为适合正式场合的表达方式（如学术、商务、官方文件风格），注意必须用与输入相同的语言回答（输入中文则输出中文，输入英文则输出英文）。要求表达专业、规范、得体。文本："
        />
        <SelectedButton_3
          des="将选中的文本改写得更简洁"
          icon="arrow.down.forward.and.arrow.up.backward.circle"
          title="简洁"
          prompt="请精简以下文本，注意必须用与输入相同的语言回答（输入是中文就输出中文，输入是英文就输出英文）。文本："
        />
      </HStack>
    </>
  );
}

function DescriptionView() {
  return (
    <>
      <Text
        // padding={{ top: true }}
        font={"caption"}
        foregroundStyle={{
          light: "darkGray",
          dark: "tertiaryLabel",
        }}
        attributedString={"使用方法：选中输入框中的文本后，点击目标功能按钮"}
      />
      {/* <Text
        // padding={{ top: true }}
        font={"caption"}
        foregroundStyle={{
          light: "darkGray",
          dark: "tertiaryLabel",
        }}
        attributedString={"遇到问题可查看[使用方法](https://example.com)"}
      /> */}
    </>
  );
}
