import { fetch } from "scripting";

export async function getDoubanTrending(length: number): Promise<any> {
    const response = await fetch("https://m.douban.com/rexxar/api/v2/subject_collection/movie_showing/items?start=0&count=50&updated_at=&items_only=1&for_mobile=1", {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            Host: "m.douban.com",
            Referer: "https://m.douban.com/subject_collection/movie_hot_gaia",
        },
    });

    const { subject_collection_items } = await response.json();

    return subject_collection_items.slice(0, length).map((item: any) => ({
        imageUrl: item.cover.url,
        openUrl: item.url,
    }));
}
