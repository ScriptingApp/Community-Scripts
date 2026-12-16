import { fetch } from "scripting";
import { formatHeader } from "./format";

export class API {
  constructor(private url: string) {}

  total: number = 0;
  expire: number = 0;
  upload: number = 0;
  download: number = 0;
  title: string = "";

  async fetchData() {
    const response = await fetch(this.url, {
      method: "HEAD",
      headers: { "User-Agent": "clash" },
      timeout: 5000,
    });

    if (!response.ok || response.status !== 200) {
      throw new Error(response.status.toString());
    }

    const content = response.headers.get("content-disposition");
    if (content) {
      const disposition = formatHeader(content || "");
      const filename = decodeURIComponent(disposition.filename);
      const title = filename.replace(/"/g, "").split(".")[0];
      this.title = title;
    } else {
      this.title = "Airport";
    }

    const data = response.headers.get("subscription-userinfo");
    if (!data)
      throw new Error(data ? "流量信息数据为空" : "链接响应头不带有流量信息");

    const info = formatHeader(data);

    this.total = Number(info.total) || 0;
    this.expire = Number(info.expire) || 0;
    this.upload = Number(info.upload) || 0;
    this.download = Number(info.download) || 0;
  }
}
