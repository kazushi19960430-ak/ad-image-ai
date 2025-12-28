import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { TursoAdapter } from "./adapter";

/**
 * NextAuth.js の設定オプション
 */
export const authOptions: NextAuthOptions = {
  adapter: TursoAdapter(),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  session: {
    strategy: "database",
    maxAge: 30 * 24 * 60 * 60, // 30日
    updateAge: 24 * 60 * 60, // 24時間
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async signIn({ user, account }) {
      // Google認証の場合のみ許可
      if (account?.provider !== "google") {
        return false;
      }

      // ユーザーが存在し、メールアドレスがある場合のみ許可
      if (!user.email) {
        return false;
      }

      return true;
    },
    async session({ session, user }) {
      // セッションにユーザーIDを追加
      if (session.user) {
        session.user.id = user.id;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // 同じオリジンへのリダイレクトのみ許可
      if (url.startsWith("/")) {
        return `${baseUrl}${url}`;
      } else if (new URL(url).origin === baseUrl) {
        return url;
      }
      return baseUrl;
    },
  },
  events: {
    async createUser({ user }) {
      console.log("New user created:", user.id, user.email);
    },
    async signIn({ user, isNewUser }) {
      if (isNewUser) {
        console.log("New user signed in:", user.id, user.email);
      } else {
        console.log("Existing user signed in:", user.id, user.email);
      }
    },
  },
  debug: process.env.NODE_ENV === "development",
};

