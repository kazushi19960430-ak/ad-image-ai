import { z } from "zod";

/**
 * ユーザー作成時の入力検証スキーマ
 */
export const userCreateSchema = z.object({
  email: z
    .string()
    .email("有効なメールアドレスを入力してください")
    .max(255, "メールアドレスは255文字以内で入力してください"),
  name: z
    .string()
    .min(1, "名前を入力してください")
    .max(100, "名前は100文字以内で入力してください")
    .trim(),
  google_id: z.string().min(1, "Google IDが必要です"),
  image: z.string().url().optional().nullable(),
});

export type UserCreateInput = z.infer<typeof userCreateSchema>;

/**
 * ユーザー更新時の入力検証スキーマ
 */
export const userUpdateSchema = z.object({
  name: z
    .string()
    .min(1, "名前を入力してください")
    .max(100, "名前は100文字以内で入力してください")
    .trim()
    .optional(),
  image: z.string().url().optional().nullable(),
});

export type UserUpdateInput = z.infer<typeof userUpdateSchema>;

/**
 * クレジット操作の入力検証スキーマ
 */
export const creditOperationSchema = z.object({
  user_id: z.string().min(1, "ユーザーIDが必要です"),
  amount: z.number().int().min(1, "クレジット数は1以上で入力してください"),
  operation: z.enum(["add", "subtract"]),
});

export type CreditOperationInput = z.infer<typeof creditOperationSchema>;

