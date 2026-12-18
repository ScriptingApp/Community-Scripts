import { Rectangle } from "scripting";
import { createGlobalState } from "../../../../modules/createGlobalStateUtils";
import type { MergedItem } from "../../hooks/useDownloadItems";
import type { RSDInstallRequest } from "../../hooks/useRSDInstall";
import InstallSheet from "./index";

type ActiveInstall = { item: MergedItem; request: RSDInstallRequest; presented: boolean };
type Presentation = { active: ActiveInstall | null };

export const createInstallPresentation = () =>
  createGlobalState<Presentation, (state: Presentation, active: ActiveInstall | null) => Presentation>(
    (_state, active) => ({ active }), { active: null },
  );

const selectActive = (state: Presentation) => state.active;
const anchorFrame = { width: 0, height: 0 };

export default function InstallSheetPresenter({ presentation }: {
  presentation: ReturnType<typeof createInstallPresentation>;
}) {
  const active = presentation.useSelector(selectActive);
  return (
    <Rectangle fill="clear" frame={anchorFrame}
      sheet={active ? {
        isPresented: active.presented,
        onChanged: presented => {
          if (!presented) active.request.close();
        },
        content: <InstallSheet item={active.item} request={active.request} />,
      } : undefined}
    />
  );
}
