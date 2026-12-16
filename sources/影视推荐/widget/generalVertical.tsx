import { HStack, Spacer, VStack, Text, Image, Link } from "scripting";
import { IconView } from "../component/icon";

export function View({ data }: { data: { imageUrl?: string; openUrl: string; imagePath?: string }[] }) {
    return (
        <HStack padding>
            {data.map((item) => {
                return (
                    <Link url={item.openUrl} buttonStyle={"plain"}>
                        {item.imageUrl ? (
                            <Image
                                // scaleToFit
                                aspectRatio={{
                                    value: 2 / 3,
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
                                    value: 2 / 3,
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

            <Spacer />

            <VStack>
                <IconView />
                <Spacer />
                <Text bold font={12} frame={{ width: 24 }} foregroundStyle={"secondaryLabel"}>
                    今日推荐
                </Text>
            </VStack>
        </HStack>
    );
}
