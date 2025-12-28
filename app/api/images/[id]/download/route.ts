import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDbClient } from "@/lib/db/client";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const { id } = await params;
    const client = getDbClient();
    const result = await client.execute({
      sql: "SELECT * FROM images WHERE id = ? AND user_id = ?",
      args: [id, session.user.id],
    });

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "画像が見つかりません" }, { status: 404 });
    }

    const image = result.rows[0];
    const imageUrl = image.image_url as string;
    const format = (image.image_format as string)?.toLowerCase() || "png";

    // 画像をフェッチ
    const imageResponse = await fetch(imageUrl);
    if (!imageResponse.ok) {
      return NextResponse.json({ error: "画像の取得に失敗しました" }, { status: 500 });
    }

    const imageBuffer = await imageResponse.arrayBuffer();

    // ダウンロード用のレスポンスを返す
    return new NextResponse(imageBuffer, {
      headers: {
        "Content-Type": `image/${format === "jpg" ? "jpeg" : format}`,
        "Content-Disposition": `attachment; filename="ad-image-${id}.${format}"`,
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    console.error("Download error:", error);
    return NextResponse.json({ error: "ダウンロードに失敗しました" }, { status: 500 });
  }
}

