import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDbClient } from "@/lib/db/client";
import { deleteImage as deleteR2Image } from "@/lib/r2/client";

// 画像詳細取得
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

    return NextResponse.json({ image: result.rows[0] });
  } catch (error) {
    console.error("Failed to get image:", error);
    return NextResponse.json({ error: "画像の取得に失敗しました" }, { status: 500 });
  }
}

// 画像削除
export async function DELETE(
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

    // 画像情報を取得
    const imageResult = await client.execute({
      sql: "SELECT * FROM images WHERE id = ? AND user_id = ?",
      args: [id, session.user.id],
    });

    if (imageResult.rows.length === 0) {
      return NextResponse.json({ error: "画像が見つかりません" }, { status: 404 });
    }

    const image = imageResult.rows[0];
    const imageUrl = image.image_url as string;

    // R2から画像を削除（URLからキーを抽出）
    try {
      const urlParts = imageUrl.split("/");
      const key = urlParts.slice(-3).join("/"); // images/userId/timestamp.ext
      await deleteR2Image(key);
    } catch (r2Error) {
      console.error("Failed to delete from R2:", r2Error);
      // R2削除に失敗してもDBからは削除を続行
    }

    // データベースから削除
    await client.execute({
      sql: "DELETE FROM images WHERE id = ? AND user_id = ?",
      args: [id, session.user.id],
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete image:", error);
    return NextResponse.json({ error: "画像の削除に失敗しました" }, { status: 500 });
  }
}

