import { runSensitivityOnDemand, runSim } from "../engine/model";
import type { SimConfig, SimResult, SimSensitivityItem } from "../engine/types";

export interface WorkerRequest {
  reqId: number;
  type: "primary" | "sensitivity";
  config: SimConfig;
  compareConfig?: SimConfig | null;
}

export interface WorkerResponse {
  reqId: number;
  type: "primary" | "sensitivity";
  result?: SimResult;
  compareResult?: SimResult | null;
  sensitivity?: SimSensitivityItem[];
  sensitivityElapsedMs?: number;
}

self.onmessage = (ev: MessageEvent<WorkerRequest>) => {
  const { reqId, type, config, compareConfig } = ev.data;
  if (type === "primary") {
    const result = runSim(config);
    const compareResult = compareConfig ? runSim(compareConfig) : null;
    const resp: WorkerResponse = { reqId, type: "primary", result, compareResult };
    self.postMessage(resp);
  } else {
    const t0 = performance.now();
    const baseRes = runSim(config);
    if (baseRes.status === "ok") {
      const sensitivity = runSensitivityOnDemand(config, baseRes);
      const resp: WorkerResponse = {
        reqId,
        type: "sensitivity",
        sensitivity,
        sensitivityElapsedMs: performance.now() - t0,
      };
      self.postMessage(resp);
    } else {
      const resp: WorkerResponse = {
        reqId,
        type: "sensitivity",
        sensitivity: [],
        sensitivityElapsedMs: performance.now() - t0,
      };
      self.postMessage(resp);
    }
  }
};
