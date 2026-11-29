import { apiClient } from "@/lib/api-client";
import {
  DirectoryFilterParams,
  OrgTreeNodeResponse,
  PermittedRolesResponse,
  TransferManagerPayload,
  UserCreatePayload,
  UserResponse,
  UserUpdatePayload,
} from "@/types/user";

export const UserService = {
  // Get Permitted Roles for currently logged in user
  getPermittedRoles: async (): Promise<PermittedRolesResponse> => {
    return apiClient<PermittedRolesResponse>("/users/roles/permitted-creations");
  },

  // Get full or subtree DAG for React Flow
  getOrgTree: async (): Promise<OrgTreeNodeResponse[]> => {
    return apiClient<OrgTreeNodeResponse[]>("/users/tree");
  },

  // Searchable & filtered employee directory
  listUsers: async (params: DirectoryFilterParams = {}): Promise<UserResponse[]> => {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.role) query.append("role", params.role);
    if (params.department) query.append("department", params.department);
    if (params.is_active !== undefined) query.append("is_active", String(params.is_active));
    if (params.skip !== undefined) query.append("skip", String(params.skip));
    if (params.limit !== undefined) query.append("limit", String(params.limit));

    const queryString = query.toString();
    return apiClient<UserResponse[]>(`/users${queryString ? `?${queryString}` : ""}`);
  },

  // Get user profile by ID
  getUserById: async (userId: string): Promise<UserResponse> => {
    return apiClient<UserResponse>(`/users/${userId}`);
  },

  // Get subordinates (for downward assignment / scoping)
  getSubordinates: async (userId: string, directOnly = false): Promise<UserResponse[]> => {
    return apiClient<UserResponse[]>(`/users/${userId}/subordinates?direct_only=${directOnly}`);
  },

  // Provision new user node
  provisionUser: async (payload: UserCreatePayload): Promise<UserResponse> => {
    return apiClient<UserResponse>("/users", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  // Update profile
  updateUser: async (userId: string, payload: UserUpdatePayload): Promise<UserResponse> => {
    return apiClient<UserResponse>(`/users/${userId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  // Subtree Re-parenting (Transfer to new manager)
  transferManager: async (userId: string, payload: TransferManagerPayload): Promise<UserResponse> => {
    return apiClient<UserResponse>(`/users/${userId}/transfer-manager`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  // Soft Deactivate user
  deactivateUser: async (userId: string): Promise<{ detail: string }> => {
    return apiClient<{ detail: string }>(`/users/${userId}`, {
      method: "DELETE",
    });
  },

  // Admin Override Reset Password
  adminResetPassword: async (userId: string, newPassword: string): Promise<{ detail: string }> => {
    return apiClient<{ detail: string }>(`/auth/reset-password/${userId}`, {
      method: "POST",
      body: JSON.stringify({ new_password: newPassword }),
    });
  },
};