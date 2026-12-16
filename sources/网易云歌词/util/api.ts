import { fetch } from "scripting";

export async function getLyrics() {
    const url = "https://music.163.com/api/music/growth/channel/widgets/heart/beat/get?contentType=2";
    const res = await fetch(url);
    const data = await res.json();
    return data;
}
