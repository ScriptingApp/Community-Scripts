import { Path } from "scripting";

class Share {
  private server = new HttpServer();
  private cashePath = Path.join(FileManager.temporaryDirectory, "current");
  private zipPath = Path.join(FileManager.temporaryDirectory, "scripting.zip");
  ip = Device.networkInterfaces()?.en0?.filter((i) => i.family === "IPv4")[0].address;
  async getLink(paths: string[]) {
    this.server.start();
    if (paths.length === 1) {
      // raw
      this.server.registerFile(Path.basename(paths[0]), paths[0]);
      return `http://${this.ip}:${this.server.port}/${encodeURIComponent(Path.basename(paths[0]))}`;
    } else {
      // zip
      if (await FileManager.exists(this.cashePath)) await FileManager.remove(this.cashePath);
      await FileManager.createDirectory(this.cashePath, true);
      await Promise.all(
        paths.map((p) => FileManager.copyFile(p, Path.join(this.cashePath, Path.basename(p)))),
      );

      if (await FileManager.exists(this.zipPath)) await FileManager.remove(this.zipPath);
      await FileManager.zip(this.cashePath, this.zipPath);
      this.server.registerFile(Path.basename(this.zipPath), this.zipPath);
      return `http://${this.ip}:${this.server.port}/${encodeURIComponent(Path.basename(this.zipPath))}`;
    }
  }
}

export const share = new Share();
