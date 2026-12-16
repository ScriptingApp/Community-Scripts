import { fetch } from "scripting";

type MusicProvider = "livepoo" | "migu" | "qqmp3" | "qq" | "bugu" | "gequhai" | "gequbao";

class Music {
  base = "https://coco-downloader.vercel.app";

  async search(query: string, provider: MusicProvider | "all" = "all") {
    return await fetch(`${this.base}/api/search?q=${query}&provider=${provider}`).then((r) =>
      r.json(),
    );
  }

  async download(id: number, provider: MusicProvider, filename: string) {
    return await fetch(
      `${this.base}/api/download?id=${id}&provider=${provider}&filename=${encodeURIComponent(filename)}`,
    ).then((r) => r.bytes());
  }
}

export const music = new Music();
