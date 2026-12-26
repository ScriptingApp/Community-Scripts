export type RSDConnection = {
  readonly bufferedWrite?: boolean
  readonly preferredWriteSize?: number
  read(maximum: number): Promise<Uint8Array | null>
  /** Buffered worker writes await admission and optionally report device acknowledgment. */
  write(bytes: Uint8Array, options?: { batch?: boolean } &
    ({ buffered: true; onDelivered?: () => void } | { buffered?: false })): Promise<void>
  close(): Promise<void>
}
