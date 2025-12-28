import { Polar } from "@polar-sh/sdk";

const POLAR_ACCESS_TOKEN = process.env.POLAR_ACCESS_TOKEN;

if (!POLAR_ACCESS_TOKEN) {
  console.warn("POLAR_ACCESS_TOKEN is not set");
}

export const polar = new Polar({
  accessToken: POLAR_ACCESS_TOKEN || "",
  // 本番環境では "production" に変更
  server: process.env.NODE_ENV === "production" ? "production" : "sandbox",
});

// 商品ID（Polarダッシュボードで作成後に設定）
export const PRODUCT_IDS = {
  // サブスクリプション（月額980円 / 50クレジット）
  SUBSCRIPTION_MONTHLY: process.env.POLAR_PRODUCT_SUBSCRIPTION_MONTHLY || "",
  // 都度購入プラン
  CREDITS_10: process.env.POLAR_PRODUCT_CREDITS_10 || "", // 500円 / 10クレジット
  CREDITS_50: process.env.POLAR_PRODUCT_CREDITS_50 || "", // 2000円 / 50クレジット
};

// クレジット付与数のマッピング
export const CREDITS_MAPPING: Record<string, number> = {
  [PRODUCT_IDS.SUBSCRIPTION_MONTHLY]: 50,
  [PRODUCT_IDS.CREDITS_10]: 10,
  [PRODUCT_IDS.CREDITS_50]: 50,
};

