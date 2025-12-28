# 環境変数・設定管理

## 開発環境のセットアップ

### 1. 必要なアカウント・サービス

- [ ] Google AI Studio（Gemini APIキー取得）
- [ ] Google Cloud Console（OAuth設定）
- [ ] Turso（データベース）
- [ ] Cloudflare R2（画像ストレージ）
- [ ] Polar（決済）
- [ ] Vercel（デプロイ、オプション）

### 2. 環境変数の設定

#### ローカル開発環境（`.env.local`）

```env
# Next.js
NODE_ENV=development
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here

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

### 3. 各サービスの設定手順

#### Google AI Studio（Gemini APIキー）

1. [Google AI Studio](https://aistudio.google.com/) にアクセス
2. APIキーを発行
3. `.env.local` に `GEMINI_API_KEY` として設定

#### Google OAuth設定

1. [Google Cloud Console](https://console.cloud.google.com/) にアクセス
2. プロジェクトを作成
3. OAuth同意画面を設定
4. 認証情報 > OAuth 2.0 クライアントIDを作成
5. 承認済みのリダイレクトURIに `http://localhost:3000/api/auth/callback/google` を追加
6. クライアントIDとシークレットを `.env.local` に設定

#### Turso Database

1. [Turso](https://turso.tech/) にサインアップ
2. データベースを作成
3. データベースURLと認証トークンを取得
4. `.env.local` に設定

#### Turso MCPサーバー（オプション・推奨）

AIアシスタント（Cursor等）とTursoデータベースを統合する場合：

1. **MCPサーバーのインストール**:
```bash
npm install -g @modelcontextprotocol/server-turso
```

2. **Cursor設定ファイルの作成** (`.cursor/mcp.json`):
```json
{
  "mcpServers": {
    "turso": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-turso"
      ],
      "env": {
        "TURSO_DATABASE_URL": "libsql://your-database-url",
        "TURSO_AUTH_TOKEN": "your-auth-token"
      }
    }
  }
}
```

3. **環境変数の設定**（既に設定済みの場合は不要）:
```env
TURSO_DATABASE_URL=libsql://your-database-url
TURSO_AUTH_TOKEN=your-auth-token
```

**メリット**:
- AIアシスタントが自然言語でデータベース操作を実行可能
- スキーマ変更やクエリの実行が効率化
- 開発中のデータベース操作が容易

#### Cloudflare R2

1. [Cloudflare Dashboard](https://dash.cloudflare.com/) にログイン
2. R2を有効化
3. バケットを作成
4. APIトークンを作成
5. `.env.local` に設定

#### Polar

1. [Polar.sh](https://polar.sh/) にサインアップ
2. プロダクトを作成
3. APIキーを取得
4. Webhookシークレットを設定
5. `.env.local` に設定

### 4. 環境変数の検証

```bash
# 環境変数が正しく設定されているか確認
npm run dev
```

### 5. 本番環境（Vercel）

Vercelのダッシュボードで環境変数を設定：

1. プロジェクト設定 > Environment Variables
2. 各環境変数を追加
3. 本番環境、プレビュー環境、開発環境で適切に設定

### 6. セキュリティ注意事項

- `.env.local` はGitにコミットしない（`.gitignore`に含まれていることを確認）
- 本番環境のAPIキーは厳重に管理
- 定期的にAPIキーをローテーション
- 環境変数の漏洩を防ぐため、ログに出力しない

### 7. トラブルシューティング

#### 環境変数が読み込まれない

- `.env.local` がプロジェクトルートにあるか確認
- Next.jsを再起動
- 変数名のタイポを確認

#### APIキーが無効

- 各サービスのダッシュボードでAPIキーの有効性を確認
- レート制限に達していないか確認
- 権限設定を確認

