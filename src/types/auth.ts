export type Role =
  | "SUPERADMIN"
  | "ADMIN"
  | "OPERATOR"
  | "HR"
  | "TEAM_LEAD"
  | "ASSOCIATE"
  | "INTERN";

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface JWTPayload {
  sub: string;       // User UUID
  role: Role;        // Assigned system role
  path: string;      // Materialized tree path, e.g., /root/<uuid>/
  jti: string;       // Unique token ID
  type: "access" | "refresh";
  exp: number;
  iat: number;
}

export interface AuthUser {
  id: string;
  email: string;
  role: Role;
  path: string;
  firstName?: string;
  lastName?: string;
  employeeCode?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ResetPasswordWithCodePayload {
  email: string;
  employee_code: string;
  new_password: string;
}

export interface ChangePasswordPayload {
  old_password: string;
  new_password: string;
}

export interface ApiResponse<T = unknown> {
  detail?: string;
  data?: T;
}