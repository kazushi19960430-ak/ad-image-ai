import { getServerSession } from "next-auth";
import { authOptions } from "./options";

/**
 * サーバーサイドでセッションを取得
 */
export async function getSession() {
  return await getServerSession(authOptions);
}

/**
 * 現在のユーザーを取得（認証必須）
 */
export async function getCurrentUser() {
  const session = await getSession();
  return session?.user;
}

/**
 * 認証チェック（未認証の場合はnullを返す）
 */
export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    return null;
  }
  return user;
}

export { authOptions } from "./options";

