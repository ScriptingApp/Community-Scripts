import { Widget, Text } from "scripting";
import { currentType } from "./pages/index";

import { getTraktTrending } from "./util/trakt";
import { getDoubanTrending } from "./util/douban";
import { getEmbyTrending } from "./util/emby";
import { getJavBusTrending } from "./util/javbus";
import { getMissAVTrending } from "./util/missav";

import { View as VerticalView } from "./widget/generalVertical";
import { View as HorizontalView } from "./widget/generalHorizontal";
// import { View as MediumView } from "./widget/mediumVertical";
// import { View as LargeView } from "./widget/large";

(async () => {
    switch (Widget.family) {
        case "systemSmall": {
            const result = await getTrending(1);
            switch (currentType) {
                case "MissAV":
                    Widget.present(<HorizontalView data={result} />);
                    break;
                default:
                    Widget.present(<VerticalView data={result} />);
                    break;
            }
            break;
        }
        case "systemMedium": {
            const result = await getTrending(3);
            switch (currentType) {
                case "MissAV":
                    Widget.present(<HorizontalView data={result} />);
                    break;
                default:
                    Widget.present(<VerticalView data={result} />);
                    break;
            }
            break;
        }
        // case "systemLarge": {}
        // case "systemExtraLarge": {}
        // case "accessoryCircular": {}
        // case "accessoryRectangular": {}
        // case "accessoryInline": {}
        default:
            throw new Error("未适配");
    }
})().catch((e) => {
    console.log(e);
    Widget.present(<Text>{String(e)}</Text>);
});

async function getTrending(length: number): Promise<{ imageUrl: string; openUrl: string }[]> {
    if (currentType === "Trakt") {
        return await getTraktTrending(length);
    } else if (currentType === "豆瓣") {
        return await getDoubanTrending(length);
    } else if (currentType === "Emby") {
        return await getEmbyTrending(length);
    } else if (currentType === "JavBus") {
        return await getJavBusTrending(length);
    } else if (currentType === "MissAV") {
        return await getMissAVTrending(length);
    }
    return [];
}
