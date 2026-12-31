export interface StoredRow {
  id: string
  code: string
}

/** 저장소 어댑터. 화면은 이 인터페이스만 알고, 어디에 저장되는지는 모른다. */
export interface ResultStore {
  /** true면 여러 기기가 같은 데이터를 본다 */
  shared: boolean
  list(): Promise<StoredRow[]>
  put(rows: StoredRow[]): Promise<void>
  remove(ids: string[]): Promise<void>
  /** 다른 기기·탭에서 바뀌면 호출된다. 반환값은 구독 해제 함수 */
  subscribe(onChange: () => void): () => void
}
