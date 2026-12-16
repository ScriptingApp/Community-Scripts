import {
  Circle,
  GeometryReader,
  HStack,
  Image,
  Link,
  Rectangle,
  Spacer,
  Text,
  VStack,
  ZStack,
} from "scripting"

const ICON_SHADOW = { color: "rgba(0,0,0,0.72)", radius: 3, x: 0, y: 2 } as const
const TEXT_SHADOW = { color: "rgba(0,0,0,0.88)", radius: 2, x: 0, y: 1 } as const

function ActionItem({ systemName }: { systemName: string }) {
  return (
    <VStack spacing={3} frame={{ width: 58 }} allowsHitTesting={false}>
      <Image systemName={systemName} font={34} foregroundStyle="white" shadow={ICON_SHADOW} />
      <Text font={12} fontWeight="semibold" foregroundStyle="white" shadow={TEXT_SHADOW}>9999+</Text>
    </VStack>
  )
}

export const CAT_AVATAR_PATH = "/var/mobile/Library/Mobile Documents/iCloud~com~thomfang~Scripting/Documents/scripts/BBplayer/black-cat-avatar.jpg"

export function CatAvatarLink() {
  return (
    <Link url="https://t.me/me888888888888">
      <ZStack frame={{ width: 58, height: 67 }}>
        <Image filePath={CAT_AVATAR_PATH} frame={{ width: 50, height: 50 }} resizable={true} clipShape="circle" offset={{ x: 0, y: -7 }} />
        <Circle fill="rgba(255,45,85,1)" frame={{ width: 24, height: 24 }} offset={{ x: 0, y: 20 }} />
        <Image systemName="plus" font={14} fontWeight="bold" foregroundStyle="white" offset={{ x: 0, y: 20 }} />
      </ZStack>
    </Link>
  )
}

function TopNavigation({
  width,
  onLeadingAction,
  homeMode = false,
}: {
  width: number
  onLeadingAction: () => void
  homeMode?: boolean
}) {
  const spacing = Math.min(150, width * 0.185)
  const followingX = 0
  return (
    <ZStack frame={{ width, height: 72 }}>
      <ZStack
        frame={{ width: 80, height: 72 }}
        contentShape="rect"
        offset={{ x: followingX - spacing * 2, y: 0 }}
        onTapGesture={onLeadingAction}
      >
        <Rectangle fill="rgba(0,0,0,0.001)" frame={{ width: 80, height: 72 }} />
        {homeMode ? (
          <Text font={18} fontWeight="black" foregroundStyle="white" shadow={TEXT_SHADOW}>BB</Text>
        ) : (
          <Image systemName="xmark" font={24} foregroundStyle="white" />
        )}
      </ZStack>
      <Text font={15} foregroundStyle="rgba(255,255,255,0.68)" shadow={TEXT_SHADOW} multilineTextAlignment="center" frame={{ width: 64, height: 48 }} offset={{ x: followingX - spacing, y: 0 }}>同城</Text>
      <Text font={15} foregroundStyle="rgba(255,255,255,0.68)" shadow={TEXT_SHADOW} multilineTextAlignment="center" frame={{ width: 64, height: 48 }} offset={{ x: followingX, y: 0 }}>关注</Text>
      <VStack spacing={4} frame={{ width: 64, height: 48 }} offset={{ x: followingX + spacing, y: 0 }}>
        <Text font={16} fontWeight="bold" foregroundStyle="white" shadow={TEXT_SHADOW}>推荐</Text>
        <Rectangle fill="white" frame={{ width: 28, height: 3 }} />
      </VStack>
    </ZStack>
  )
}

function RightActions({ homeMode = false }: { homeMode?: boolean }) {
  return (
    <VStack spacing={17} frame={{ maxWidth: "infinity", maxHeight: "infinity", alignment: "bottomTrailing" }} padding={{ trailing: 8, bottom: homeMode ? 94 : 174 }}>
      <CatAvatarLink />
      <ActionItem systemName="heart.fill" />
      <ActionItem systemName="ellipsis.message.fill" />
      <ActionItem systemName="star.fill" />
      <ActionItem systemName="arrowshape.turn.up.right.fill" />
    </VStack>
  )
}

function BottomInformation({ source, homeMode = false }: { source: string; homeMode?: boolean }) {
  return (
    <VStack
      spacing={6}
      alignment="leading"
      frame={{ maxWidth: "infinity", maxHeight: "infinity", alignment: "bottomLeading" }}
      padding={{ leading: 15, trailing: 74, bottom: homeMode ? 8 : 104 }}
      offset={{ x: 0, y: homeMode ? 4 : 0 }}
    >
      <Text font={17} fontWeight="bold" foregroundStyle="white" shadow={TEXT_SHADOW}>@今日养生</Text>
      <Text font={11} foregroundStyle="rgba(255,255,255,0.72)" shadow={TEXT_SHADOW}>来源：{source}</Text>
      <HStack spacing={0}>
        <Text font={13} foregroundStyle="white" shadow={TEXT_SHADOW}>外观灵感来源：</Text>
        <Text font={13} foregroundStyle="rgba(120,190,255,1)" shadow={TEXT_SHADOW}>Douyin-Vue</Text>
      </HStack>
    </VStack>
  )
}

function BottomTab({ title, icon, active }: { title: string; icon?: string; active?: boolean }) {
  return (
    <VStack spacing={3} frame={{ width: 60 }}>
      {icon ? <Image systemName={icon} font={21} foregroundStyle={active ? "white" : "rgba(255,255,255,0.62)"} /> : undefined}
      <Text font={13} fontWeight={active ? "bold" : "medium"} foregroundStyle={active ? "white" : "rgba(255,255,255,0.62)"}>{title}</Text>
    </VStack>
  )
}

function BottomNavigation() {
  return (
    <HStack spacing={7} frame={{ maxWidth: "infinity", height: 72, alignment: "top" }} padding={{ horizontal: 10, top: 10 }} background="rgba(12,12,14,0.94)">
      <BottomTab title="首页" icon="house.fill" active />
      <Spacer minLength={0} />
      <BottomTab title="朋友" icon="person.2.fill" />
      <Spacer minLength={0} />
      <ZStack frame={{ width: 54, height: 44 }}>
        <Rectangle fill="white" frame={{ width: 48, height: 36 }} clipShape="concentricRect" />
        <Rectangle fill="black" frame={{ width: 42, height: 31 }} clipShape="concentricRect" />
        <Image systemName="plus" font={22} fontWeight="bold" foregroundStyle="white" />
      </ZStack>
      <Spacer minLength={0} />
      <BottomTab title="消息" icon="message.fill" />
      <Spacer minLength={0} />
      <BottomTab title="我" icon="person.fill" />
    </HStack>
  )
}

export function PlaceholderOverlay({
  source,
  onClose,
  homeMode = false,
}: {
  source: string
  onClose: () => void
  homeMode?: boolean
}) {
  return (
    <GeometryReader>
      {(proxy) => (
        <ZStack frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
          <ZStack frame={{ maxWidth: "infinity", maxHeight: "infinity" }} allowsHitTesting={false}>
          {!homeMode ? (
            <>
              <Rectangle
                fill={{
                  stops: [
                    { color: "rgba(0,0,0,0.68)", location: 0 },
                    { color: "rgba(0,0,0,0)", location: 1 },
                  ],
                  startPoint: "top",
                  endPoint: "bottom",
                }}
                frame={{ width: proxy.size.width, height: 150 }}
                offset={{ x: 0, y: -proxy.size.height / 2 + 75 }}
              />
              <Rectangle
                fill={{
                  stops: [
                    { color: "rgba(0,0,0,0)", location: 0 },
                    { color: "rgba(0,0,0,0.78)", location: 1 },
                  ],
                  startPoint: "top",
                  endPoint: "bottom",
                }}
                frame={{ width: proxy.size.width, height: 360 }}
                offset={{ x: 0, y: proxy.size.height / 2 - 252 }}
              />
            </>
          ) : undefined}
          {!homeMode ? (
            <ZStack frame={{ width: proxy.size.width, height: 72 }} offset={{ x: 0, y: proxy.size.height / 2 - 50 }}>
              <BottomNavigation />
            </ZStack>
          ) : undefined}
          <BottomInformation source={source} homeMode={homeMode} />
          </ZStack>
          {!homeMode ? (
            <ZStack frame={{ width: proxy.size.width, height: 72 }} offset={{ x: 0, y: -proxy.size.height / 2 + 126 }}>
              <TopNavigation width={proxy.size.width} onLeadingAction={onClose} />
            </ZStack>
          ) : undefined}
          <RightActions homeMode={homeMode} />
          <Link
            url="https://github.com/zyronon/douyin"
            frame={{ width: 96, height: 28 }}
            offset={{ x: -proxy.size.width / 2 + 178, y: proxy.size.height / 2 - (homeMode ? 17 : 117) }}
          >
            <Text font={13} foregroundStyle="clear">Douyin-Vue</Text>
          </Link>
        </ZStack>
      )}
    </GeometryReader>
  )
}
