import {
  Navigation,
  NavigationStack,
  Button,
  HStack,
  Spacer,
  Text,
  List,
  Image,
  useObservable,
} from "scripting";
import { EditView } from "./edit";
import { iztro } from "../util/iztro";
import { history } from "../util/history";
import { formatDate } from "../util/format";

export function ProfileView() {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack>
      <StackView
        navigationTitle="档案"
        toolbar={{
          topBarLeading: [<Button title={"关闭"} systemImage={"xmark"} action={dismiss} />],
        }}
      />
    </NavigationStack>
  );
}

function StackView() {
  const dismiss = Navigation.useDismiss();
  const profile = useObservable(history.value);
  return (
    <List
      toolbar={{
        topBarTrailing: [
          <Button
            title={"添加"}
            systemImage={"plus"}
            action={() => {
              Navigation.present({
                element: <EditView name={""} gender={iztro.gender} date={iztro.date} />,
              }).then((r) => {
                if (!r) return;
                history.value = [...profile.value, r];
                history.save();
                profile.setValue(history.value);
              });
            }}
          />,
        ],
      }}>
      {profile.value.map(({ name, gender, date }, index) => (
        <Button
          buttonStyle={"plain"}
          action={() => dismiss({ date, gender })}
          trailingSwipeActions={{
            allowsFullSwipe: false,
            actions: [
              <Button
                title="删除"
                role="destructive"
                action={() => {
                  history.value = profile.value.filter((_, i) => i !== index);
                  history.save();
                  profile.setValue(history.value);
                }}
              />,
              <Button
                title="编辑"
                tint="accentColor"
                action={() => {
                  Navigation.present({
                    element: <EditView name={name} gender={gender} date={new Date(date)} />,
                  }).then((r) => {
                    if (!r) return;
                    history.value = [...profile.value];
                    history.value[index] = r;
                    history.save();
                    profile.setValue(history.value);
                  });
                }}
              />,
            ],
          }}>
          <HStack>
            <Text>{name}</Text>
            <Spacer />
            <Text monospacedDigit={true} foregroundStyle={"secondaryLabel"}>{`${formatDate(
              new Date(date)
            )} - ${gender}`}</Text>
            <Image
              systemName={"chevron.forward"}
              foregroundStyle={"tertiaryLabel"}
              imageScale={"small"}
            />
          </HStack>
        </Button>
      ))}
    </List>
  );
}
