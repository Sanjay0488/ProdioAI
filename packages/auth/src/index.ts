export interface JwtUserPayload {
  sub: string;
  email: string;
  companyId: string;
  roles: string[];
}

export function hasRole(user: JwtUserPayload, role: string): boolean {
  return user.roles.includes(role);
}
