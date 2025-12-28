# デプロイ手順書

## デプロイ環境

- **推奨プラットフォーム**: Vercel
- **代替案**: AWS、GCP、その他

## Vercelへのデプロイ

### 1. 事前準備

- [ ] Vercelアカウントの作成
- [ ] GitHubリポジトリとの連携
- [ ] 環境変数の準備

### 2. プロジェクトのセットアップ

1. Vercelダッシュボードで「New Project」をクリック
2. GitHubリポジトリを選択
3. プロジェクト設定:
   - Framework Preset: Next.js
   - Root Directory: `./`
   - Build Command: `npm run build`
   - Output Directory: `.next`

### 3. 環境変数の設定

Vercelダッシュボード > Settings > Environment Variables で以下を設定:

```
# Next.js
NEXTAUTH_URL=https://your-domain.vercel.app
NEXTAUTH_SECRET=your-secret-key

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Gemini API
GEMINI_API_KEY=your-gemini-api-key

# Turso Database
TURSO_DATABASE_URL=libsql://your-database-url
TURSO_AUTH_TOKEN=your-turso-auth-token

# Cloudflare R2
CLOUDFLARE_ACCOUNT_ID=your-account-id
CLOUDFLARE_R2_ACCESS_KEY_ID=your-access-key-id
CLOUDFLARE_R2_SECRET_ACCESS_KEY=your-secret-access-key
CLOUDFLARE_R2_BUCKET_NAME=your-bucket-name
CLOUDFLARE_R2_PUBLIC_URL=https://your-public-url.r2.dev

# Polar
POLAR_API_KEY=your-polar-api-key
POLAR_WEBHOOK_SECRET=your-webhook-secret
```

### 4. Google OAuth設定の更新

本番環境のURLをGoogle Cloud Consoleに追加:

1. [Google Cloud Console](https://console.cloud.google.com/) にアクセス
2. OAuth 2.0 クライアントIDの設定を開く
3. 承認済みのリダイレクトURIに追加:
   - `https://your-domain.vercel.app/api/auth/callback/google`

### 5. デプロイ

```bash
# 自動デプロイ（GitHubにプッシュすると自動）
git push origin main

# または手動デプロイ
vercel --prod
```

### 6. デプロイ後の確認

- [ ] サイトが正常に表示される
- [ ] 認証が動作する
- [ ] APIエンドポイントが動作する
- [ ] 画像生成が動作する
- [ ] 決済が動作する（テスト環境で）

## データベースのセットアップ

### Turso Database

1. 本番環境用のデータベースを作成
2. マイグレーションを実行:

```bash
turso db migrations apply <production-database-name>
```

3. 初期データを投入（テンプレートなど）

## Cloudflare R2の設定

1. 本番環境用のバケットを作成
2. カスタムドメインの設定（オプション）
3. CORS設定の確認

## Polar Webhook設定

1. PolarダッシュボードでWebhook URLを設定:
   - `https://your-domain.vercel.app/api/webhooks/polar`
2. Webhookシークレットを環境変数に設定

## ドメイン設定

### カスタムドメインの追加

1. Vercelダッシュボード > Settings > Domains
2. ドメインを追加
3. DNS設定を更新

## モニタリング

### Vercel Analytics

- VercelダッシュボードでAnalyticsを有効化
- パフォーマンスメトリクスを確認

### エラーログ

- Vercelのログを確認
- 必要に応じてSentryなどのサービスを統合

## ロールバック

### 以前のバージョンに戻す

1. Vercelダッシュボード > Deployments
2. ロールバックしたいデプロイを選択
3. 「Promote to Production」をクリック

## 環境別設定

### プレビュー環境

- プルリクエストごとに自動的にプレビュー環境が作成される
- 環境変数は本番環境とは別に設定可能

### ステージング環境

- 必要に応じてステージング環境を設定
- 本番環境と同じ設定でテスト可能

## トラブルシューティング

### ビルドエラー

- ログを確認
- 環境変数が正しく設定されているか確認
- 依存関係の問題を確認

### ランタイムエラー

- Vercelのログを確認
- エラーメッセージを確認
- 環境変数の漏洩がないか確認

### パフォーマンス問題

- Vercel Analyticsで確認
- 画像の最適化を確認
- データベースクエリの最適化を確認

## セキュリティチェックリスト

- [ ] 環境変数が正しく設定されている
- [ ] APIキーが漏洩していない
- [ ] HTTPSが有効になっている
- [ ] CORS設定が適切
- [ ] 認証が正しく動作している
- [ ] エラーメッセージに機密情報が含まれていない

