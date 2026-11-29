import { Role } from "./auth";

export interface UserResponse {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: Role;
  department: string | null;
  designation: string | null;
  avatar_url: string | null;
  employee_code: string;
  manager_id: string | null;
  path: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserCreatePayload {
  email: string;
  first_name: string;
  last_name: string;
  role: Role;
  password: string;
  department?: string;
  designation?: string;
  manager_id?: string;
  employee_code?: string;
}

export interface UserUpdatePayload {
  first_name?: string;
  last_name?: string;
  department?: string;
  designation?: string;
  avatar_url?: string;
  is_active?: boolean;
}

export interface TransferManagerPayload {
  new_manager_id: string;
}

export interface OrgTreeNodeResponse {
  id: string;
  employee_code: string;
  name: string;
  role: Role;
  department: string | null;
  designation: string | null;
  children: OrgTreeNodeResponse[];
}

export interface PermittedRolesResponse {
  current_role: Role;
  permitted_to_create: Role[];
}

export interface DirectoryFilterParams {
  search?: string;
  role?: string;
  department?: string;
  is_active?: boolean;
  skip?: number;
  limit?: number;
}