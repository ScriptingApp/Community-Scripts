import { createContext, useObservable } from "scripting";
import { iztro } from "../../util/iztro";

export const DateContext = createContext<Observable<Date>>();

export function DateProvider({ children }: { children: any }) {
  const value = useObservable<Date>(new Date(iztro.date));
  return <DateContext.Provider value={value}>{children}</DateContext.Provider>;
}
