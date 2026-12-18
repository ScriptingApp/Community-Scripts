import { EmptyView, HStack, Image, ProgressView, Text, VStack, useEffect, useState } from "scripting";
import { makeAppIconAccentColor } from "../../../../components/AppIconStyle";
import { useCachedAppIconColors } from "../../../../hooks/useCachedAppIcon";
import { formatSize } from "../../../../utils";
import type { RSDInstallState } from "../../hooks/useRSDInstall";
import { tr } from "../../../../localization";
import { displayInstallError } from "../../../../localization/feedback";

const successTint = { light: "#1F7A35", dark: "systemGreen" } as const;

export default function InstallSheetProgress({ appName, state, accentIconUrl }: {
  appName: string;
  state: RSDInstallState;
  accentIconUrl?: string;
}) {
  const colors = useCachedAppIconColors(accentIconUrl);
  const tint = colors.length ? makeAppIconAccentColor(colors) : "systemBlue";
  const { upload, install, result } = state;
  const complete = result?.status === "complete";
  const [completion, setCompletion] = useState<"progress" | "label" | "centered">("progress");
  useEffect(() => {
    if (!complete) return;
    let mounted = true;
    const center = () => {
      if (mounted) setCompletion("centered");
    };
    void withAnimation(Animation.easeOut(0.22), () => {
      if (mounted) setCompletion("label");
    }).then(center, center);
    return () => { mounted = false; };
  }, [complete]);

  if (result?.status === "failed")
    return <Text font="subheadline" foregroundStyle="systemRed">{displayInstallError(result.message)}</Text>;

  const transfer = upload && upload.total > 0 ? upload : undefined;
  const title = install ? tr("正在安装") : upload ? tr("正在上传 IPA") : tr("正在准备连接");
  const percent = install ? install.percent
    : transfer ? Math.min(100, transfer.transferred / transfer.total * 100) : undefined;
  const installStatus = install?.status === "VerifyingApplication" ? tr("正在验证") : undefined;
  const detail = install
    ? percent === undefined ? installStatus ?? tr("等待设备更新") : `${Math.round(percent)}%`
    : transfer ? `${formatSize(transfer.transferred)} / ${formatSize(transfer.total)}` : undefined;
  const uploadSpeed = !install && !complete && transfer?.bytesPerSecond && transfer.transferred < transfer.total
    ? `${formatSize(transfer.bytesPerSecond)}/s` : undefined;
  const centered = completion === "centered";
  const showingSuccess = completion !== "progress";

  return (
    <VStack spacing={6}>
      <HStack
        spacing={8}
        frame={{ minHeight: 22, maxWidth: "infinity" }}
        animation={{ animation: Animation.smooth({ duration: 0.54 }), value: centered }}
      >
        <HStack
          frame={{ maxWidth: "infinity", alignment: centered ? "center" : "leading" }}
        >
          <HStack
            spacing={6}
            padding={showingSuccess ? { horizontal: 10, vertical: 5 } : undefined}
            background={showingSuccess ? { style: "tertiarySystemFill", shape: "capsule" } : undefined}
            accessibilityElement="combine"
            accessibilityLabel={showingSuccess ? tr("{0} 安装完成", appName) : undefined}
          >
            {showingSuccess ? (
              <Image systemName="checkmark" font="caption" fontWeight="semibold" foregroundStyle={successTint} accessibilityHidden={true} />
            ) : null}
            <Text
              font={showingSuccess ? "caption" : "subheadline"}
              fontWeight="semibold"
              foregroundStyle="label"
              contentTransition="opacity"
            >
              {showingSuccess ? tr("安装完成") : title}
            </Text>
          </HStack>
        </HStack>
        {!centered && detail ? (
          <Text
            font="caption"
            foregroundStyle="secondaryLabel"
            monospacedDigit
            opacity={complete ? 0 : 1}
            accessibilityHidden={complete}
            animation={{ animation: Animation.easeOut(0.22), value: complete }}
          >
            {detail}
          </Text>
        ) : null}
      </HStack>
      <ProgressView
        value={percent}
        total={100}
        label={<EmptyView />}
        progressViewStyle="linear"
        tint={tint}
        accessibilityLabel={title}
        accessibilityValue={uploadSpeed ? tr("{0}，上传速度 {1}", detail, uploadSpeed) : detail}
        accessibilityHidden={complete}
        scaleEffect={{ x: complete ? 0.02 : 1, y: 1, anchor: "center" }}
        opacity={complete ? 0 : 1}
        animation={{ animation: Animation.easeIn(0.68), value: complete }}
      />
      {uploadSpeed ? (
        <Text
          font="caption"
          foregroundStyle="secondaryLabel"
          monospacedDigit
          frame={{ maxWidth: "infinity", alignment: "trailing" }}
          accessibilityHidden={true}
        >
          {uploadSpeed}
        </Text>
      ) : null}
    </VStack>
  );
}
