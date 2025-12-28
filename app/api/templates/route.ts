import { NextResponse } from "next/server";
import { getDbClient } from "@/lib/db/client";

export async function GET() {
  try {
    const client = getDbClient();
    const result = await client.execute(
      "SELECT * FROM templates WHERE is_active = TRUE ORDER BY created_at DESC"
    );

    return NextResponse.json({ templates: result.rows });
  } catch (error) {
    console.error("Failed to fetch templates:", error);
    return NextResponse.json(
      { error: "テンプレートの取得に失敗しました" },
      { status: 500 }
    );
  }
}

