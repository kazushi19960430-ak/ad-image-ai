// ==================================
// Advertising Image AI - 型定義
// ==================================

/**
 * ユーザー情報
 */
export interface User {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  google_id: string | null;
  credits: number;
  subscription_status: "free" | "active" | "cancelled";
  subscription_start_date: Date | null;
  subscription_end_date: Date | null;
  created_at: Date;
  updated_at: Date;
}

/**
 * 画像情報
 */
export interface Image {
  id: string;
  user_id: string;
  prompt: string;
  catch_copy: string | null;
  template_id: string | null;
  image_url: string;
  image_size: string | null;
  image_format: string | null;
  platform_type: string | null;
  is_edited: boolean;
  original_image_id: string | null;
  credits_used: number;
  created_at: Date;
}

/**
 * テンプレート情報
 */
export interface Template {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  preview_image_url: string | null;
  default_prompt: string | null;
  default_size: string | null;
  default_format: string | null;
  is_active: boolean;
  created_at: Date;
}

/**
 * 決済履歴
 */
export interface Payment {
  id: string;
  user_id: string;
  polar_payment_id: string | null;
  amount: number;
  currency: string;
  payment_type: "subscription" | "one_time";
  credits_granted: number;
  status: "pending" | "completed" | "failed" | "refunded";
  created_at: Date;
}

/**
 * 画像生成リクエスト
 */
export interface ImageGenerationRequest {
  prompt: string;
  catch_copy?: string;
  template_id?: string;
  image_size?: string;
  image_format?: string;
  platform_type?: string;
}

/**
 * 画像生成レスポンス
 */
export interface ImageGenerationResponse {
  success: boolean;
  image?: Image;
  error?: string;
}

/**
 * API レスポンス
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * ページネーション
 */
export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * 広告プラットフォームタイプ
 */
export type PlatformType = "facebook" | "instagram" | "banner" | "other";

/**
 * 画像サイズ
 */
export const IMAGE_SIZES = {
  "1200x628": { width: 1200, height: 628, ratio: "1.91:1" },
  "1080x1080": { width: 1080, height: 1080, ratio: "1:1" },
  "1080x1920": { width: 1080, height: 1920, ratio: "9:16" },
  "1200x300": { width: 1200, height: 300, ratio: "4:1" },
} as const;

export type ImageSize = keyof typeof IMAGE_SIZES;

