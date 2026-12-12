// Image storage port (architecture §5.5). Adapters in src/server/media.
export interface MediaStoragePort {
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  get(key: string): Promise<{ body: Uint8Array; contentType: string } | null>;
  remove(key: string): Promise<void>;
}
