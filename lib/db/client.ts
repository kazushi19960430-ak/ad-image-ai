import { createClient, type Client } from "@libsql/client";

// シングルトンパターンでクライアントを管理
let client: Client | null = null;

export function getDbClient(): Client {
  if (!client) {
    const url = process.env.TURSO_DATABASE_URL;
    const authToken = process.env.TURSO_AUTH_TOKEN;

    if (!url) {
      throw new Error("TURSO_DATABASE_URL is not set");
    }

    client = createClient({
      url,
      authToken,
    });
  }

  return client;
}

// データベース接続のテスト
export async function testConnection(): Promise<boolean> {
  try {
    const db = getDbClient();
    await db.execute("SELECT 1");
    return true;
  } catch (error) {
    console.error("Database connection failed:", error);
    return false;
  }
}

