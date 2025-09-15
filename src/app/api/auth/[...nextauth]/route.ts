import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          const apiUrl = process.env.API_URL;
          const res = await fetch(`${apiUrl}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: credentials?.email,
              password: credentials?.password,
            }),
          });

          if (!res.ok) return null;

          const data = await res.json();

          if (data?.access_token) {
            const me = await fetch(`${apiUrl}/users/me`, {
              method: "GET",
              headers: {
                Authorization: `Bearer ${data.access_token}`,
              },
            });

            if (!me.ok) return null;

            const userData = await me.json();

            // 🔹 Devolvemos objeto tipo User (NextAuth) + añadimos accessToken como campo extra
            return {
              id: userData.id, // siempre útil incluir un id
              name: userData.name,
              email: userData.email,
              accessToken: data.access_token, // campo extra
            };
          }

          return null;
        } catch (err) {
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      // Se ejecuta en login
      if (user) {
        token.accessToken = (user as any).accessToken;
        token.name = user.name;
        token.email = user.email;
        token.id = (user as any).id;
      }
      return token;
    },
    async session({ session, token }) {
      // Exponemos el token en session
      return {
        ...session,
        accessToken: token.accessToken as string,
        user: {
          ...session.user,
          id: token.id as string,
          name: token.name as string,
          email: token.email as string,
        },
      };
    },
  },
  pages: {
    signIn: "/auth/login",
    newUser: "/auth/register",
  },
  session: {
    strategy: "jwt",
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
