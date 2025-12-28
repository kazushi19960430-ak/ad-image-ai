# Advertising Image AI - 要件定義書

## プロジェクト概要

**プロジェクト名**: Advertising Image AI (ad-image-ai)  
**目的**: AIを使用して広告画像を生成するWebサービス  
**ターゲット市場**: 日本市場（日本語対応）

## 技術スタック

### フロントエンド・バックエンド
- **フレームワーク**: Next.js (App Router)
- **バージョン**: 16.1.1
- **言語**: TypeScript
- **スタイリング**: Tailwind CSS v4

### AI・画像生成
- **画像生成モデル**: Nano Banana Pro (Gemini 3 Pro Image Preview)
  - **実体**: `gemini-3-pro-image-preview` (Gemini 3 Pro Image Preview)
  - **ブランド名**: Nano Banana / Nano Banana Pro（Geminiのネイティブ画像生成機能）
  - **API提供元**: Google
  - **提供経路**: 
    1. **Gemini API** (Google AI for Developers / Google AI Studio経由)
       - エンドポイント: `generativelanguage.googleapis.com` (v1beta)
       - 推奨: 開発・小規模運用向け
    2. **Vertex AI** (Google Cloud経由)
       - 推奨: 大規模運用・エンタープライズ向け
  - テキストから高解像度画像を生成
  - 高解像度出力（2K/4K対応）
  - 広告画像生成に最適化
  - **画像編集機能**: 生成した画像をAIで編集可能
    - プロンプトベースの画像編集
    - 画像の一部修正・変更
    - スタイル変更
- **AI基盤**: Google Gemini 3.0
- **APIキー取得**: Google AI StudioでGemini APIキーを発行
- **画像プレビュー機能**: 実装予定

### 画像仕様（広告バナー対応）
- **用途**: Facebook広告、各種広告プラットフォーム用バナー
- **対応サイズ**:
  - **Facebookフィード広告**: 1200x628px (1.91:1)
  - **Facebookカルーセル広告**: 1080x1080px (1:1)
  - **Facebookストーリーズ広告**: 1080x1920px (9:16)
  - **Instagram広告**: 1080x1080px (1:1)
  - その他広告プラットフォーム対応サイズ
- **画像形式**: JPEG、PNG
- **ファイルサイズ**: 最大30MB（Facebook仕様に準拠）
- **テキスト制限**: 画像内のテキスト量は全体の20%以下を推奨
- **機能**: キャッチコピーを画像内にテキストとして反映

### 決済システム
- **決済プロバイダー**: Polar
  - Stripeは使用しない
- **課金方式**: 
  - **サブスクリプション**: 月額980円 → 50クレジット/月（画像生成50回分）
  - **都度購入プラン**: 小規模な購入型プラン（価格とクレジット量で差別化）
    - 複数の価格帯とクレジット数の組み合わせを提供
    - 例: 低価格帯（少クレジット）、中価格帯（中クレジット）、高価格帯（多クレジット）
- **無料プラン**: 5クレジット（画像生成5回分）

### データベース
- **データベース**: Turso (SQLiteベースの分散データベースサービス)
- **スキーマ設計**: 新規ユーザー登録時にユーザーデータを保存

### ストレージ
- **画像保存**: Cloudflare R2
  - 生成された画像の保存・管理
  - S3互換API
  - 低コスト・高速配信

### 認証システム
- **認証**: NextAuth.js
  - **認証方法**: Google認証のみ
  - ユーザー登録・ログイン機能
  - セッション管理

## 機能要件

### コア機能
1. **ユーザー認証**
   - NextAuthを使用したGoogle認証によるログイン機能
   - セッション管理
   - Googleアカウントのみで登録・ログイン可能

2. **広告画像生成**
   - **テンプレート選択**: 複数のテンプレートから選択
     - 広告タイプ別（Facebook、Instagram、バナー等）に分類
     - テンプレートプレビュー表示
   - **日本語フォーム入力**: 選択したテンプレートに基づいて日本語フォームを表示
     - プロンプト入力
     - キャッチコピー入力（画像内にテキストとして反映）
     - サイズ・形式の選択
   - Nano Banana Proを使用して広告画像を生成
   - 生成された画像のプレビュー表示
   - 高解像度画像生成（2K/4K対応）
   - Facebook広告、各種広告プラットフォーム対応サイズで生成

3. **クレジット管理**
   - 無料ユーザー: 5クレジット（画像生成5回分）
   - 有料ユーザー: 50クレジット/月（画像生成50回分）
   - クレジット残高の表示・管理
   - クレジット不足時の通知

4. **決済処理**
   - Polarを使用した決済処理
   - **サブスクリプション**: 月額980円 → 50クレジット/月
   - **都度購入プラン**: 複数の価格帯とクレジット数の組み合わせ
     - 価格とクレジット量で差別化
     - 小規模な購入に対応
   - サブスクリプション管理（更新・キャンセル）
   - 都度購入履歴の管理

5. **画像管理・履歴**
   - Cloudflare R2への画像保存
   - **画像履歴の閲覧機能**
     - 過去に生成した画像の一覧表示
     - 生成日時、プロンプト、画像プレビューの表示
     - ページネーション・検索機能
   - **画像ダウンロード機能**
     - 個別画像のダウンロード
     - 複数画像の一括ダウンロード（要確認）
     - 広告プラットフォーム対応形式でのエクスポート
   - ユーザーごとの画像管理
   - 画像の削除機能

6. **AI画像編集**
   - 生成した画像を選択・アップロード
   - プロンプトベースの画像編集
     - テキストプロンプトで編集指示を入力
     - Nano Banana Proを使用して画像を編集
   - 編集内容の例:
     - 画像の一部修正・変更
     - スタイル変更
     - 色調調整
     - オブジェクトの追加・削除
   - 編集前後の比較表示
   - 編集された画像の保存・ダウンロード
   - 編集履歴の管理

### UI/UX要件
- **言語**: 日本語UIのみ（初期リリース）
- **レスポンシブデザイン**: モバイル・デスクトップ対応
- **モダンなUI**: 最新のUXベストプラクティスに準拠
- **デザインポリシー**: Design Themaのアルバムを参考にしたデザイン

#### ランディングページ
- **焦点**: ランディングページを重視
- **無料開始ボタン**: 
  - ランディングページから「無料開始」ボタンを配置
  - クリック後、ダッシュボードまたは画像生成画面へ遷移
  - 未ログインの場合はGoogle認証を経由

#### 画像生成フロー
- **テンプレート機能**: 複数のテンプレートを用意
  - ユーザーがテンプレートを選択
  - 選択したテンプレートに基づいて日本語フォームを表示
  - フォームに入力した内容で画像を生成
  - テンプレートは広告タイプ別（Facebook、Instagram、バナー等）に分類

## 確認が必要な項目

### ✅ 確認完了

1. **Nano Banana Pro**: 
   - ✅ **確認済み**: Gemini 3 Pro Image Preview (`gemini-3-pro-image-preview`)
   - API提供元: Google (Gemini API / Vertex AI)
   - APIキー取得: Google AI Studioで発行
   - 実装方法: Gemini API (REST) または Vertex AI

2. **Gemini 3.0**: 
   - ✅ 2025年11月18日にリリース済み
   - ✅ API仕様確認済み: `generativelanguage.googleapis.com/v1beta`
   - ✅ 利用方法確認済み: Google AI StudioでAPIキー取得

### 🟡 ビジネス判断が必要な項目

3. **クレジット消費**: 
   - 1回の画像生成で消費するクレジット数（推奨: 1クレジット/回）
   - 画像編集で消費するクレジット数（推奨: 1クレジット/回、または生成と同じ）

4. **サブスクリプション更新**: 
   - クレジットのリセットタイミング（推奨: 月初め、または購入日から30日後）

5. **都度購入プランの詳細**: 
   - 具体的な価格帯とクレジット数の組み合わせ
   - 推奨案:
     - 500円 → 10クレジット
     - 1,000円 → 25クレジット
     - 2,000円 → 50クレジット
   - 都度購入クレジットの有効期限（推奨: 無期限、または1年間）

6. **初期テンプレート**: 
   - テンプレートの数（推奨: 5-10個）
   - カテゴリ別の内訳（Facebook、Instagram、バナー等）
   - テンプレートのデザイン・内容

### 🟢 技術実装で決定可能（推奨設定あり）

7. **画像生成タイムアウト**: 推奨: 60秒
8. **画像ファイルサイズ**: Facebook仕様に準拠（最大30MB）
9. **デプロイ環境**: 推奨: Vercel（Next.jsとの統合が容易）
10. **環境変数管理**: 推奨: Vercel環境変数、または.env.local
11. **エラーハンドリング**: 標準的なエラーハンドリングパターンを実装
12. **ローディング状態**: 標準的なローディングUIを実装

### 📋 オプション項目（後で追加可能）

13. **利用規約・プライバシーポリシー**: 初期リリース時は簡易版、後で詳細化
14. **お問い合わせ機能**: 初期はメールアドレス表示、後でフォーム追加
15. **管理者機能**: 初期は不要、後で追加検討
16. **メール通知**: 初期は不要、後で追加検討
17. **SNSシェア機能**: 初期は不要、後で追加検討
18. **"NextOath"**: プロジェクト名として使用するか、ライブラリ/サービス名か（後で決定可能）

## データベーススキーマ

### ユーザーテーブル (users)
```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  image TEXT,
  google_id TEXT UNIQUE,
  credits INTEGER DEFAULT 5,
  subscription_status TEXT DEFAULT 'free', -- 'free', 'active', 'cancelled'
  subscription_start_date DATETIME,
  subscription_end_date DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### 画像テーブル (images)
```sql
CREATE TABLE images (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  prompt TEXT NOT NULL,
  catch_copy TEXT,
  template_id TEXT,
  image_url TEXT NOT NULL, -- Cloudflare R2 URL
  image_size TEXT, -- '2K', '4K'
  image_format TEXT, -- 'JPEG', 'PNG'
  platform_type TEXT, -- 'facebook', 'instagram', 'banner', etc.
  is_edited BOOLEAN DEFAULT FALSE,
  original_image_id TEXT, -- 編集元の画像ID（編集の場合）
  credits_used INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (original_image_id) REFERENCES images(id) ON DELETE SET NULL
);
```

### テンプレートテーブル (templates)
```sql
CREATE TABLE templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT, -- 'facebook', 'instagram', 'banner', etc.
  preview_image_url TEXT,
  default_prompt TEXT,
  default_size TEXT,
  default_format TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### 決済履歴テーブル (payments)
```sql
CREATE TABLE payments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  polar_payment_id TEXT UNIQUE,
  amount INTEGER NOT NULL,
  currency TEXT DEFAULT 'JPY',
  payment_type TEXT NOT NULL, -- 'subscription', 'one_time'
  credits_granted INTEGER NOT NULL,
  status TEXT NOT NULL, -- 'pending', 'completed', 'failed', 'refunded'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### セッションテーブル (sessions) - NextAuth用
```sql
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  session_token TEXT UNIQUE NOT NULL,
  user_id TEXT NOT NULL,
  expires DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### アカウントテーブル (accounts) - NextAuth用
```sql
CREATE TABLE accounts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  type TEXT NOT NULL,
  provider TEXT NOT NULL,
  provider_account_id TEXT NOT NULL,
  refresh_token TEXT,
  access_token TEXT,
  expires_at INTEGER,
  token_type TEXT,
  scope TEXT,
  id_token TEXT,
  session_state TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(provider, provider_account_id)
);
```

### 認証トークンテーブル (verification_tokens) - NextAuth用
```sql
CREATE TABLE verification_tokens (
  identifier TEXT NOT NULL,
  token TEXT NOT NULL,
  expires DATETIME NOT NULL,
  PRIMARY KEY (identifier, token)
);
```

## 開発フェーズ（予定）

1. **Phase 1**: プロジェクトセットアップ・基本構造・データベーススキーマ実装
2. **Phase 2**: NextAuth認証システム実装（Google認証）
3. **Phase 3**: ランディングページ・UI/UX実装（日本語対応、Design Thema参考）
4. **Phase 4**: テンプレート機能実装
5. **Phase 5**: Nano Banana Pro (Gemini 3 Pro Image Preview) API統合・画像生成機能
   - Gemini APIキー取得・設定
   - `@google/genai` SDK統合
   - `gemini-3-pro-image-preview` モデルでの画像生成実装
   - base64画像データのデコード・保存処理
6. **Phase 6**: Polar決済システム統合
7. **Phase 7**: 画像プレビュー・ダウンロード機能
8. **Phase 8**: 画像管理・履歴機能（閲覧・ダウンロード）
9. **Phase 9**: AI画像編集機能
10. **Phase 10**: テスト・デプロイ

## 技術実装の推奨設定

### API統合（Nano Banana Pro / Gemini 3.0）

#### 基本設定
- **使用モデル**: `gemini-3-pro-image-preview` (Gemini 3 Pro Image Preview)
- **API経路**: Gemini API (Google AI for Developers経由) - 初期実装
- **エンドポイント**: `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image-preview:generateContent`
- **認証**: APIキー（環境変数 `GEMINI_API_KEY`）
- **APIキー取得**: [Google AI Studio](https://aistudio.google.com/) で発行

#### 実装方法
- **SDK**: `@google/genai` (JavaScript/TypeScript) 推奨
- **レスポンス形式**: JSON（base64エンコードされた画像データを含む）
- **画像取得**: レスポンスの `response.candidates[0].content.parts[].inlineData.data` をbase64デコード
- **画像保存**: デコードしたBufferをCloudflare R2にアップロード

#### 実装例（参考）
```typescript
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const response = await ai.models.generateContent({
  model: "gemini-3-pro-image-preview",
  contents: "プロンプトテキスト",
});

// 画像データの取得
for (const part of response.candidates[0].content.parts) {
  if (part.inlineData) {
    const buffer = Buffer.from(part.inlineData.data, "base64");
    // Cloudflare R2にアップロード
  }
}
```

### パフォーマンス・制限
- **画像生成タイムアウト**: 60秒
- **APIレート制限**: Gemini APIの制限に準拠（実装時に確認）
- **同時生成数**: ユーザーあたり1件まで（キューイング機能で対応）
- **最大リトライ回数**: 3回

### デプロイ・インフラ
- **デプロイ環境**: Vercel（推奨）
- **環境変数管理**: Vercel環境変数 + .env.local（開発環境）
- **ログ・モニタリング**: Vercel Analytics + カスタムログ（初期は簡易版）

### セキュリティ
- **認証**: NextAuth.js（Google OAuth）
- **APIキー管理**: 環境変数で管理、GitHubにコミットしない
- **画像アクセス**: Cloudflare R2の署名付きURL（有効期限付き）

### エラーハンドリング
- **標準エラーメッセージ**: 日本語で分かりやすいメッセージを表示
- **ローディング状態**: スケルトンUIまたはプログレスバー
- **エラーログ**: サーバーサイドで記録、ユーザーには簡易メッセージ

## 次のステップ

### 優先度1（開発開始前に必須）
1. ✅ **Nano Banana Proの確認**: 完了（`gemini-3-pro-image-preview`、Gemini API経由）
2. **Gemini 3.0 API**: Google AI StudioでAPIキー取得・テスト実施
   - APIキー発行: [Google AI Studio](https://aistudio.google.com/)
   - テスト: REST APIまたはSDKで疎通確認

### 優先度2（開発初期に決定）
3. **クレジット消費数**: 1クレジット/回で実装開始
4. **初期テンプレート**: 5-10個のテンプレートを準備
5. **都度購入プラン**: 上記推奨案で実装開始

### 優先度3（後で追加可能）
6. 利用規約・プライバシーポリシー
7. お問い合わせ機能
8. 管理者機能

上記の確認項目について回答いただき次第、詳細な要件を更新いたします。

