import { List, Section, Picker, Text, Button, Toggle, useState, Navigation, TextField, NavigationStack } from "scripting";

type Data = {
    source: string;
    current: number;
    isCarousel: boolean;
    isAdult: boolean;
    emby: EmbyData;
};

type EmbyData = {
    addr: string;
    key: string;
};

const storageKey = "MovieTrendingSetting";

const sourcesList = ["豆瓣", "Trakt", "Emby", "JavBus", "MissAV"];

export function setData(data: Data) {
    Storage.set(storageKey, data);
}

export const data = (Storage.get(storageKey) ?? {
    source: sourcesList[0],
    current: 0,
    isCarousel: false,
    isAdult: false,
    emby: {
        addr: "",
        key: "",
    },
}) as Data;

export const sources = getSources(data.isAdult);
function getSources(isAdult: boolean) {
    return isAdult ? sourcesList : sourcesList.slice(0, 3);
    // return sourcesList;
}

export const currentType = getCurrentType();
function getCurrentType(): string {
    if (data?.isCarousel) {
        let nextIndex;
        const currentIndex = data.current || 0;
        if (currentIndex === 1 && (data.emby.addr === "" || data.emby.key === "")) {
            // 跳过 Emby
            nextIndex = 3 % sources.length;
        } else {
            nextIndex = (currentIndex + 1) % sources.length;
        }
        setData({ ...data, current: nextIndex });
        return sources[nextIndex];
    } else {
        return data.source;
    }
}

export function View() {
    const dismiss = Navigation.useDismiss();

    const [settingValue, setSettingValue] = useState<Data>(data);

    return (
        <NavigationStack>
            <List
                navigationTitle={"设置"}
                toolbar={{
                    topBarTrailing: [
                        <Button
                            title="保存"
                            action={() => {
                                setData(settingValue);
                                dismiss();
                            }}
                        />,
                    ],
                }}>
                <Section
                    header={<Text>功能</Text>}
                    // footer={<Text>成人内容来源：JavBus, MissAV</Text>}
                >
                    <Toggle
                        title="轮播开关"
                        // labelsHidden
                        value={settingValue.isCarousel}
                        onChanged={(val: boolean) => {
                            const newData = {
                                ...settingValue,
                                isCarousel: val,
                            };
                            setSettingValue(newData);
                        }}
                    />
                    <Toggle
                        title="显示成人内容"
                        // labelsHidden
                        value={settingValue.isAdult}
                        onChanged={(val: boolean) => {
                            const selectedSource = settingValue.source;
                            let newData;
                            if (settingValue.isAdult && (selectedSource === "JavBus" || selectedSource === "MissAV")) {
                                newData = {
                                    ...settingValue,
                                    source: sourcesList[0],
                                    isAdult: val,
                                };
                            } else {
                                newData = {
                                    ...settingValue,
                                    isAdult: val,
                                };
                            }
                            setSettingValue(newData);
                        }}
                    />
                </Section>

                <Section title="电影推荐">
                    <Picker
                        title="来源选择"
                        labelsHidden
                        disabled={settingValue.isCarousel}
                        value={settingValue.source}
                        onChanged={(newValue: string) => {
                            const newData = {
                                ...settingValue,
                                source: newValue,
                            };
                            setSettingValue(newData);
                        }}
                        pickerStyle="inline">
                        {sourcesList.slice(0, 3).map((item) => (
                            <Text key={item} tag={item}>
                                {item}
                            </Text>
                        ))}
                    </Picker>
                </Section>

                {!settingValue.isAdult ? null : (
                    <Section title="成人内容">
                        <Picker
                            title="来源选择"
                            labelsHidden
                            disabled={settingValue.isCarousel}
                            value={settingValue.source}
                            onChanged={(newValue: string) => {
                                const newData = {
                                    ...settingValue,
                                    source: newValue,
                                };
                                setSettingValue(newData);
                            }}
                            pickerStyle="inline">
                            {sourcesList.slice(3, 5).map((item) => (
                                <Text key={item} tag={item}>
                                    {item}
                                </Text>
                            ))}
                        </Picker>
                    </Section>
                )}

                {settingValue.source === "Emby" ? (
                    <Section title="配置项目">
                        <EmbyConfig
                            init={settingValue.emby}
                            onConfirm={(val) => {
                                setSettingValue({
                                    ...settingValue,
                                    emby: val,
                                });
                            }}
                        />
                    </Section>
                ) : null}
            </List>
        </NavigationStack>
    );
}

function EmbyConfig({ init, onConfirm }: { init: EmbyData; onConfirm: (data: EmbyData) => void }) {
    const [addr, setAddr] = useState(init.addr);
    const [key, setKey] = useState(init.key);

    return (
        <>
            <TextField
                title="Emby 服务器地址"
                value={addr}
                onChanged={setAddr}
                onSubmit={{
                    triggers: "text",
                    action: () => {
                        onConfirm({
                            addr,
                            key,
                        });
                    },
                }}
            />
            <TextField
                title="Emby API Key"
                value={key}
                onChanged={setKey}
                onSubmit={{
                    triggers: "text",
                    action: () => {
                        onConfirm({
                            addr,
                            key,
                        });
                    },
                }}
            />
        </>
    );
}
