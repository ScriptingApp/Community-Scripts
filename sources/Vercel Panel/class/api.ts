import { fetch } from "scripting";

class API {
  private KEY = "setting";
  private base = "https://vercel.com";

  team = "";
  token = "";

  data: any = {};

  constructor() {
    Object.assign(this, Storage.get(this.KEY));
  }

  async save() {
    return Storage.set(this.KEY, {
      team: this.team,
      token: this.token,
    });
  }

  async getUsage() {
    return (this.data = await fetch(`${this.base}/api/usage-summary?teamId=${this.team}`, {
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.token}`,
      },
    }).then((r) => r.json()));
  }
}

export const api = new API();
