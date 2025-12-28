import * as dotenv from "dotenv";
import * as fs from "fs";
import * as path from "path";

// .env.local を読み込み
dotenv.config({ path: path.join(process.cwd(), ".env.local") });

import { getDbClient } from "./client";

/**
 * データベースマイグレーションを実行
 */
export async function runMigrations(): Promise<void> {
  const db = getDbClient();

  // スキーマファイルを読み込み
  const schemaPath = path.join(process.cwd(), "lib/db/schema.sql");
  const schema = fs.readFileSync(schemaPath, "utf-8");

  // コメント行を除去
  const cleanedSchema = schema
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n");

  // スキーマをステートメントごとに分割して実行
  const statements = cleanedSchema
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  console.log("🚀 Starting database migration...");
  console.log(`📋 Found ${statements.length} statements to execute`);

  for (let i = 0; i < statements.length; i++) {
    const statement = statements[i];
    try {
      await db.execute(statement);
      const preview = statement.replace(/\s+/g, " ").substring(0, 60);
      console.log(`✅ [${i + 1}/${statements.length}] ${preview}...`);
    } catch (error) {
      const preview = statement.replace(/\s+/g, " ").substring(0, 60);
      console.error(`❌ [${i + 1}/${statements.length}] Failed: ${preview}...`);
      console.error("Error:", error);
      throw error;
    }
  }

  console.log("✅ Database migration completed successfully!");
}

/**
 * データベースの状態を確認
 */
export async function checkDatabaseStatus(): Promise<{
  connected: boolean;
  tables: string[];
}> {
  const db = getDbClient();

  try {
    // テーブル一覧を取得
    const result = await db.execute(
      "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
    );

    const tables = result.rows.map((row) => row.name as string);

    return {
      connected: true,
      tables,
    };
  } catch (error) {
    console.error("Database status check failed:", error);
    return {
      connected: false,
      tables: [],
    };
  }
}

// CLIから直接実行された場合
if (require.main === module) {
  runMigrations()
    .then(() => {
      console.log("Migration completed");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Migration failed:", error);
      process.exit(1);
    });
}

