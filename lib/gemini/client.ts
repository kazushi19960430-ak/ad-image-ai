import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.GOOGLE_GEMINI_API_KEY;

if (!API_KEY) {
  console.warn("GOOGLE_GEMINI_API_KEY is not set");
}

export const genAI = new GoogleGenAI({ apiKey: API_KEY || "" });

export type ImageGenerationOptions = {
  prompt: string;
  catchCopy?: string;
  size?: string; // "1200x628", "1080x1080", etc.
  format?: string;
  platformType?: string;
};

// サイズからアスペクト比を計算
function getAspectRatio(size?: string): string {
  if (!size) return "1:1";
  
  const sizeMap: Record<string, string> = {
    // Facebook
    "1200x628": "16:9",
    "1080x1080": "1:1",
    // Instagram
    "1080x1920": "9:16",
    // Banner
    "728x90": "16:9",
    "300x250": "4:3",
    "300x600": "1:2",
  };

  return sizeMap[size] || "1:1";
}

// サイズから解像度を決定
function getImageSize(size?: string): string {
  if (!size) return "2K";
  
  // 大きいサイズの場合は4K
  const [width, height] = size.split("x").map(Number);
  if (width >= 1920 || height >= 1920) {
    return "4K";
  }
  return "2K";
}

export async function generateImage(
  options: ImageGenerationOptions
): Promise<{ imageData: Buffer; mimeType: string } | null> {
  const { prompt, catchCopy, size, platformType } = options;

  // プロンプトを構築
  let fullPrompt = prompt;

  if (catchCopy) {
    fullPrompt += `\n\nテキスト「${catchCopy}」を画像内に美しく配置してください。`;
  }

  if (platformType) {
    const platformHints: Record<string, string> = {
      facebook: "Facebook広告に最適な明るく魅力的なデザイン",
      instagram: "Instagramに最適なスタイリッシュでモダンなデザイン",
      banner: "ウェブバナー広告に最適なクリーンでプロフェッショナルなデザイン",
    };
    if (platformHints[platformType]) {
      fullPrompt += `\n\n${platformHints[platformType]}にしてください。`;
    }
  }

  // 広告画像向けの品質指示を追加
  fullPrompt += "\n\n高品質で商業利用に適した広告画像として生成してください。鮮明で魅力的なビジュアルを心がけてください。日本市場向けのデザインでお願いします。";

  const aspectRatio = getAspectRatio(size);
  const imageSize = getImageSize(size);

  try {
    const response = await genAI.models.generateContent({
      model: "gemini-3-pro-image-preview",
      contents: fullPrompt,
      config: {
        imageConfig: {
          aspectRatio: aspectRatio,
          imageSize: imageSize,
        },
      },
    });

    // レスポンスから画像データを抽出
    const parts = response.candidates?.[0]?.content?.parts;
    if (!parts) {
      console.error("No parts in response");
      return null;
    }

    for (const part of parts) {
      if (part.inlineData) {
        const imageData = Buffer.from(part.inlineData.data || "", "base64");
        const mimeType = part.inlineData.mimeType || "image/png";
        return { imageData, mimeType };
      }
    }

    console.error("No image data in response");
    return null;
  } catch (error) {
    console.error("Failed to generate image:", error);
    throw error;
  }
}
