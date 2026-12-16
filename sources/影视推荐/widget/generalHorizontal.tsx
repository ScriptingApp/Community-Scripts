import { HStack, Spacer, VStack, Text, Image, Link } from "scripting";
import { IconView } from "../component/icon";

export function View({ data }: { data: { imageUrl?: string; openUrl: string; imagePath?: string }[] }) {
    // const ratio = data.length === 3 ? 4 / 3 : 16 / 11;
    const ratio = 1.414;

    return (
        <VStack padding>
            <HStack>
                <Text bold font={12} frame={{ width: 24 }} foregroundStyle={"secondaryLabel"}>
                    今日推荐
                </Text>
                <Spacer />
                <IconView />
            </HStack>

            <Spacer />

            <HStack>
                {data.map((item) => {
                    return (
                        <Link url={item.openUrl} buttonStyle={"plain"}>
                            {item.imageUrl ? (
                                <Image
                                    // scaleToFit
                                    aspectRatio={{
                                        value: ratio,
                                        contentMode: "fit",
                                    }}
                                    clipShape={{
                                        type: "rect",
                                        cornerRadius: 8,
                                        style: "continuous",
                                    }}
                                    widgetAccentedRenderingMode="fullColor"
                                    resizable
                                    imageUrl={item.imageUrl ?? ""}
                                />
                            ) : (
                                <Image
                                    // scaleToFit
                                    aspectRatio={{
                                        value: ratio,
                                        contentMode: "fit",
                                    }}
                                    clipShape={{
                                        type: "rect",
                                        cornerRadius: 8,
                                        style: "continuous",
                                    }}
                                    widgetAccentedRenderingMode="fullColor"
                                    resizable
                                    filePath={item.imagePath ?? ""}
                                />
                            )}
                        </Link>
                    );
                })}
            </HStack>
        </VStack>
    );
}
