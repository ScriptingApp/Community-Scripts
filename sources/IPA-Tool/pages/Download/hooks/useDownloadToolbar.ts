import { useCallback, useMemo, useObservable } from "scripting"
import { tr, type AppLanguage } from "../../../localization"
import { removeDownloadItems } from "../../../services/downloadService"
import { downloadToolbar } from "../components/DownloadToolbar"
import type { MergedItem, useDownloadItems } from "./useDownloadItems"

type DownloadToolbarItems = Pick<ReturnType<typeof useDownloadItems>, "items" | "removeDerivedAppFiles">

export const useDownloadToolbar = ({ items, removeDerivedAppFiles }: DownloadToolbarItems, language?: AppLanguage) => {
  const editMode = useObservable(() => EditMode.inactive())
  const selectedIds = useObservable<string[]>([])
  const editing = editMode.value.isEditing
  const editingItems = editing ? items.value : undefined
  const selection = editing ? selectedIds.value : undefined

  const setEditing = useCallback((active: boolean) => withAnimation(() => {
    if (editMode.value.isEditing === active) return
    editMode.setValue(active ? EditMode.active() : EditMode.inactive())
    if (!active && selectedIds.value.length) selectedIds.setValue([])
  }), [editMode, selectedIds])

  const deleteItems = useCallback(async (itemsToDelete: MergedItem[]) => {
    const count = itemsToDelete.length
    if (!count) return
    const index = await Dialog.actionSheet({
      title: count > 1 ? tr("批量删除") : tr("确认删除"),
      message: count > 1 ? tr("确定删除 {0} 项吗？删除后无法恢复。", count) : tr("删除后无法恢复，是否继续？"),
      cancelButton: false,
      actions: [{ label: tr("取消") }, { label: tr("删除"), destructive: true }],
    })
    if (index !== 1) return
    if (editMode.value.isEditing) await setEditing(false)
    await removeDownloadItems(itemsToDelete, removeDerivedAppFiles)
  }, [editMode, setEditing, removeDerivedAppFiles])

  const toolbar = useMemo(() => {
    const selectionSet = new Set(selection)
    const selected = selectionSet.size ? editingItems?.filter(item => selectionSet.has(item.id)) ?? [] : []
    const allSelected = selected.length > 0 && selected.length === editingItems?.length
    return downloadToolbar({
      editing, selected, allSelected, setEditing,
      toggleSelection: () => selectedIds.setValue(allSelected ? [] : items.value.map(item => item.id)),
      deleteSelected: () => deleteItems(selected),
    })
  }, [editing, editingItems, selection, setEditing, selectedIds, items, deleteItems, language])

  return { editMode, selectedIds, deleteItems, toolbar }
}
