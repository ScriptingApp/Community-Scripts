export const isMacHost = () => {
  const device: typeof Device & { isMac?: boolean } = Device
  return device.isMac === true || device.isiOSAppOnMac
}
