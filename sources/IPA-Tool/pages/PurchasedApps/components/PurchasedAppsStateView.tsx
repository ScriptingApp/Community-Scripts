import {
  Button,
  ContentUnavailableView,
  Image,
  ProgressView,
  VStack,
} from "scripting";
import { AnimText } from "../../../components/AnimText";
import EmptyState from "../../../components/EmptyState";
import type { PurchaseHistoryStatus } from "../model/types";
import { tr } from "../../../localization"
import { displayError } from "../../../localization/feedback"

type PurchasedAppsStateViewProps = {
  status: Exclude<PurchaseHistoryStatus, "ready">;
  error: string;
  onRetry: () => void;
};

/** 显示购买历史的等待、空数据和失败状态。 */
export default function PurchasedAppsStateView({
  status,
  error,
  onRetry,
}: PurchasedAppsStateViewProps) {
  if (status === "loading") {
    return (
      <ProgressView
        key="loading"
        transition={Transition.opacity()}
        progressViewStyle="circular"
        controlSize="large"
        accessibilityLabel={tr("正在加载已购项目")}
      />
    );
  }

  if (status === "unauthenticated") {
    return (
      <EmptyState
        key="unauthenticated"
        transition={Transition.opacity()}
        title={tr("登录后查看已购 App")}
        systemImage="person.crop.circle"
      />
    );
  }

  if (status === "empty") {
    return (
      <EmptyState
        key="empty"
        transition={Transition.opacity()}
        title={tr("暂无已购 App")}
        systemImage="shippingbox"
      />
    );
  }

  return (
    <ContentUnavailableView
      key="error"
      transition={Transition.opacity()}
      label={
        <VStack spacing={12}>
          <Image
            systemName="exclamationmark.triangle"
            font={48}
            foregroundStyle="systemOrange"
          />
          <AnimText font="title2" fontWeight="semibold">
            {tr("加载失败")}</AnimText>
        </VStack>
      }
      description={
        <AnimText font="body" foregroundStyle="secondaryLabel">
          {displayError(error, "无法加载购买记录，请重试")}
        </AnimText>
      }
      actions={[
        <Button
          key="retry"
          title={tr("重新加载")}
          systemImage="arrow.clockwise"
          buttonStyle="borderedProminent"
          action={onRetry}
        />,
      ]}
    />
  );
}
