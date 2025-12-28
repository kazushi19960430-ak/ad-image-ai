/**
 * HTMLタグを除去してテキストをサニタイズ
 */
export function sanitizeHtml(text: string): string {
  return text
    .replace(/<[^>]*>/g, "") // HTMLタグを除去
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

/**
 * ユーザー入力をサニタイズ
 */
export function sanitizeUserInput(input: string): string {
  // HTMLタグを除去
  let sanitized = sanitizeHtml(input);

  // 改行・タブの正規化
  sanitized = sanitized.replace(/\s+/g, " ");

  // 前後の空白を除去
  sanitized = sanitized.trim();

  return sanitized;
}

/**
 * ファイル名をサニタイズ
 */
export function sanitizeFileName(fileName: string): string {
  // 危険な文字を除去
  return fileName
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_{2,}/g, "_")
    .toLowerCase();
}

/**
 * プロンプトをサニタイズ
 */
export function sanitizePrompt(prompt: string): string {
  // 基本的なサニタイズ
  let sanitized = sanitizeUserInput(prompt);

  // プロンプト特有の処理（必要に応じて追加）
  // 例: 特定のキーワードのフィルタリングなど

  return sanitized;
}

