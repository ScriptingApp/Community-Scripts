export interface VideoItem {
  id: string
  url: string
  source: string
  fetchedAt: number
}

export interface VideoProvider {
  fetchNext(): Promise<VideoItem>
  cancel(): void
}

export interface KwaiAPIData {
  url: string
  source: string
  system_time: string
  response_time: string
}

export interface KwaiAPIResponse {
  code: number
  msg: string
  data?: KwaiAPIData
}
