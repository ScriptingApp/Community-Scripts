import { fetch } from "scripting";

class GitHub {
  private KEY = "setting";
  Local_Path = ""; // 本地文件路径

  TOKEN = "";
  OWNER = "";
  REPO = "";
  PATH = "";

  constructor() {
    Object.assign(this, Storage.get(this.KEY));
  }

  save() {
    const { KEY, Local_Path, ...data } = this;
    Storage.set(this.KEY, data);
  }

  getShareURL() {
    const sourceUrl = `https://github.com/${this.OWNER}/${this.REPO}/raw/refs/heads/main/${this.PATH}`;
    return "https://scripting.fun/import_scripts?urls=" + encodeURIComponent(`["${sourceUrl}"]`);
  }

  getImportSeheme() {
    const sourceUrl = `https://github.com/${this.OWNER}/${this.REPO}/raw/refs/heads/main/${this.PATH}`;
    return "scripting://import_scripts?urls=" + encodeURIComponent(`["${sourceUrl}"]`);
  }

  async upload(path: string, data: Data) {
    this.PATH = path;
    const { status } = await this.UPLOAD(data);
    if (status) {
      const { sha } = await this.INFO();
      const { message } = await this.UPLOAD(data, sha);
      if (message) throw new Error(message);
    }
  }

  private async INFO() {
    return await fetch(
      `https://api.github.com/repos/${this.OWNER}/${this.REPO}/contents/${this.PATH}`,
      {
        headers: {
          Authorization: `Bearer ${this.TOKEN}`,
        },
      }
    ).then((r) => r.json());
  }

  private async UPLOAD(data: Data, sha?: string) {
    const body: any = {
      message: "upload: " + this.PATH,
      content: data.toBase64String(),
    };
    if (sha) body.sha = sha;
    return await fetch(
      `https://api.github.com/repos/${this.OWNER}/${this.REPO}/contents/${this.PATH}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${this.TOKEN}`,
        },
        body: JSON.stringify(body),
      }
    ).then((r) => r.json());
  }
}

export const github = new GitHub();
