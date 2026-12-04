import {
  type ScenarioConfig,
  type SensitivityItem,
  type SimulationResult,
  runSensitivitySuite,
  runSimulation,
} from "../engine/simulatorApi";

export interface WorkerRequest {
  reqId: number;
  type: "primary" | "sensitivity";
  config: ScenarioConfig;
  compareConfig?: ScenarioConfig | null;
}

export interface WorkerResponse {
  reqId: number;
  phase: "primary" | "sensitivity";
  result?: SimulationResult;
  compareResult?: SimulationResult | null;
  sensitivity?: SensitivityItem[];
}

self.onmessage = (ev: MessageEvent<WorkerRequest>) => {
  const { reqId, type, config, compareConfig } = ev.data;
  if (type === "primary") {
    const result = runSimulation(config);
    const compareResult = compareConfig ? runSimulation(compareConfig) : null;
    const resp: WorkerResponse = { reqId, phase: "primary", result, compareResult };
    self.postMessage(resp);
  } else {
    const baseRes = runSimulation(config);
    if (baseRes.status === "ok") {
      const sensitivity = runSensitivitySuite(config, baseRes);
      const resp: WorkerResponse = { reqId, phase: "sensitivity", sensitivity };
      self.postMessage(resp);
    }
  }
};
