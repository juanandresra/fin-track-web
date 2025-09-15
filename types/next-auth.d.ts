import NextAuth, { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    token: string & {
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
    accessToken?: string;
  }
}
