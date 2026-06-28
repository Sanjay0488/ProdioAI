export interface JwtUserPayload {
  sub: string;
  email: string;
  companyId: string;
  roles: string[];
}
