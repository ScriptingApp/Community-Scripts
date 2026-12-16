import { Color, HStack, Image, Link, RoundedRectangle, Script, Spacer, Text, VStack } from "scripting"

export function ItemView({ i }: { i: any }) {
  if (!i) return (
    <RoundedRectangle
      cornerRadius={21}
      fill={{
        color: "quaternarySystemFill",
        gradient: true,
      }} />
  )

  const { color, icon, name } = i
  return (
    <Link url={Script.createRunSingleURLScheme(name)} buttonStyle={"plain"}>
      <RoundedRectangle
        fill={{
          color: color as Color,
          gradient: true,
        }}
        cornerRadius={21}
        overlay={
          <VStack padding={11} alignment={"leading"}>
            <HStack>
              <Image systemName={icon} fontWeight={"semibold"} />
              <Spacer />
            </HStack>
            <Spacer />
            <Text font={"footnote"} fontWeight={"medium"} padding={{ bottom: -1 }}>
              {name}
            </Text>
          </VStack>
        }
      />
    </Link>
  )
}
