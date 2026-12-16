import { fetch, Script, Path } from "scripting";

export async function getJavBusTrending(length: number): Promise<any> {
    const response = await fetch("https://gitlab.com/Nicked639/javrev/raw/master/RecBot");
    const result = await response.json();
    return await Promise.all(
        result.slice(0, length).map(async (item: any, index: number) => {
            const path = await setJavBusImage(item.src, item.link, index);
            const openUrl = item.link;
            return {
                openUrl,
                imagePath: path,
            };
        })
    );
}

async function setJavBusImage(url: string, referer: string, index: number): Promise<any> {
    const response = await fetch(url, {
        method: "GET",
        headers: {
            referer: referer,
        },
    });
    const data = await response.bytes();
    const folderName = "javbus";
    const rootPath = Path.join(Script.directory, "image", folderName);

    if (!(await FileManager.exists(rootPath))) {
        await FileManager.createDirectory(rootPath);
    }

    const path = Path.join(rootPath, index.toString());
    await FileManager.writeAsBytes(path, data);
    return path;
}
