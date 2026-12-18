export type RSDConnection = {
  readonly bufferedWrite?: boolean
  readonly preferredWriteSize?: number
  read(maximum: number): Promise<Uint8Array | null>
  /** A buffered write waits for queue admission. A regular write confirms it and all prior bytes. */
  write(bytes: Uint8Array, options?: { batch?: boolean; buffered?: boolean }): Promise<void>
  close(): Promise<void>
}
