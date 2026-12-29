import { Button, HStack, Image, Path } from "scripting"
import type { MergedItem } from "../hooks/useDownloadItems"
import { canStartDownloadItem, toggleDownloadItems } from "../../../services/downloadService"
import { AppConfig } from "../../../constants/AppConfig"
import { notifyAppsFilesChanged } from "../../../utils/appsFilesStore"
import CloseButton from "../../../components/CloseButton"
import { tr } from "../../../localization"
import { displayError } from "../../../localization/feedback"
import { onDownloadShowToast } from "../store/toast"

type Props = {
  editing: boolean
  selected: MergedItem[]
  allSelected: boolean
  setEditing: (active: boolean) => Promise<void>
  toggleSelection: () => void
  deleteSelected: () => Promise<void>
}

function ToolbarButton({ systemImage, label, action }: {
  systemImage: string
  label: string
  action: () => void | Promise<void>
}) {
  return <Button title="" systemImage={systemImage} accessibilityLabel={label} action={action} />
}

const importIPAFiles = async () => {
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
}

export const downloadToolbar = ({ editing, selected, allSelected, setEditing, toggleSelection, deleteSelected }: Props) => {
  const count = selected.length
  const action = selected.some(item => item.status === "downloading" || item.status === "queued") ? "pause" : "start"
  const canToggle = action === "pause" || selected.some(canStartDownloadItem)
  return {
    cancellationAction: !editing ? <CloseButton /> :
      count ?
        <HStack spacing={15}>
          <Button
            title=""
            contentTransition="symbolEffect"
            systemImage={action === "pause" ? "stop" : "play"}
            disabled={!canToggle}
            accessibilityLabel={action === "pause" ? tr("暂停选中的下载") : tr("开始选中的下载")}
            action={() => {
              if (!canToggle) return
              toggleDownloadItems(selected, action)
              return setEditing(false)
            }}
          />
          <ToolbarButton
            systemImage="trash"
            label={tr("删除")}
            action={deleteSelected}
          />
        </HStack>
        : undefined,

    topBarLeading: editing ? (
      <Button
        accessibilityLabel={allSelected ? tr("取消全选") : tr("全选")}
        action={toggleSelection}
      >
        <Image
          scaleEffect={1.1}
          contentTransition="symbolEffect"
          systemName={
            count
              ? `${count}.circle`
              : "checkmark.circle"
          }
          renderingMode="template"
          foregroundStyle={count ? "label" : "lightGray"}
        />
      </Button>
    ) : undefined,

    primaryAction: editing ? (
      <ToolbarButton systemImage="xmark" label={tr("退出编辑")} action={() => setEditing(false)} />
    ) : undefined,

    topBarTrailing: !editing ? (
      <HStack spacing={15}>
        <ToolbarButton systemImage="folder.badge.plus" label={tr("导入 IPA")} action={importIPAFiles} />
        <ToolbarButton systemImage="ellipsis" label={tr("编辑下载")} action={() => setEditing(true)} />
      </HStack>
    ) : undefined,
  }
}
