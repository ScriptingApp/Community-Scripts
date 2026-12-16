import type { PreparationReport } from "../../rsd/developerImage/progress"
import type { PreparationController } from "../../app/preparation/controller"
import { ensureAppService } from "../../rsd/developerServices"
import { Navigation, Script, Notification, useState, useRef, useEffect } from "scripting"
import { pair, verifyAndSavePairing, pairingInfo, removePairing, withTunnel } from "../../rsd/device"
import { launchThroughTunnel } from "../../rsd/launch"
import { createStateSource } from "../../shared/EventBus"
import { useLoopback } from "./useLoopback"
import { pickPairing, type ImportSource } from "../../rsd/import"
import type { PairingRecord } from "../../rsd/core/pairing"
import { confirmPairingExport, exportPairing } from "../../rsd/export"
import { layoutAnimation, pairingLayoutAnimation } from "../../motion"

import { createRelayAddress, validateRelayAddress } from "../../relay/address"
import { createRunLog, type LogSubscription } from "../../relay/runLog"
import { isPairTask, isImportVisible, type Task, type PairState } from "../../relay/task"

type Operation = () => Promise<void>

const errorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message
  return String(error)
}

export const useRelay = (preparation?: PreparationController) => {
  const dismiss: () => void = Navigation.useDismiss()
  const loopback = useLoopback()
  const [address] = useState(createRelayAddress)
  const [record, setRecord] = useState<ReturnType<typeof pairingInfo>>(pairingInfo)
  const name: string | null = record.name
  const hasPairing: boolean = record.state === "valid"
  const [task, setTask] = useState<Task | null>(null)
  const busy: boolean = task !== null
  const [pairState, setPairState] = useState<PairState>("idle")
  const pairingState: PairState = record.state === "invalid" ? "invalid" : pairState
  const displayPairState: PairState = hasPairing && pairState === "idle" ? "complete" : pairingState
  const [details] = useState(() => createStateSource(false))
  const setDetailsExpanded = details.write
  const [runLog] = useState(createRunLog)
  const active = useRef<boolean>(true)
  const locked = useRef<boolean>(false)
  const stopped = useRef<boolean>(false)
  const pending = useRef<Promise<void> | null>(null)
  const shouldStop = (): boolean => stopped.current || !active.current
  const log = (message: string): void => {
    if (!active.current) return
    runLog.append(message)
  }
  const stopAction = (): void => {
    stopped.current = true
    preparation?.dismiss()
    if (isPairTask(task)) void withAnimation(Animation.easeOut(0.22), (): void => setPairState("stopping"))
    void VPN.localDevVPN.cancelRSDTunnelOpening().catch((): void => {})
  }
  useEffect((): (() => void) => {
    void BackgroundKeeper.keepAlive().catch((): void => {})
    return (): void => {
      active.current = false
      stopAction()
    }
  }, [])
  const finish = async (kind: Task, outcome: PairState): Promise<void> => {
    if (!active.current) return
    const nextRecord = pairingInfo()
    await withAnimation(pairingLayoutAnimation(nextRecord.state !== "valid"), (): void => {
      setTask(null)
      setRecord(nextRecord)
      if (isPairTask(kind)) setPairState(shouldStop() ? "stopped" : outcome)
    })
    locked.current = false
    pending.current = null
  }
  const requestAccess = async (kind: Task): Promise<void> => {
    if (!isPairTask(kind) && kind !== "launch") return
    const granted: Awaited<ReturnType<typeof Script.requestAccess>> = await Script.requestAccess(["localDevVPN"])
    if (!granted.includes("localDevVPN")) throw new Error("未获得本地设备访问权限")
  }
  const execute = async (operation: Operation, kind: Task, entered: Promise<void>): Promise<void> => {
    let outcome: PairState = "complete"
    try {
      // 原生动画调度是异步的。日志必须等到任务状态切换后再渲染，
      // 避免使用旧任务状态，或打断卡片与详情的入场事务。
      await entered
      if (shouldStop()) throw new Error("操作已停止")
      // 父容器调整尺寸时更新子视图，会使其直接跳到目标位置。
      // 等卡片稳定后，再展开或重置运行详情。
      await withAnimation(layoutAnimation(), (): void => {
        runLog.clear()
        if (isPairTask(kind)) setDetailsExpanded(true)
      })
      if (shouldStop()) throw new Error("操作已停止")
      await requestAccess(kind)
      if (shouldStop()) throw new Error("操作已停止")
      await operation()
    } catch (error: unknown) {
      outcome = "failed"
      if (shouldStop()) return log("操作已停止")
      const message: string = errorMessage(error)
      if (!isPairTask(kind)) return log(message)
      setDetailsExpanded(true)
      log(`配对失败：${message}`)
      await notifyPairResult(false, message)
    } finally {
      // 先等待终态和最后一条日志的布局稳定，再恢复卡片尺寸，
      // 避免运行详情瞬间跳到新位置。
      if (isPairTask(kind) && active.current) await withAnimation(Animation.easeOut(0.22), (): void => setPairState(shouldStop() ? "stopped" : outcome))
      if (kind === "launch" && active.current) await withAnimation(Animation.easeOut(0.22), (): void => setDetailsExpanded(true))
      await finish(kind, outcome)
    }
  }
  const perform = async (kind: Task, operation: Operation): Promise<void> => {
    if (locked.current) return
    locked.current = true
    stopped.current = false
    const importVisible = isImportVisible(hasPairing, kind)
    const entered = withAnimation(pairingLayoutAnimation(importVisible), (): void => {
      setTask(kind)
      if (!isPairTask(kind)) return
      setPairState("waiting")
    })
    const work: Promise<void> = execute(operation, kind, entered)
    pending.current = work
    await work
  }
  const launch = async (tunnel: VPNRSDTunnel, address: string, stop = shouldStop, report: PreparationReport = () => {}): Promise<void> => {
    log("正在带中转参数重新启动 TestFlight")
    await launchThroughTunnel(tunnel, address, stop, true, log, report)
    log("TestFlight 启动成功，中转参数已传入")
    void withAnimation(Animation.easeOut(0.2), (): void => setDetailsExpanded(true))
  }
  const startOperation = async (stop = shouldStop, report: PreparationReport = () => {}): Promise<void> => {
    const root: string = validateRelayAddress(address.read())
    log("正在验证设备配对与连接")
    await withTunnel(log, stop, (tunnel: VPNRSDTunnel): Promise<void> => launch(tunnel, root, stop, report))
  }
  const start = (): Promise<void> => perform("launch", () => preparation ? preparation.run(startOperation, shouldStop) : startOperation())
  const notifyPairResult = async (success: boolean, message: string): Promise<void> => {
    try {
      const delivered: boolean = await Notification.schedule({
        title: success ? "设备配对已完成" : "设备配对失败",
        body: message,
        userInfo: { event: success ? "pairing-complete" : "pairing-failed" },
        tapAction: { type: "openURL", url: "scripting://" }
      })
      if (!delivered) log("通知未发送，请检查 Scripting 的通知权限")
    } catch (error: unknown) { log(`通知发送失败：${errorMessage(error)}`) }
  }
  const preparePairedDevice = async (): Promise<void> => {
    if (!preparation || shouldStop()) return
    await preparation.run(async (cancelled, report) => {
      const stop = (): boolean => cancelled() || shouldStop()
      await withTunnel(log, stop, async tunnel => { await ensureAppService(tunnel, log, stop, report) })
    }, shouldStop).catch((error: unknown) => {
      // 配对已经成功保存；镜像失败由准备页单独处理，不倒退成“配对失败”。
      if (!shouldStop()) log(`配对已保存，开发者环境准备未完成：${errorMessage(error)}`)
    })
  }
  const pairOperation = async (): Promise<void> => {
    await pair(log, shouldStop)
    if (shouldStop()) return
    if (pairingInfo().state !== "valid") throw new Error("配对记录保存异常")
    await preparePairedDevice()
    if (shouldStop()) return
    await notifyPairResult(true, "设备配对已保存，点击返回 Scripting 查看启动环境状态。")
  }
  const pairDevice = (): Promise<void> => perform("pair", pairOperation)
  const importCandidate = async (candidate: PairingRecord): Promise<void> => {
    await verifyAndSavePairing(candidate, log, shouldStop)
    if (shouldStop()) return
    await preparePairedDevice()
    if (shouldStop()) return
    await notifyPairResult(true, "配对内容已验证并导入，点击返回 Scripting。")
  }
  const importRecord = async (source: ImportSource): Promise<void> => {
    if (locked.current) return
    locked.current = true
    let candidate: PairingRecord | null = null
    try { candidate = await pickPairing(source) }
    catch (error: unknown) {
      setDetailsExpanded(true)
      log(`导入失败：${errorMessage(error)}`)
    } finally { locked.current = false }
    if (!candidate) return
    try {
      if (!active.current) return
      const record: PairingRecord = candidate
      await perform("import", (): Promise<void> => importCandidate(record))
    } finally {
      candidate.privateKey.fill(0)
      candidate.altIrk.fill(0)
      candidate.hostAltIrk?.fill(0)
    }
  }
  const exportOperation = async (): Promise<void> => {
    // 系统弹窗独立管理展示流程，导出不改变配对页面状态。
    try {
      const confirmed = await confirmPairingExport()
      if (!confirmed || shouldStop()) return
      await exportPairing(shouldStop)
    }
    catch (error: unknown) { log(errorMessage(error)) }
    finally { locked.current = false; pending.current = null }
  }
  const exportRecord = async (): Promise<void> => {
    if (locked.current) return
    locked.current = true
    stopped.current = false
    const work = exportOperation()
    pending.current = work
    await work
  }
  const eraseOperation = async (): Promise<void> => {
    const confirmed: boolean = await Dialog.confirm({ title: "删除配对？", message: "仅删除本项目保存的配对记录，不影响其他项目。", confirmLabel: "删除", cancelLabel: "取消" })
    if (!confirmed || shouldStop()) return
    removePairing()
    setPairState("idle")
    log("配对记录已删除")
  }
  const erase = (): Promise<void> => perform("erase", eraseOperation)
  const close = async (): Promise<void> => {
    stopAction()
    await pending.current
    dismiss()
  }
  return { loopback, address, name, hasPairing, recordState: record.state, busy, task, pairState: displayPairState, logs: runLog.read(), subscribeLogs: runLog.subscribe, details, start, erase, close, stopAction, pairDevice, importRecord, exportRecord }
}
// 只读布局夹具可直接提供静态日志快照，无需注册订阅。
export type RelayModel = Omit<ReturnType<typeof useRelay>, "subscribeLogs"> & { subscribeLogs?: LogSubscription }
