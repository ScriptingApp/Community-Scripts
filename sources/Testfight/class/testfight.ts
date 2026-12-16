import { fetch } from "scripting";
import { parseHTML } from "../module/linkedom";

type TFItem = {
  id: string;
  title: string;
  icon: string;
  status: boolean;
  enabled: boolean;
};

class Testfight {
  private KEY = "testflight";
  list: TFItem[] = Storage.get(this.KEY) || [];

  save() {
    Storage.set(this.KEY, this.list);
  }

  async status(id: string) {
    const { document } = parseHTML(
      await fetch(`https://testflight.apple.com/join/${id}`, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
          "Accept-Language": "en-US;q=0.9",
        },
      }).then((r) => r.text())
    );

    const status = document.querySelector(".beta-status");
    return {
      title: document.title.slice(9, -26),
      status: status?.textContent?.trim().includes("TestFlight"),
      icon: status?.querySelector(".app-icon.ios")?.style.backgroundImage.slice(4, -1),
    };
  }
}

export const tf = new Testfight();
