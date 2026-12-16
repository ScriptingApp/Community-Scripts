import { createContext, useObservable } from "scripting";
import { iztro } from "../../util/iztro";

export const DataContext = createContext<Observable<any>>();

export function DataProvider({ children }: { children: JSX.Element }) {
  const value = useObservable<any>(iztro.data);
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
