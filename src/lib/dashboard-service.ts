import { apiClient } from "@/lib/api-client";
import { HealthStatusResponse, MasterDashboardResponse } from "@/types/dashboard";

export const DashboardService = {
  getMasterDashboard: async (): Promise<MasterDashboardResponse> => {
    return apiClient<MasterDashboardResponse>("/dashboards/master");
  },

  getLiveness: async (): Promise<HealthStatusResponse> => {
    return apiClient<HealthStatusResponse>("/health/liveness");
  },

  getReadiness: async (): Promise<HealthStatusResponse> => {
    return apiClient<HealthStatusResponse>("/health/readiness");
  },
};