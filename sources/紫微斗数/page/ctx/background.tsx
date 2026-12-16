import { createContext, useObservable } from "scripting";

export const BackgroundContext = createContext<Observable<number>>();

export function BackgroundProvider({ children }: { children: JSX.Element }) {
  const value = useObservable<number>(0);
  return <BackgroundContext.Provider value={value}>{children}</BackgroundContext.Provider>;
}
