import { createFFmpeg, fetchFile } from "https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.11.6/+esm";

window.ffmpeg = createFFmpeg();
window.fetchFile = fetchFile;

ffmpeg.setProgress(({ ratio }) => {
  window.webkit.messageHandlers.ffmpeg?.postMessage?.(ratio);
});
