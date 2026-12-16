import { Button, HStack, Image, Path, useEffect } from "scripting"
import type {
  EditableGlassListDataApi, EditableGlassListEditingApi, EditableGlassListSelectionApi, EditableGlassListDeletionApi,
  EditableGlassListMoveApi
} from "../../../components/EditableGlassListPipeline/types"
import type { MergedItem } from "../hooks/useDownloadItems"
import { toggleDownloadItems } from "../../../services/downloadService"
import { AppConfig } from "../../../constants/AppConfig"
import { notifyAppsFilesChanged } from "../../../utils/appsFilesStore"
import CloseButton from "../../../components/CloseButton"
import { tr } from "../../../localization"
import { displayError } from "../../../localization/feedback"
import { onDownloadShowToast } from "../store/toast"

type Props = {
  editing: EditableGlassListEditingApi
  selection: EditableGlassListSelectionApi<MergedItem>
  deletion: EditableGlassListDeletionApi<MergedItem>
  data: EditableGlassListDataApi<MergedItem>
  move: EditableGlassListMoveApi
}

function ToolbarButton({ systemImage, label, action }: {
  systemImage: string
  label: string
  action: () => void | Promise<void>
}) {
  return <Button title="" systemImage={systemImage} accessibilityLabel={label} action={action} />
}

async function toggleEditing(
  editing: EditableGlassListEditingApi,
  data: EditableGlassListDataApi<MergedItem>,
  move: EditableGlassListMoveApi
) {

  const { promise, resolve } = Promise.withResolvers()

  if (editing.active) {
    editing.exit()
    setTimeout(() => {
      resolve(move.enter())
    }, 0)
  } else {
    move.exit()
    setTimeout(() => {
      resolve(editing.enter())
    }, 0)
  }

  return promise.then(() => data.refresh())
}

export function DownloadToolbar({
  editing,
  selection,
  deletion,
  data,
  move
}: Props) {

  useEffect(() => {
    move.enter()
  }, [])

  return {
    cancellationAction: !editing.active ? <CloseButton /> :
      editing.active && selection.ids.length ?
        <HStack spacing={15}>
          {(() => {
            const { items: sel } = selection
            const action = sel.some(item => /downloading|queued/.test(item.status))
              ? "pause" : "start"

            return <Button
              title=""
              contentTransition="symbolEffect"
              systemImage={action === "pause" ? "stop" : "play"}
              accessibilityLabel={action === "pause" ? tr("暂停选中的下载") : tr("开始选中的下载")}
              action={async () => {
                toggleDownloadItems(sel, action)
                toggleEditing(editing, data, move)
              }}
            />
          })()}

          <ToolbarButton
            systemImage="trash"
            label={tr("删除")}
            action={() => deletion.selected("toolbar")}
          />
        </HStack>
        : undefined,

    topBarLeading: editing.active ? (
      <Button
        accessibilityLabel={selection.ids.length ? tr("取消全选") : tr("全选")}
        action={() =>
          selection.ids.length ? selection.clear() : selection.all()
        }
      >
        <Image
          scaleEffect={1.1}
          contentTransition="symbolEffect"
          systemName={
            selection.ids.length
              ? `${selection.ids.length}.circle`
              : "checkmark.circle"
          }
          renderingMode="template"
          foregroundStyle={selection.ids.length ? "label" : "lightGray"}
        />
      </Button>
    ) : undefined,

    primaryAction: editing.active ? (
      <ToolbarButton
        systemImage="xmark"
        label={tr("退出编辑")}
        action={() => toggleEditing(editing, data, move)}
      />
    ) : undefined,

    topBarTrailing: !editing.active ? (
      <HStack spacing={15}>
        <ToolbarButton
          systemImage="folder.badge.plus"
          label={tr("导入 IPA")}
          action={async () => {
            try {
              const paths = await DocumentPicker.pickFiles({ allowsMultipleSelection: true })
              if (!paths?.length) return
              const dir = Path.join(FileManager.documentsDirectory, AppConfig.file.folder)
              await FileManager.createDirectory(dir, true)
              const ipaPaths = paths.filter((path: string) => path.endsWith(".ipa"))
              for (const path of ipaPaths) {
                await FileManager.copyFile(path, Path.join(dir, Path.basename(path)))
              }
              notifyAppsFilesChanged()
            } catch (error) {
              onDownloadShowToast.run("error", displayError(error, "无法导入 IPA，请检查文件后重试"))
            }
          }}
        />
        <ToolbarButton
          systemImage="ellipsis"
          label={tr("编辑下载")}
          action={() => toggleEditing(editing, data, move)}
        />
      </HStack>
    ) : undefined,
  }
}
