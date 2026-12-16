import { Path, Script } from "scripting";

class FFMPEG {
  private wv = new WebViewController();

  async init() {
    const server = new HttpServer();
    const script = await FileManager.readAsString(Path.join(Script.directory, "util/ffmpeg.js"));
    server.registerHandler("/index", () => {
      return HttpResponse.raw(200, "OK", {
        headers: {
          "Cross-Origin-Opener-Policy": "same-origin",
          "Cross-Origin-Embedder-Policy": "require-corp",
        },
        body: Data.fromRawString(`<script type="module">${script}</script>`)!,
      });
    });

    server.start();
    await this.wv.addScriptMessageHandler("ffmpeg", (log: string | undefined) => {
      const progress = Number(log);
      if (progress === 1) {
        console.clear();
        console.log("✅ 转换完毕");
      } else if (progress > 0 && progress < 1) {
        console.clear();
        console.log((100 * progress).toFixed(2) + "%");
      }
    });
    await this.wv.loadURL(`http://localhost:${server.port}/index`);
    server.stop();
  }

  async transcode(path: string, output: string, isCopy: boolean) {
    let file: Data | undefined;
    const server = new HttpServer();
    const data = await FileManager.readAsData(path);
    server.registerHandler("/intput", () => {
      return HttpResponse.raw(200, "OK", { body: data });
    });
    server.registerHandler("/upload", (req) => {
      file = req.body;
      return HttpResponse.ok(HttpResponseBody.text("success"));
    });
    server.start();

    // keep alive
    const keepAlive = async () => {
      this.wv.evaluateJavaScript("");
      setTimeout(keepAlive, 1000);
    };
    keepAlive();

    // run
    const ext = Path.extname(path);
    await this.wv.evaluateJavaScript(`
      async function run() {
        if (!ffmpeg.isLoaded()) await ffmpeg.load();
        ffmpeg.FS("writeFile", '${ext}', await fetchFile('http://localhost:${server.port}/intput'));
        await ffmpeg.run("-i", '${ext}', ${isCopy ? `"-c:v", "copy",` : ""} '${output}');
        await fetch('http://localhost:${server.port}/upload', {
          method: "POST",
          body: ffmpeg.FS("readFile", '${output}').buffer,
        });
      }

      return run();
    `);
    server.stop();
    return file;
  }

  async compose(videoPath: string, audioPath: string, output: string) {
    let file: Data | undefined;
    const server = new HttpServer();
    const videoData = await FileManager.readAsData(videoPath);
    server.registerHandler("/intputVideo", () => {
      return HttpResponse.raw(200, "OK", { body: videoData });
    });
    const audioData = await FileManager.readAsData(audioPath);
    server.registerHandler("/intputAudio", () => {
      return HttpResponse.raw(200, "OK", { body: audioData });
    });
    server.registerHandler("/upload", (req) => {
      file = req.body;
      return HttpResponse.ok(HttpResponseBody.text("success"));
    });
    server.start();

    // keep alive
    const keepAlive = async () => {
      this.wv.evaluateJavaScript("");
      setTimeout(keepAlive, 1000);
    };
    keepAlive();

    // run
    const videoExt = Path.extname(videoPath);
    const audioExt = Path.extname(audioPath);
    await this.wv.evaluateJavaScript(`
      async function run() {
        if (!ffmpeg.isLoaded()) await ffmpeg.load();
        ffmpeg.FS("writeFile", '${videoExt}', await fetchFile('http://localhost:${server.port}/intputVideo'));
        ffmpeg.FS("writeFile", '${audioExt}', await fetchFile('http://localhost:${server.port}/intputAudio'));
        await ffmpeg.run(
          "-i",
          "${videoExt}",
          "-i",
          "${audioExt}",
          "-map",
          "0:v",
          "-map",
          "1:a",
          "-c:v",
          "copy",
          "${output}"
        );
        await fetch('http://localhost:${server.port}/upload', {
          method: "POST",
          body: ffmpeg.FS("readFile", '${output}').buffer,
        });
      }

      return run();
    `);
    server.stop();
    return file;
  }
}

export const ffmpeg = new FFMPEG();
