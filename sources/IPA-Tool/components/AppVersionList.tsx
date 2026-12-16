/**
 * AppVersionList 组件 - 应用历史版本列表
 * 使用 EditableGlassList 增强组件，数据加载后渐进添加
 */

import { Button, Divider, HStack, Image, Navigation, ProgressView, Section, Text, VStack, useCallback, useEffect, useObservable, useRef, useState } from "scripting"
import {
  EditableGlassList,
  useEditableGlassList,
  type EditableListEntry,
} from "./EditableGlassListPipeline"
import { type AppVersionItem } from "../types/appStore"
import { PLATFORM, type Store } from "../constants/Platform"
import { apiGetAppVersionList, apiGetAppVersions3rd } from "../services/api"
import { useAuth } from "../hooks/useAuth"
import { useStartAppDownload } from "../hooks/useStartAppDownload"
import { tr } from "../localization"
import { displayError } from "../localization/feedback"

export interface AppVersionListProps {
  id: string
  name: string
  store: Store
  startVersionId?: string
  onClose?: () => void
  callback?: (id: string, item: AppVersionItem[number]) => void
}

type VersionEntry = EditableListEntry & {
  externalVersionId: string
  bundleVersion: string
}

const toVersionEntries = (versions: AppVersionItem): VersionEntry[] => {
  const items = versions.map(([externalVersionId, bundleVersion]) => ({
    id: `${externalVersionId}-${bundleVersion}`,
    externalVersionId,
    bundleVersion,
  }))
  return items
}

export function AppVersionList({ id, name, store, startVersionId, onClose, callback }: AppVersionListProps) {
  const { isLoggedIn, account } = useAuth().authState
  const { platform, country } = store
  const dismiss = Navigation.useDismiss()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const items = useObservable<VersionEntry[]>([])
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const activeLoad = useRef<object | null>(null)
  const list = useEditableGlassList(items)
  const { startAppDownload } = useStartAppDownload()
  const actionGlass = typeof UIGlass === "undefined" ? undefined : {
    glass: UIGlass.regular().tint("systemBlue").interactive(),
    shape: "capsule" as const,
  }

  const selectVersion = (item: VersionEntry) => {
    onClose?.()
    callback?.(id, [item.externalVersionId, item.bundleVersion])
  }

  const clearLoadingTimer = () => {
    if (!timerRef.current) return
    clearTimeout(timerRef.current)
    timerRef.current = null
  }

  const refreshVersions = useCallback(async () => {
    if (activeLoad.current) return
    const load = {}
    activeLoad.current = load
    setLoading(true)
    setError(null)
    items.setValue([{
      id: "header",
      externalVersionId: tr("版本 ID"),
      bundleVersion: tr("版本号"),
    }])

    try {
      if (!isLoggedIn && platform === PLATFORM.TV) throw new Error(tr("tvOS 历史版本需要先登录"))
      const versions = isLoggedIn
        ? await apiGetAppVersionList(id, { platform, country }, startVersionId)
        : await apiGetAppVersions3rd(id)
      if (activeLoad.current !== load) return

      setLoading(false)

      if (!versions.length) {
        list.data.add({
          id: "empty",
          externalVersionId: tr("暂无历史版本记录"),
          bundleVersion: "????",
        })
        activeLoad.current = null
        return
      }

      const entries = toVersionEntries(versions)
      let index = 0

      const addNext = () => {
        if (activeLoad.current !== load) return
        timerRef.current = null
        if (index >= entries.length) {
          activeLoad.current = null
          return
        }

        if (index >= 9) {
          list.data.add(entries.slice(index))
          activeLoad.current = null
          return
        }

        list.data.add(entries[index])
        index += 1
        timerRef.current = setTimeout(addNext, 100)
      }

      addNext()
    } catch (error: unknown) {
      if (activeLoad.current !== load) return
      activeLoad.current = null
      setError(displayError(error, "无法加载版本，请重试"))
      setLoading(false)
    }
  }, [id, isLoggedIn, account, platform, country, startVersionId])

  useEffect(() => {
    void refreshVersions()
    return () => {
      activeLoad.current = null
      clearLoadingTimer()
    }
  }, [refreshVersions])


  return (
    <EditableGlassList
      items={items}
      scrollContentBackground="hidden"
    >
      <Section header={
        <Text
          padding={{ leading: true }}
          font="title2"
          lineLimit={1}
        >{name}</Text>
      }>
        {list.render(item => {
          const selectable = item.id !== "header" && item.id !== "empty"
          const versionCell = (value: string, alignment: "leading" | "center") => {
            const label = <Text frame={{ maxWidth: "infinity", alignment }} contentShape="rect">{value}</Text>
            return selectable ? (
              <Button buttonStyle="plain" action={() => selectVersion(item)}>{label}</Button>
            ) : label
          }
          return (
            <VStack key={item.id} padding={true}>
              <HStack>
                {versionCell(item.externalVersionId, "leading")}
                {versionCell(item.bundleVersion, "center")}
                <HStack frame={{ maxWidth: "infinity", alignment: "trailing" }}>
                  {item.id === "header" ? (
                    <Button
                      action={refreshVersions}
                      accessibilityLabel={tr("刷新版本列表")}
                      buttonBorderShape={{ roundedRectangleRadius: 20 }}
                      buttonStyle="glassProminent"
                    >
                      <Image
                        systemName="arrow.clockwise"
                        imageScale="medium"
                        contentTransition="symbolEffect"
                        symbolEffect={{ effect: "bounce", value: loading }}
                      />
                    </Button>
                  ) : selectable ? (
                    <Button
                      accessibilityLabel={tr("下载此版本")}
                      action={() => {
                        selectVersion(item)
                        startAppDownload({
                          id,
                          name,
                          internalVersion: item.externalVersionId,
                          store,
                        })
                        if (!onClose) dismiss()
                      }}
                      buttonStyle="borderless"
                    >
                      <Image
                        systemName="arrowshape.down"
                        imageScale="medium"
                        foregroundStyle={actionGlass ? "white" : "systemBlue"}
                        frame={{ width: 44, height: 38 }}
                        contentShape="capsule"
                        glassEffect={actionGlass}
                      />
                    </Button>
                  ) : null}
                </HStack>
              </HStack>
              <Divider />
            </VStack>
          )
        }, {
          glassEffect: undefined,
          overlay: undefined,
        })}
        <HStack
          spacing={8}
          hidden={error == null}
        >
          <Image systemName="xmark.circle" imageScale="large"
            foregroundStyle="systemRed"
          />
          <Text foregroundStyle="secondaryLabel">{error ? displayError(error, "无法加载版本，请重试") : ""}</Text>
        </HStack>
        <ProgressView
          hidden={!loading}
          frame={{
            maxWidth: "infinity",
            alignment: "center"
          }}
          listRowSeparator={"hidden"}
          progressViewStyle="circular"
        />
      </Section>
    </EditableGlassList>
  )
}

export default AppVersionList
