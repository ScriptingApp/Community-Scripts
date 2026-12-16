// 仅原生 URLSession 负责传输；不在 JS 内逐块复制镜像，也不放宽 TLS 校验。
export const downloadImageFile = (url: string, destination: string, size: number, stop: () => boolean, progress: (completed: number, total: number) => void): Promise<void> => new Promise((resolve, reject) => {
  if (stop()) return reject(new Error("操作已取消"))
  const task = BackgroundURLSession.startDownload({ url, destination })
  let settled = false, lastProgress = Date.now(), lastBytes = 0, lastReport = 0
  const finish = (error?: Error): void => {
    if (settled) return
    settled = true
    clearInterval(timer)
    task.onProgress = undefined
    task.onFinishDownload = undefined
    task.onComplete = undefined
    if (error) { task.cancel(); reject(error) } else resolve()
  }
  const timer = setInterval(() => {
    if (stop()) finish(new Error("操作已取消"))
    else if (Date.now() - lastProgress > 45000) finish(new Error("下载连接超时"))
  }, 100)
  task.onProgress = details => {
    if (settled) return
    if (details.totalBytesWritten > lastBytes) lastProgress = Date.now()
    lastBytes = details.totalBytesWritten
    if (lastBytes > size) return finish(new Error("下载文件长度超限"))
    if (Date.now() - lastReport >= 100 || lastBytes === size) {
      lastReport = Date.now()
      progress(Math.min(lastBytes, size), size)
    }
  }
  task.onFinishDownload = (error, details) => {
    if (settled) return
    if (error) finish(error)
    else if (!details.destination) finish(new Error("下载未写入目标文件"))
    else { progress(size, size); finish() }
  }
  task.onComplete = error => { if (error) finish(error) }
  task.resume()
})
