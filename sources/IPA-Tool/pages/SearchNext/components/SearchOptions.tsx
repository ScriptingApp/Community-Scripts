import { Button, HStack, Image, Menu, RoundedRectangle, Spacer, Text, VStack, type VirtualNode } from "scripting"
import { COUNTRIES } from "../../../utils/countries"
import type { useSearchApps } from "../hooks/useSearchApps"
import { MAX_SKELETON_COUNT } from "../model/searchModel"
import { TV_SEARCH_ENTITY, type SearchEntity } from "../../../types/appStore"
import { tr } from "../../../localization"

const platforms: { entity: SearchEntity; label: string; icon: string; shortLabel?: string }[] = [
  { entity: "software", label: "iPhone", icon: "iphone" },
  { entity: "iPadSoftware", label: "iPad", icon: "ipad" },
  { entity: "macSoftware", label: "Mac", icon: "macbook" },
  { entity: TV_SEARCH_ENTITY, label: "Apple TV + iPhone", icon: "appletv", shortLabel: "Apple TV" },
]
const counts = Array.from({ length: MAX_SKELETON_COUNT / 5 + 1 }, (_, index) => index * 5)

export type SearchPreferences = Pick<ReturnType<typeof useSearchApps>,
  "searchEntity" | "setSearchEntity" | "searchCount" | "setSearchCount" | "storeRegion" | "setStoreRegion">

function SearchOption({ title, value, icon, children }: {
  title: string
  value: string
  icon: string
  children: VirtualNode[]
}) {
  return (
    <Menu
      accessibilityLabel={title}
      accessibilityValue={value}
      buttonStyle="plain"
      menuIndicator="hidden"
      frame={{ maxWidth: "infinity" }}
      label={
        <VStack alignment="leading" spacing={5}
          padding={{ horizontal: 10, vertical: 9 }}
          frame={{ minHeight: 56, maxWidth: "infinity", alignment: "leading" }}
          contentShape={{ type: "rect", cornerRadius: 13, style: "continuous" }}
          background={<RoundedRectangle cornerRadius={13} fill="clear"
            glassEffect={{ glass: UIGlass.regular().interactive(false),
              shape: { type: "rect", cornerRadius: 13, style: "continuous" } }} />}>
          <HStack spacing={5} foregroundStyle="secondaryLabel">
            <Image systemName={icon} font="caption" accessibilityHidden />
            <Text font="caption" lineLimit={1}>{title}</Text>
          </HStack>
          <HStack spacing={3} foregroundStyle="label">
            <Text font="subheadline" fontWeight="semibold" lineLimit={1} layoutPriority={1}>{value}</Text>
            <Spacer minLength={0} />
            <Image systemName="chevron.down" font="caption2" fontWeight="semibold" foregroundStyle="secondaryLabel" accessibilityHidden />
          </HStack>
        </VStack>
      }
    >
      {children}
    </Menu>
  )
}

export default function SearchOptions({ search }: { search: SearchPreferences }) {
  const platform = platforms.find(item => item.entity === search.searchEntity) ?? platforms[0]
  return (
    <HStack spacing={8}>
      <SearchOption title={tr("设备")} value={platform.shortLabel ?? platform.label} icon={platform.icon}>
        {platforms.map(item => (
          <Button key={item.entity} title={item.label} systemImage={item.entity === search.searchEntity ? "checkmark" : item.icon}
            action={() => search.setSearchEntity(item.entity)} />
        ))}
      </SearchOption>
      <SearchOption title={tr("数量")} value={tr("{0} 条", search.searchCount)} icon="list.number">
        {counts.map(count => (
          <Button key={count} title={tr("{0} 条", count)} systemImage={count === search.searchCount ? "checkmark" : undefined}
            action={() => search.setSearchCount(count)} />
        ))}
      </SearchOption>
      <SearchOption title={tr("地区")} value={search.storeRegion} icon="globe">
        {COUNTRIES.map(country => (
          <Button key={country.code} title={`${tr(country.name)} · ${country.code}`}
            systemImage={country.code === search.storeRegion ? "checkmark" : undefined}
            action={() => search.setStoreRegion(country.code)} />
        ))}
      </SearchOption>
    </HStack>
  )
}
