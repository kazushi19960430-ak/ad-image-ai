import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { generateImage } from "@/lib/gemini/client";
import { uploadImage } from "@/lib/r2/client";
import { consumeCredits, getUserCredits } from "@/lib/db/credits";
import { createImage } from "@/lib/db/images";
import { getDbClient } from "@/lib/db/client";

export async function POST(request: NextRequest) {
  try {
    // 認証確認
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "認証が必要です" },
        { status: 401 }
      );
    }

    const userId = session.user.id;

    // クレジット確認
    const credits = await getUserCredits(userId);
    if (credits < 1) {
      return NextResponse.json(
        { error: "クレジットが不足しています", code: "INSUFFICIENT_CREDITS" },
        { status: 402 }
      );
    }

    // リクエストボディを取得
    const body = await request.json();
    const { prompt, catchCopy, templateId, size, format } = body;

    if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
      return NextResponse.json(
        { error: "プロンプトを入力してください" },
        { status: 400 }
      );
    }

    if (prompt.length > 1000) {
      return NextResponse.json(
        { error: "プロンプトは1000文字以内で入力してください" },
        { status: 400 }
      );
    }

    // テンプレート情報を取得（オプション）
    let platformType: string | undefined;
    let imageSize = size;
    let imageFormat = format;

    if (templateId) {
      const client = getDbClient();
      const templateResult = await client.execute({
        sql: "SELECT * FROM templates WHERE id = ?",
        args: [templateId],
      });
      
      if (templateResult.rows[0]) {
        const template = templateResult.rows[0];
        platformType = template.category as string;
        imageSize = imageSize || template.default_size as string;
        imageFormat = imageFormat || template.default_format as string;
      }
    }

    // 画像生成
    const generatedImage = await generateImage({
      prompt: prompt.trim(),
      catchCopy: catchCopy?.trim(),
      size: imageSize,
      format: imageFormat,
      platformType,
    });

    if (!generatedImage) {
      return NextResponse.json(
        { error: "画像の生成に失敗しました。もう一度お試しください。" },
        { status: 500 }
      );
    }

    // R2に画像をアップロード
    const timestamp = Date.now();
    const extension = generatedImage.mimeType.includes("png") ? "png" : "jpg";
    const imageKey = `images/${userId}/${timestamp}.${extension}`;

    const imageUrl = await uploadImage(
      generatedImage.imageData,
      imageKey,
      generatedImage.mimeType
    );

    // クレジットを消費
    const creditConsumed = await consumeCredits(userId, 1);
    if (!creditConsumed) {
      return NextResponse.json(
        { error: "クレジットの消費に失敗しました" },
        { status: 500 }
      );
    }

    // データベースに画像情報を保存
    const imageId = await createImage({
      userId,
      prompt: prompt.trim(),
      catchCopy: catchCopy?.trim(),
      templateId,
      imageUrl,
      imageSize,
      imageFormat: extension.toUpperCase(),
      platformType,
      creditsUsed: 1,
    });

    return NextResponse.json({
      success: true,
      imageId,
      imageUrl,
      creditsRemaining: credits - 1,
    });
  } catch (error) {
    console.error("Image generation error:", error);
    return NextResponse.json(
      { error: "画像生成中にエラーが発生しました" },
      { status: 500 }
    );
  }
}

