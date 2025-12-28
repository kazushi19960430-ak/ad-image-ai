import { getDbClient } from "./client";
import { generateImageId } from "@/lib/utils/id";

export type CreateImageParams = {
  userId: string;
  prompt: string;
  catchCopy?: string;
  templateId?: string;
  imageUrl: string;
  imageSize?: string;
  imageFormat?: string;
  platformType?: string;
  isEdited?: boolean;
  originalImageId?: string;
  creditsUsed?: number;
};

export async function createImage(params: CreateImageParams): Promise<string> {
  const client = getDbClient();
  const id = generateImageId();

  await client.execute({
    sql: `
      INSERT INTO images (
        id, user_id, prompt, catch_copy, template_id, image_url,
        image_size, image_format, platform_type, is_edited,
        original_image_id, credits_used
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    args: [
      id,
      params.userId,
      params.prompt,
      params.catchCopy || null,
      params.templateId || null,
      params.imageUrl,
      params.imageSize || null,
      params.imageFormat || null,
      params.platformType || null,
      params.isEdited || false,
      params.originalImageId || null,
      params.creditsUsed || 1,
    ],
  });

  return id;
}

export async function getImageById(imageId: string) {
  const client = getDbClient();
  const result = await client.execute({
    sql: "SELECT * FROM images WHERE id = ?",
    args: [imageId],
  });

  return result.rows[0] || null;
}

export async function getUserImages(userId: string, limit: number = 50) {
  const client = getDbClient();
  const result = await client.execute({
    sql: "SELECT * FROM images WHERE user_id = ? ORDER BY created_at DESC LIMIT ?",
    args: [userId, limit],
  });

  return result.rows;
}

export async function deleteImage(imageId: string, userId: string): Promise<boolean> {
  const client = getDbClient();
  try {
    await client.execute({
      sql: "DELETE FROM images WHERE id = ? AND user_id = ?",
      args: [imageId, userId],
    });
    return true;
  } catch (error) {
    console.error("Failed to delete image:", error);
    return false;
  }
}

