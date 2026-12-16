import { Image, Script, Path, Link } from "scripting";
import { data } from "../pages/index";
import { currentType } from "../pages/index";

const { addr } = data.emby;

export function IconView() {
    const iconSize = 24;

    let path = "";
    let url = "";

    switch (currentType) {
        case "豆瓣":
            path = "douban.png";
            url = "https://movie.douban.com/cinema/nowplaying";
            break;
        case "Trakt":
            path = "trakt.png";
            url = "https://trakt.tv/movies/trending";
            break;
        case "Emby":
            path = "emby.png";
            url = addr;
            break;
        case "JavBus":
            path = "javbus.jpg";
            url = "https://www.javbus.com";
            break;
        case "MissAV":
            path = "missav.png";
            url = "https://missav.ai";
            break;
        default:
            path = "example.png";
            url = "https://www.example.com";
            break;
    }

    return (
        <Link url={url} buttonStyle={"plain"}>
            <Image
                filePath={Path.join(Script.directory, `image/${path}`)}
                frame={{ width: iconSize, height: iconSize }}
                resizable
                clipShape={{
                    type: "rect",
                    cornerRadius: 4,
                }}
            />
        </Link>
    );
}
