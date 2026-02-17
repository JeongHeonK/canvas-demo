import { floodFill } from "./flood-fill";

interface WorkerResponse {
  id: number;
  mask: Uint8Array;
}

export class FloodFillWorker {
  private worker: Worker | null = null;
  private enabled = true;
  private nextId = 0;
  private pending = new Map<
    number,
    { resolve: (mask: Uint8Array) => void; reject: (err: Error) => void }
  >();

  get isWorkerEnabled(): boolean {
    return this.enabled;
  }

  setWorkerEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.terminateWorker();
    }
  }

  async fill(
    mask: Uint8Array,
    x: number,
    y: number,
    fillValue: number,
    width: number,
    height: number,
  ): Promise<Uint8Array> {
    if (!this.enabled) {
      return this.fillMainThread(mask, x, y, fillValue, width, height);
    }

    try {
      this.ensureWorker();
    } catch {
      return this.fillMainThread(mask, x, y, fillValue, width, height);
    }

    if (!this.worker) {
      return this.fillMainThread(mask, x, y, fillValue, width, height);
    }

    const id = this.nextId++;
    const copy = new Uint8Array(mask);

    return new Promise<Uint8Array>((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.worker!.postMessage(
        { id, mask: copy, x, y, fillValue, width, height },
        { transfer: [copy.buffer] },
      );
    });
  }

  terminate(): void {
    this.terminateWorker();
    for (const { reject } of this.pending.values()) {
      reject(new Error("Worker terminated"));
    }
    this.pending.clear();
  }

  private fillMainThread(
    mask: Uint8Array,
    x: number,
    y: number,
    fillValue: number,
    width: number,
    height: number,
  ): Promise<Uint8Array> {
    floodFill(mask, x, y, fillValue, width, height);
    return Promise.resolve(mask);
  }

  private ensureWorker(): void {
    if (this.worker) return;

    this.worker = new Worker(
      new URL("../workers/flood-fill.worker.ts", import.meta.url),
      { type: "module" },
    );

    this.worker.onmessage = (e: MessageEvent<WorkerResponse>) => {
      const { id, mask } = e.data;
      const handler = this.pending.get(id);
      if (handler) {
        this.pending.delete(id);
        handler.resolve(mask);
      }
    };

    this.worker.onerror = (e: ErrorEvent) => {
      this.terminateWorker();
      for (const { reject } of this.pending.values()) {
        reject(new Error(e.message));
      }
      this.pending.clear();
    };
  }

  private terminateWorker(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
  }
}
