import { Button, GeometryReader, ProgressView, Rectangle, Text, ZStack, modifiers, useEffect, useObservable } from "scripting";
import { loginButtonForeground, loginButtonGlass, squircleRadius } from "./styles";
import { tr } from "../../../../localization"

const morphAnimation = Animation.smooth({ duration: 0.36 });
const buttonHeight = 56;

export function LoginButton({ action, disabled, loading, title }: {
  action: () => void;
  disabled: boolean;
  loading: boolean;
  title: string;
}) {
  const morph = useObservable(loading ? 1 : 0);
  const progress = morph.value;
  const animation = { animation: morphAnimation, value: progress };

  useEffect(() => {
    void withAnimation(morphAnimation, () => morph.setValue(loading ? 1 : 0));
  }, [loading]);

  return (
    <ZStack frame={{ maxWidth: "infinity", minHeight: buttonHeight, maxHeight: buttonHeight }}>
      {/* Keep the native glass and contents outside Button's dimmable label. */}
      <ZStack allowsHitTesting={false} accessibilityHidden>
        <GeometryReader>
          {({ size }) => (
            <Rectangle fill="clear"
              modifiers={modifiers()
                // Animate the material's real bounds, not a mask over full-width glass.
                .frame({ width: size.width + (Math.min(size.width, buttonHeight) - size.width) * progress, height: buttonHeight })
                .glassEffect({
                  glass: loginButtonGlass,
                  shape: {
                    type: "rect",
                    cornerRadius: squircleRadius + (buttonHeight / 2 - squircleRadius) * progress,
                    style: "circular",
                  },
                })
                .animation(animation)
                // The outer layout stays full-width while the glass contracts centrally.
                .frame({ width: size.width, height: buttonHeight })}
            />
          )}
        </GeometryReader>
        <Text
          font="body"
          fontWeight="semibold"
          foregroundStyle={loginButtonForeground}
          fixedSize
          hidden={loading}
          accessibilityHidden
        >
          {title}
        </Text>
        <ProgressView
          progressViewStyle="circular"
          tint={loginButtonForeground}
          hidden={!loading}
          accessibilityHidden
        />
      </ZStack>
      <Button
        buttonStyle="plain"
        action={() => { if (!disabled && !loading) action(); }}
        disabled={disabled || loading}
        accessibilityLabel={loading ? tr("正在登录") : title}
        accessibilityValue={loading ? tr("请稍候") : disabled ? tr("暂不可用") : ""}
      >
        <Rectangle fill="clear"
          frame={{ maxWidth: "infinity", minHeight: buttonHeight, maxHeight: buttonHeight }}
          contentShape="rect" />
      </Button>
    </ZStack>
  );
}
