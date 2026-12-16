import { ProgressView } from "scripting";
import { AsyncComponentProps, AsyncStatus } from "../types";
import { AnimText } from "../../../components/AnimText"
import { tr } from "../../../localization"

/**
 * 创建异步组件渲染函数
 * @param status 任务状态
 * @param error 错误信息
 * @returns 组件渲染函数
 */
export const createComponent = <State,>(status: AsyncStatus, state: State) => {
  return (props: AsyncComponentProps) => {
    // 根据状态渲染不同的组件
    switch (status) {
      case "pending":
        return (
          <ProgressView
            accessibilityLabel={typeof props.loading === "string" ? props.loading : tr("正在加载")}
            progressViewStyle="circular"
          />
        );

      case "fulfilled":
        // 成功状态
        return props.children || <AnimText>{tr("已完成")}</AnimText>;

      case "rejected":
        // 错误状态
        return props.error ? (
          props.error(state?.toString())
        ) : (
          <AnimText foregroundStyle="red">{state?.toString() || tr("未知错误")}</AnimText>
        );
    }
  };
};
