import { createContext, useState, Button, Image, useContext } from "scripting";

export const PlayContext = createContext<{
  value: boolean;
  setValue: (value: boolean) => void;
}>();

export function PlayProvider({ children }: { children: JSX.Element }) {
  const [value, setValue] = useState<boolean>(false);
  return (
    <PlayContext.Provider
      value={{
        value,
        setValue: (value: boolean) => {
          setValue(value);
        },
      }}>
      {children}
    </PlayContext.Provider>
  );
}

export function PlayButtonView() {
  const { value, setValue } = useContext(PlayContext);

  return (
    <Button action={() => setValue(!value)}>
      <Image font={"callout"} systemName={"play"} />
    </Button>
  );
}
