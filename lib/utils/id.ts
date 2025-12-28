import { randomUUID } from "crypto";

/**
 * ユニークIDを生成
 */
export function generateId(): string {
  return randomUUID();
}

/**
 * プレフィックス付きのIDを生成
 */
export function generatePrefixedId(prefix: string): string {
  return `${prefix}_${randomUUID()}`;
}

/**
 * ユーザーIDを生成
 */
export function generateUserId(): string {
  return generatePrefixedId("user");
}

/**
 * 画像IDを生成
 */
export function generateImageId(): string {
  return generatePrefixedId("img");
}

/**
 * テンプレートIDを生成
 */
export function generateTemplateId(): string {
  return generatePrefixedId("tmpl");
}

/**
 * 決済IDを生成
 */
export function generatePaymentId(): string {
  return generatePrefixedId("pay");
}

