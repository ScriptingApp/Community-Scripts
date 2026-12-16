import {
  createContext,
  useObservable,
  DiscreteSymbolEffect,
  Font,
  FontWeight,
  SymbolVariants,
} from "scripting";

type Props = {
  effect: DiscreteSymbolEffect;
  font: Font;
  fontWeight: FontWeight;
  variant: SymbolVariants;
};

export const GlobalContext = createContext<Observable<Props>>();

export function GlobalProvider({ children }: { children: JSX.Element }) {
  const value = useObservable<Props>({
    effect: "bounce",
    font: "body",
    fontWeight: "regular",
    variant: "none",
  });

  return <GlobalContext.Provider value={value}>{children}</GlobalContext.Provider>;
}
