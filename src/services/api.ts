/**
 * API service layer.
 *
 * The UI talks to this module, never to the mock data directly. It returns the
 * same shape a real HTTP backend would, simulates network latency, and can be
 * told to fail — which is how the dashboard's loading and error states are
 * exercised. Swapping in a real `fetch` here would require no changes upstream.
 */

import type { DashboardData } from "@/types";
import { buildDashboardData } from "@/services/mock/data";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface FetchOptions {
  /** Override the simulated latency (ms). */
  latencyMs?: number;
  /** Force a failure to exercise error states. */
  simulateError?: boolean;
  /** Abort signal, mirroring the real `fetch` contract. */
  signal?: AbortSignal;
}

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });
}

export const api = {
  /**
   * Fetch the full dashboard snapshot.
   * Resolves with {@link DashboardData} or rejects with {@link ApiError}.
   */
  async getDashboard(options: FetchOptions = {}): Promise<DashboardData> {
    const { latencyMs = 700, simulateError = false, signal } = options;

    await delay(latencyMs, signal);

    if (simulateError) {
      throw new ApiError("Failed to load dashboard data", 503);
    }

    return buildDashboardData();
  },
};
