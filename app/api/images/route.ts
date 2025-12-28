import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDbClient } from "@/lib/db/client";

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const client = getDbClient();
    const result = await client.execute({
      sql: "SELECT * FROM images WHERE user_id = ? ORDER BY created_at DESC",
      args: [session.user.id],
    });

    return NextResponse.json({ images: result.rows });
  } catch (error) {
    console.error("Failed to fetch images:", error);
    return NextResponse.json(
      { error: "画像の取得に失敗しました" },
      { status: 500 }
    );
  }
}

