import {
  VStack,
  HStack,
  Text,
  Button,
  Picker,
  DatePicker,
  useContext,
  Navigation,
  useEffect,
  Toolbar,
  ToolbarItem,
} from "scripting";
import { DataContext } from "./ctx/data";
import { ProfileView } from "./profile";
import { iztro } from "../util/iztro";
import { getShichen } from "../util/format";
import { DateContext, DateProvider } from "./ctx/date";
import { GenderContext, GenderProvider } from "./ctx/gender";

export function MessageBaziView() {
  const data = useContext(DataContext);
  return (
    <VStack>
      <Text fontWeight={"semibold"} font={"title2"} foregroundStyle="secondaryLabel">
        {data.value.fiveElementsClass}
      </Text>
      <Text foregroundStyle="secondaryLabel" padding={{ top: 2 }}>
        {data.value.chineseDate}
      </Text>
    </VStack>
  );
}

export function MessagePickerView() {
  return (
    <DateProvider>
      <GenderProvider>
        <PickerLayout />
      </GenderProvider>
    </DateProvider>
  );
}

function PickerLayout() {
  return (
    <HStack
      toolbar={
        <Toolbar>
          <ToolbarItem placement={"topBarTrailing"}>
            <ProfileButton />
          </ToolbarItem>
        </Toolbar>
      }>
      <DatePickerComp />
      <GenderPickerComp />
    </HStack>
  );
}

function ProfileButton() {
  const data = useContext(DataContext);
  const genderContext = useContext(GenderContext);
  const dateContext = useContext(DateContext);

  return (
    <Button
      title="档案"
      systemImage="list.bullet"
      action={() => {
        Navigation.present({
          element: <ProfileView />,
        }).then(({ gender, date }) => {
          // 性别变化
          const genderChanged = gender !== iztro.gender;
          if (genderChanged) genderContext.setValue((iztro.gender = gender));
          // 时间变化
          const newDate = new Date(date);
          const oldDate = iztro.date;
          if (iztro.date !== date) dateContext.setValue((iztro.date = newDate));
          if (
            genderChanged ||
            oldDate.toDateString() !== newDate.toDateString() ||
            getShichen(newDate.getHours()) !== getShichen(oldDate.getHours())
          ) {
            data.setValue((iztro.data = iztro.bySolar(date, gender))); // 数据变化
          }
        });
      }}
    />
  );
}

function DatePickerComp() {
  const data = useContext(DataContext);
  const date = useContext(DateContext);

  useEffect(() => {
    const newDate = new Date(date.value);
    const oldDate = new Date(iztro.date);
    iztro.date = date.value;
    if (
      newDate.toDateString() !== oldDate.toDateString() ||
      getShichen(newDate.getHours()) !== getShichen(oldDate.getHours())
    ) {
      data.setValue((iztro.data = iztro.bySolar(date.value.getTime(), iztro.gender)));
    }
  }, [date.value]);

  return (
    <DatePicker
      title="个人信息"
      fontWeight="medium"
      foregroundStyle="secondaryLabel"
      datePickerStyle="compact"
      value={date}
      displayedComponents={["date", "hourAndMinute"]}
    />
  );
}

function GenderPickerComp() {
  const data = useContext(DataContext);
  const gender = useContext(GenderContext);

  useEffect(() => {
    iztro.gender = gender.value;
    data.setValue((iztro.data = iztro.bySolar(iztro.date.getTime(), gender.value)));
  }, [gender.value]);

  return (
    <Picker
      title="性别"
      buttonStyle="bordered"
      buttonBorderShape="capsule"
      pickerStyle="menu"
      value={gender}>
      <Text tag="男">男</Text>
      <Text tag="女">女</Text>
    </Picker>
  );
}
