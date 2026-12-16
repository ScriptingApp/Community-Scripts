import { fetch } from "scripting";

class API {
  private KEY = "setting";
  private base = "https://app.netlify.com";

  team = "";
  token = "";
  all = 300; // Credit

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
    return (this.data = await fetch(
      `${this.base}/access-control/bb-api/api/v1/${this.team}/billing/credit_usage`,
      {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: this.token,
        },
      },
    ).then((r) => r.json()));
  }
}

export const api = new API();
