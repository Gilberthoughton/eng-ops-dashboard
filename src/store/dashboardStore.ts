/**
 * Global dashboard state (Zustand).
 *
 * Holds the fetched snapshot, the async request lifecycle (for loading/error
 * states), and the active filters. Components subscribe to narrow slices, so a
 * filter change never re-renders the whole tree.
 *
 * Filtering of table rows and chart windows is derived in the components via
 * the pure helpers in `lib/utils`, keeping this store focused on *state*, not
 * computation.
 */

"use client";

import { create } from "zustand";
import type {
  DashboardData,
  DashboardFilters,
  DateRange,
  RequestStatus,
  StatusValue,
} from "@/types";
import { api, ApiError } from "@/services/api";

interface DashboardState {
  // Server state
  data: DashboardData | null;
  status: RequestStatus;
  error: string | null;

  // UI / filter state
  filters: DashboardFilters;

  // Actions
  fetchDashboard: (options?: { simulateError?: boolean }) => Promise<void>;
  setDateRange: (range: DateRange) => void;
  setSearch: (search: string) => void;
  setStatus: (status: StatusValue | "all") => void;
  resetFilters: () => void;
}

const DEFAULT_FILTERS: DashboardFilters = {
  dateRange: "30d",
  search: "",
  status: "all",
};

export const useDashboardStore = create<DashboardState>((set) => ({
  data: null,
  status: "idle",
  error: null,
  filters: DEFAULT_FILTERS,

  fetchDashboard: async (options) => {
    set({ status: "loading", error: null });
    try {
      const data = await api.getDashboard({
        simulateError: options?.simulateError,
      });
      set({ data, status: "success", error: null });
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Something went wrong while loading the dashboard.";
      set({ status: "error", error: message });
    }
  },

  setDateRange: (dateRange) =>
    set((state) => ({ filters: { ...state.filters, dateRange } })),

  setSearch: (search) =>
    set((state) => ({ filters: { ...state.filters, search } })),

  setStatus: (status) =>
    set((state) => ({ filters: { ...state.filters, status } })),

  resetFilters: () => set({ filters: DEFAULT_FILTERS }),
}));
