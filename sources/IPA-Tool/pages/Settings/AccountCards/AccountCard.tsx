import { Capsule, Ellipse, HStack, Image, RoundedRectangle, Spacer, Text, VStack, ZStack, type LinearGradient } from "scripting"
import type { AccountSummary } from "../../../hooks/useAuth"
import { storeIdToCode } from "../../../utils/countries"
import { tr } from "../../../localization"
import { accountCardFill, accountCardGloss, accountCardRim } from "./accountCardPalette"
import { accountCardShape } from "./accountCardGeometry"

const appearanceAnimation = Animation.smooth({ duration: 0.26 })
const rimWidth = 1
const radius = accountCardShape.cornerRadius

const engraving = {
  light: {
    colors: ["rgba(255,255,255,0.05)", "rgba(255,255,255,0.69)", "rgba(66,91,122,0.18)", "clear"],
    startPoint: "topTrailing", endPoint: "bottomLeading",
  },
  dark: {
    colors: ["rgba(209,228,255,0.04)", "rgba(219,235,255,0.42)", "rgba(210,232,255,0.17)", "clear"],
    startPoint: "topTrailing", endPoint: "bottomLeading",
  },
} satisfies Record<"light" | "dark", LinearGradient>

export type AccountCardIdentity = Pick<AccountSummary, "account" | "username" | "storeFront" | "cardColor">

type Props = {
  account: AccountCardIdentity
  width: number
  height: number
  portrait: boolean
  single: boolean
  active: boolean
  dark: boolean
  showsIdentity?: boolean
}

export const accountRegion = (storeFront: string) => storeIdToCode(storeFront.split("-", 1)[0]) ?? ""

function CardEngraving({ width, height, dark }: { width: number; height: number; dark: boolean }) {
  const line = engraving[dark ? "dark" : "light"]
  return (
    <ZStack rotationEffect={-32} offset={{ x: width * 0.37, y: -height * 0.15 }}>
      <Ellipse frame={{ width: width * 1.04, height: height * 0.50 }}
        stroke={{ shapeStyle: line, strokeStyle: { lineWidth: 1 } }} />
      <Ellipse frame={{ width: width * 0.85, height: height * 0.41 }}
        stroke={{ shapeStyle: line, strokeStyle: { lineWidth: 1 } }} opacity={0.72} />
      <Ellipse frame={{ width: width * 0.66, height: height * 0.32 }}
        stroke={{ shapeStyle: line, strokeStyle: { lineWidth: 1 } }} opacity={0.46} />
    </ZStack>
  )
}

function AccountCardSurface({ color, portrait, width, height, dark }: {
  color: AccountCardIdentity["cardColor"]; portrait: boolean; width: number; height: number; dark: boolean
}) {
  return (
    <ZStack animation={{ value: dark, animation: appearanceAnimation }} colorMultiply={dark ? "#E9ECF1" : undefined}>
      <RoundedRectangle cornerRadius={radius} fill={accountCardFill(color, false)} />
      {portrait ? <RoundedRectangle cornerRadius={radius} fill={accountCardGloss.light} /> : null}
      <ZStack opacity={dark ? 1 : 0}>
        <RoundedRectangle cornerRadius={radius} fill={accountCardFill(color, true)} />
        {portrait ? <RoundedRectangle cornerRadius={radius} fill={accountCardGloss.dark} /> : null}
      </ZStack>
      {portrait ? <CardEngraving width={width} height={height} dark={dark} /> : null}
      <RoundedRectangle cornerRadius={radius - rimWidth / 2} padding={rimWidth / 2}
        stroke={{ shapeStyle: accountCardRim.light, strokeStyle: { lineWidth: rimWidth } }} opacity={dark ? 0 : 1} />
      <RoundedRectangle cornerRadius={radius - rimWidth / 2} padding={rimWidth / 2}
        stroke={{ shapeStyle: accountCardRim.dark, strokeStyle: { lineWidth: rimWidth } }} opacity={dark ? 1 : 0} />
    </ZStack>
  )
}

export function AccountCard({ account, width, height, portrait, single, active, dark, showsIdentity = true }: Props) {
  const { account: email, username, storeFront, cardColor } = account
  const name = username && username !== email ? username : ""
  const region = accountRegion(storeFront)
  const ink = dark ? "#F3F7FB" : "#202F3C"
  const accent = dark ? "#E3F1FA" : "#324B61"
  const secondaryInk = dark ? "#D8E5F0" : "#3E5367"
  const identityOpacity = showsIdentity ? 1 : 0
  const initials = (name || email.split("@", 1)[0]).trim().split(/\s+/).slice(0, 2)
    .map(part => Array.from(part)[0] ?? "").join("").toUpperCase()
  const monogramSize = Math.round(height * 0.48)
  const monogramInk = dark ? "rgba(226,242,253,0.18)" : "rgba(255,255,255,0.57)"
  const badgeSize = width * (portrait && single ? 0.27 : 0.215)
  const badgeRadius = badgeSize * 0.31
  const storefront = (
    <Text font={region ? 16 : "caption"} fontWeight="semibold" kerning={region ? 1.4 : undefined} lineLimit={1}>
      {region || tr("地区未知")}
    </Text>
  )
  const status = active ? (
    <HStack spacing={5}>
      <Image systemName="checkmark" font={10} fontWeight="semibold" />
      <Text font={portrait ? "caption" : "caption2"} fontWeight={portrait ? "semibold" : "medium"}
        lineLimit={1}>{tr("当前账号")}</Text>
    </HStack>
  ) : null
  const identity = (
    <VStack alignment="leading" spacing={5} layoutPriority={1} opacity={identityOpacity}>
      {name ? <Text font={single ? "title" : "title2"} fontWeight="semibold" foregroundStyle={ink} lineLimit={1}>{name}</Text> : null}
      <Text font={name ? "subheadline" : "headline"} foregroundStyle={name ? secondaryInk : ink}
        lineLimit={1} truncationMode="middle">{email}</Text>
    </VStack>
  )
  return (
    <ZStack frame={{ width, height }} clipShape={accountCardShape} allowsHitTesting={false} accessibilityHidden>
      <AccountCardSurface color={cardColor} portrait={portrait} width={width} height={height} dark={dark} />
      <VStack alignment="leading" spacing={0} padding={portrait ? width * 0.067 : 26}>
        <HStack spacing={10} foregroundStyle={accent} frame={{ height: 20 }} opacity={identityOpacity}>
          {portrait ? status : storefront}
          <Spacer minLength={4} />
          {portrait ? storefront : status}
        </HStack>
        <Spacer minLength={8} />
        {portrait ? (
          <VStack alignment="leading" spacing={width * 0.052}>
            <ZStack frame={{ width: badgeSize, height: badgeSize }}>
              <RoundedRectangle cornerRadius={badgeRadius} fill={dark ? "rgba(225,240,255,0.09)" : "rgba(255,255,255,0.19)"} />
              <RoundedRectangle cornerRadius={badgeRadius - 0.5} padding={0.5} stroke={{
                shapeStyle: dark ? "rgba(206,231,255,0.32)" : "rgba(255,255,255,0.60)", strokeStyle: { lineWidth: 1 },
              }} />
              <Text font={badgeSize * 0.32} fontWeight="semibold" foregroundStyle={accent}
                lineLimit={1} opacity={identityOpacity}>{initials}</Text>
            </ZStack>
            {identity}
          </VStack>
        ) : (
          <HStack alignment="bottom" spacing={10}>
            {identity}
            <Spacer minLength={0} />
            <Text font={monogramSize} fontWeight="light" foregroundStyle={monogramInk} lineLimit={1}
              kerning={-monogramSize * 0.072} fixedSize={{ horizontal: true, vertical: false }}>{initials}</Text>
          </HStack>
        )}
        {portrait ? <Spacer minLength={8} /> : null}
        {portrait ? <Capsule fill={accent} opacity={0.25} frame={{ width: width * 0.14, height: width * 0.009 }} /> : null}
      </VStack>
    </ZStack>
  )
}
