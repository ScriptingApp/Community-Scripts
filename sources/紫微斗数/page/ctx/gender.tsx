import { createContext, useObservable } from "scripting";
import { iztro } from "../../util/iztro";

export const GenderContext = createContext<Observable<string>>();

export function GenderProvider({ children }: { children: any }) {
  const value = useObservable<string>(iztro.gender);
  return <GenderContext.Provider value={value}>{children}</GenderContext.Provider>;
}
