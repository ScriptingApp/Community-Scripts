import { fetch } from "scripting";

import { data } from "../pages/index";
const { addr, key } = data.emby;

export async function getEmbyTrending(length: number): Promise<any> {
    const userid = await getUserid();

    const response = await fetch(addr + `/Users/${userid}/Items/Latest`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "X-Emby-Token": key,
        },
    });
    const result = await response.json();

    return result.slice(0, length).map((item: any) => {
        const imageUrl = getEmbyImageUrl(item.Id);
        const openUrl = getEmbyOpenUrl(item.Id, item.ServerId);
        return {
            imageUrl: imageUrl,
            openUrl: openUrl,
        };
    });
}

async function getUserid(): Promise<any> {
    const { addr, key } = data.emby;

    const response = await fetch(addr + "/Users/Public", {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "X-Emby-Token": key,
        },
    });

    const result = await response.json();
    return result[0].Id;
}

function getEmbyImageUrl(itemid: string): string {
    return addr + `/Items/${itemid}/Images/Primary?maxWidth=500&quality=90`;
}

function getEmbyOpenUrl(itemid: string, serverid: string): string {
    return addr + `/web/index.html#!/item?id=${itemid}&serverId=${serverid}`;
}
