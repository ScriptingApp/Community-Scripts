import {
  List,
  Text,
  NavigationStack,
  Navigation,
  Button,
  Section,
  useState,
  HStack,
  Spacer,
  Image,
  Picker,
  createContext,
  useSelector,
  useEffect,
} from "scripting";
import { ProfileProp, readProfile, writeProfile } from "../util/storage";

let globalProfile: ProfileProp = readProfile() || {
  operations: [
    { label: "加", enabled: true },
    { label: "减", enabled: true },
    { label: "乘", enabled: false },
    { label: "除", enabled: false },
  ],
  digits: [
    { label: "1", value: 1 },
    { label: "2", value: 2 },
  ],
};

export function View() {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack>
      <List
        navigationTitle={"设置"}
        toolbar={{
          topBarLeading: [
            <Button title={"关闭"} systemImage={"xmark"} action={dismiss} />,
          ],
          topBarTrailing: [
            <Button
              title={"保存"}
              systemImage={"checkmark"}
              action={() => {
                // console.log(globalProfile);
                writeProfile(globalProfile);
                dismiss();
              }}
            />,
          ],
        }}>
        <SettingProvider>
          <StackView />
        </SettingProvider>
      </List>
    </NavigationStack>
  );
}

// --- Context --- //

const SettingContext = createContext<{
  profile: ProfileProp;
  setProfile: (
    profile: ProfileProp | ((prev: ProfileProp) => ProfileProp)
  ) => void;
}>();

function SettingProvider({ children }: { children: JSX.Element }) {
  const [profile, setProfile] = useState<ProfileProp>(globalProfile);

  useEffect(() => {
    globalProfile = profile;
  }, [profile]);

  return (
    <SettingContext.Provider value={{ profile, setProfile }}>
      {children}
    </SettingContext.Provider>
  );
}

function StackView() {
  return (
    <>
      <Section title="符号">
        <OpsView />
      </Section>
      <Section title="位数">
        <DigitView />
      </Section>
    </>
  );
}

function OpsView() {
  const operationsLength = useSelector(
    SettingContext,
    (ctx) => ctx.profile.operations.length
  );

  return (
    <>
      {[...Array(operationsLength).keys()].map((index) => (
        <OpsItemView index={index} />
      ))}
    </>
  );
}

function OpsItemView({ index }: { index: number }) {
  const { label, enabled, setProfile } = useSelector(SettingContext, (ctx) => ({
    label: ctx.profile.operations[index].label,
    enabled: ctx.profile.operations[index].enabled,
    setProfile: ctx.setProfile,
  }));

  if (enabled) {
    return (
      <Button
        buttonStyle={"plain"}
        action={() =>
          setProfile((prev) => ({
            ...prev,
            operations: [
              ...prev.operations.slice(0, index),
              { ...prev.operations[index], enabled: false },
              ...prev.operations.slice(index + 1),
            ],
          }))
        }>
        <HStack contentShape={"rect"}>
          <Text>{label}</Text>
          <Spacer />
          <Image
            systemName={"checkmark"}
            foregroundStyle={"accentColor"}
            fontWeight={"medium"}
          />
        </HStack>
      </Button>
    );
  } else {
    return (
      <Button
        buttonStyle={"plain"}
        action={() =>
          setProfile((prev) => ({
            ...prev,
            operations: [
              ...prev.operations.slice(0, index),
              { ...prev.operations[index], enabled: true },
              ...prev.operations.slice(index + 1),
            ],
          }))
        }>
        <HStack contentShape={"rect"}>
          <Text>{label}</Text>
          <Spacer />
        </HStack>
      </Button>
    );
  }
}

function DigitView() {
  const digitsLength = useSelector(
    SettingContext,
    (ctx) => ctx.profile.digits.length
  );
  return (
    <>
      {[...Array(digitsLength).keys()].map((index) => (
        <DigitItemView index={index} />
      ))}
    </>
  );
}
function DigitItemView({ index }: { index: number }) {
  const { value, label, setProfile } = useSelector(SettingContext, (ctx) => ({
    value: ctx.profile.digits[index].value,
    label: ctx.profile.digits[index].label,
    setProfile: ctx.setProfile,
  }));

  return (
    <Picker
      title={label}
      value={value}
      onChanged={(val: number) => {
        setProfile((prev) => ({
          ...prev,
          digits: [
            ...prev.digits.slice(0, index),
            { ...prev.digits[index], value: val },
            ...prev.digits.slice(index + 1),
          ],
        }));
      }}>
      {[...Array(5).keys()].map((i) => (
        <Text key={i} tag={i}>
          {String(i + 1)}
        </Text>
      ))}
    </Picker>
  );
}
