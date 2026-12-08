import { DefaultSession, DefaultUser } from "next-auth";
import type { ApplicationRole } from '@/lib/permissions';

declare module "next-auth" {
  interface User extends DefaultUser {
    id:           string;
    fullName:     string;
    email:        string;
    role:         ApplicationRole;
    phoneNumber?: string;
    avatarUrl?:   string;
    accessToken?: string;
    refreshToken?: string; // <-- Added: Registers refresh token during login callback [1]
  }

  interface Session extends DefaultSession {
    accessToken?:  string;
    error?:        string;
    user: {
      id?:       string;
      role?:     ApplicationRole;
      fullName?: string;
      name?:     string | null;
      email?:    string | null;
      image?:    string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?:        string;
    refreshToken?:       string; // Already present
    accessTokenExpires?: number; // Already present
    role?:               ApplicationRole;
    fullName?:           string;
    id?:                 string;
    error?:              string;
  }
}
