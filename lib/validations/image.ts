import { z } from "zod";

/**
 * 画像生成リクエストの入力検証スキーマ
 */
export const imageGenerationSchema = z.object({
  prompt: z
    .string()
    .min(1, "プロンプトを入力してください")
    .max(2000, "プロンプトは2000文字以内で入力してください"),
  catch_copy: z
    .string()
    .max(100, "キャッチコピーは100文字以内で入力してください")
    .optional(),
  template_id: z.string().optional(),
  image_size: z.enum(["1200x628", "1080x1080", "1080x1920", "1200x300"]).optional(),
  image_format: z.enum(["JPEG", "PNG"]).default("JPEG"),
  platform_type: z.enum(["facebook", "instagram", "banner", "other"]).optional(),
});

export type ImageGenerationInput = z.infer<typeof imageGenerationSchema>;

/**
 * 画像編集リクエストの入力検証スキーマ
 */
export const imageEditSchema = z.object({
  image_id: z.string().min(1, "画像IDが必要です"),
  prompt: z
    .string()
    .min(1, "編集指示を入力してください")
    .max(2000, "編集指示は2000文字以内で入力してください"),
});

export type ImageEditInput = z.infer<typeof imageEditSchema>;

/**
 * 画像検索パラメータの入力検証スキーマ
 */
export const imageSearchSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
  platform_type: z.enum(["facebook", "instagram", "banner", "other"]).optional(),
  is_edited: z.boolean().optional(),
});

export type ImageSearchInput = z.infer<typeof imageSearchSchema>;

