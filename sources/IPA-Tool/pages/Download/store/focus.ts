import { createGlobalState } from "../../../modules/createGlobalStateUtils"

export const downloadFocus = createGlobalState(
  (_: { target: string }, target: string) => ({ target }),
  { target: "" },
)
