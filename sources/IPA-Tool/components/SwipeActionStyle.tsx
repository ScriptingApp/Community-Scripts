import { Button, Image, type Color } from "scripting"

export const swipeActionButtonStyle = {
  title: "",
  glassEffect: true,
} as const

type StackSwipeAction = {
  systemName: string
  tint: Color
  accessibilityLabel: string
  action: () => void | Promise<void>
}

export const stackSwipeActionButton = ({ systemName, tint, accessibilityLabel, action }: StackSwipeAction) => (
  <Button buttonStyle="glassProminent" buttonBorderShape="circle" controlSize="large"
    tint={tint} accessibilityLabel={accessibilityLabel} action={action}>
    <Image systemName={systemName} font={17} foregroundStyle="white" frame={{ width: 20, height: 20 }} />
  </Button>
)
