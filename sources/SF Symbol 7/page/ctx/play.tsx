import { createContext, useObservable, Button, Image, useContext } from "scripting";

export const PlayContext = createContext<Observable<boolean>>();

export function PlayProvider({ children }: { children: JSX.Element }) {
  const value = useObservable<boolean>(false);
  return <PlayContext.Provider value={value}>{children}</PlayContext.Provider>;
}

export function PlayButtonView() {
  const v = useContext(PlayContext);
  return (
    <Button action={() => v.setValue(!v.value)}>
      <Image systemName={"play"} font={"headline"} />
    </Button>
  );
}
