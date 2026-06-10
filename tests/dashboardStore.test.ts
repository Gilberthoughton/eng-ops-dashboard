import { beforeEach, describe, expect, it, vi } from "vitest";
import { buildDashboardData } from "@/services/mock/data";

// Mock the API service layer so the store can be tested without timers.
vi.mock("@/services/api", () => {
  class ApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
      super(message);
      this.name = "ApiError";
      this.status = status;
    }
  }
  return {
    ApiError,
    api: { getDashboard: vi.fn() },
  };
});

import { api, ApiError } from "@/services/api";
import { useDashboardStore } from "@/store/dashboardStore";

const getDashboard = vi.mocked(api.getDashboard);

beforeEach(() => {
  // Reset store and mocks between tests.
  useDashboardStore.setState({
    data: null,
    status: "idle",
    error: null,
    filters: { dateRange: "30d", search: "", status: "all" },
  });
  getDashboard.mockReset();
});

describe("dashboardStore", () => {
  it("starts in the idle state with default filters", () => {
    const state = useDashboardStore.getState();
    expect(state.status).toBe("idle");
    expect(state.data).toBeNull();
    expect(state.filters.dateRange).toBe("30d");
  });

  it("loads data successfully", async () => {
    getDashboard.mockResolvedValueOnce(buildDashboardData());

    await useDashboardStore.getState().fetchDashboard();

    const state = useDashboardStore.getState();
    expect(state.status).toBe("success");
    expect(state.data).not.toBeNull();
    expect(state.error).toBeNull();
    expect(state.data?.metrics.activeUsers.value).toBeGreaterThan(0);
  });

  it("captures an error message on failure", async () => {
    getDashboard.mockRejectedValueOnce(new ApiError("Service unavailable", 503));

    await useDashboardStore.getState().fetchDashboard();

    const state = useDashboardStore.getState();
    expect(state.status).toBe("error");
    expect(state.error).toBe("Service unavailable");
    expect(state.data).toBeNull();
  });

  it("updates filters via actions", () => {
    const store = useDashboardStore.getState();
    store.setDateRange("7d");
    store.setSearch("auth");
    store.setStatus("in_progress");

    const filters = useDashboardStore.getState().filters;
    expect(filters).toEqual({
      dateRange: "7d",
      search: "auth",
      status: "in_progress",
    });
  });

  it("resets filters to defaults", () => {
    useDashboardStore.getState().setSearch("noise");
    useDashboardStore.getState().resetFilters();
    expect(useDashboardStore.getState().filters).toEqual({
      dateRange: "30d",
      search: "",
      status: "all",
    });
  });
});
