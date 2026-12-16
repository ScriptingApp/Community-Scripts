import type { VirtualNode } from "scripting";
import type { StateSource } from "../../shared/EventBus";
import { selectStateSource } from "../../shared/EventBus";
import { useBusState } from "../../hooks/useBusState";
import {
  createLiquidDock,
  type DockAppearance,
  type DockIconContext,
} from "../../components/LiquidDock";
import type { AccountSelection } from "../../pages/accounts/selection/controller";
import type {
  WorkspaceNavigation,
  WorkspaceSection,
} from "../navigation/workspaceRoute";
import type { RelayTheme } from "../../theme";
import { useMemo } from "scripting";
import { useTheme } from "../../theme";
import { DockSymbol } from "./DockSymbol";
import { dockFocus } from "./dockFocus";
import { canUseDockAction, runDockAction } from "./DockActions";
const direct = (change: () => void): void => change();
// Only the workspace knows account operations, route policy, and the artwork morph pairs.
const derived = <T,>(
  sources: StateSource<unknown>[],
  read: () => T
): StateSource<T> =>
  selectStateSource(
    {
      read,
      subscribe: notify => {
        const stops = sources.map(source => source.subscribe(notify));
        return () => stops.forEach(stop => stop());
      },
    },
    value => value
  );
export const createWorkspaceDock = (
  selection: AccountSelection,
  navigation?: WorkspaceNavigation,
  currentNavigation = () => navigation
) => {
  const target = dockFocus(selection),
    mode = selectStateSource(selection.editing, editing =>
      editing ? "editing" : "navigation"
    );
  const focus = derived(
    [selection.editing, target, ...(navigation ? [navigation.source] : [])],
    () =>
      selection.editing.read()
        ? target.read()
        : (navigation?.source.read() ?? "accounts")
  );
  const blocked = derived(
    [
      selection.busy,
      selection.confirmation,
      ...(navigation?.blocked ? [navigation.blocked] : []),
    ],
    () =>
      selection.busy.read() ||
      !!selection.confirmation.read() ||
      !!navigation?.blocked?.read()
  );
  const hasSelection = selectStateSource(
    selection.controls,
    state => state.ids.length > 0
  );
  const label = selectStateSource(hasSelection, has =>
    has ? "反选账号" : "全选账号"
  );
  const enabled = (index: number) =>
    derived([selection.busy, hasSelection], () =>
      canUseDockAction(selection, index)
    );
  const icon =
    (kind: "leading" | "select" | "inserted" | "trailing") =>
    (context: DockIconContext): VirtualNode => (
      <WorkspaceGlyph selection={selection} kind={kind} context={context} />
    );
  return createLiquidDock({
    mode,
    selection: focus,
    blocked,
    modes: [
      {
        id: "navigation",
        interaction: "navigation",
        width: 174,
        slots: [
          { key: "leading", value: "relay" },
          { key: "trailing", value: "accounts" },
        ],
      },
      {
        id: "editing",
        interaction: "actions",
        width: 258,
        slots: [
          { key: "leading", value: "done" },
          { key: "select", value: "select" },
          { key: "refresh", value: "refresh" },
          { key: "trailing", value: "delete" },
        ],
      },
    ],
    items: [
      { value: "relay", title: "中转配置", icon: icon("leading") },
      { value: "accounts", title: "账号管理", icon: icon("trailing") },
      {
        value: "done",
        title: "退出编辑",
        enabled: enabled(0),
        icon: icon("leading"),
      },
      {
        value: "select",
        title: label,
        enabled: enabled(1),
        icon: icon("select"),
      },
      {
        value: "refresh",
        title: "刷新所选账号",
        enabled: enabled(2),
        icon: icon("inserted"),
      },
      {
        value: "delete",
        title: "删除所选账号",
        enabled: enabled(3),
        icon: icon("trailing"),
      },
    ],
    onSelectionChanged: value =>
      currentNavigation()?.onSelect(value as WorkspaceSection),
    onAction: (value, origin) =>
      runDockAction(
        selection,
        ["done", "select", "refresh", "delete"].indexOf(value),
        origin
      ),
    onMenu: navigation?.openMenu
      ? request =>
          currentNavigation()?.openMenu?.(
            request.value as WorkspaceSection,
            request.origin,
            request.anchor,
            request.presented
          ) === true
            ? "accepted"
            : "rejected"
      : undefined,
  });
};
const WorkspaceGlyph = ({
  selection,
  kind,
  context,
}: {
  selection: AccountSelection;
  kind: "leading" | "select" | "inserted" | "trailing";
  context: DockIconContext;
}): VirtualNode => {
  const theme = useTheme(),
    editing = context.modeId === "editing";
  const color = context.highlighted
    ? context.color
    : editing && kind === "trailing"
      ? theme.statusDanger
      : (editing && kind === "inserted") || kind === "select"
        ? theme.textAccent
        : context.color;
  return kind === "select" ? (
    <SelectionGlyph selection={selection} context={context} color={color} />
  ) : (
    <DockSymbol
      kind={kind}
      editing={editing}
      color={color}
      playback={context.playback}
    />
  );
};
const SelectionGlyph = ({
  selection,
  context,
  color,
}: {
  selection: AccountSelection;
  context: DockIconContext;
  color: DockIconContext["color"];
}): VirtualNode => {
  const source = useMemo(
    () => selectStateSource(selection.controls, state => state.ids.length > 0),
    [selection]
  );
  const selected = useBusState(source, direct);
  return (
    <DockSymbol
      kind="select"
      editing={context.modeId === "editing"}
      selected={selected}
      color={color}
    />
  );
};
export const workspaceDockAppearance = (theme: RelayTheme): DockAppearance => ({
  surface: theme.navigationSurface,
  foreground: theme.navigationForeground,
  selectedSurface: theme.navigationSelectedSurface,
  selectedForeground: theme.navigationSelectedForeground,
  border: theme.navigationBorder,
  shadow: theme.navigationShadow,
});
