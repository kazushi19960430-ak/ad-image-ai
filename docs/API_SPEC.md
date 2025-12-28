# API仕様書

## Nano Banana Pro (Gemini 3 Pro Image Preview)

### 基本情報
- **モデルID**: `gemini-3-pro-image-preview`
- **API提供元**: Google
- **エンドポイント**: `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image-preview:generateContent`
- **認証**: APIキー（`x-goog-api-key` ヘッダー）

### リクエスト例

```typescript
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const response = await ai.models.generateContent({
  model: "gemini-3-pro-image-preview",
  contents: "プロンプトテキスト",
});
```

### レスポンス形式

```typescript
{
  candidates: [{
    content: {
      parts: [{
        inlineData: {
          mimeType: "image/png",
          data: "base64エンコードされた画像データ"
        }
      }]
    }
  }]
}
```

### 画像データの取得

```typescript
for (const part of response.candidates[0].content.parts) {
  if (part.inlineData) {
    const buffer = Buffer.from(part.inlineData.data, "base64");
    // Cloudflare R2にアップロード
  }
}
```

### エラーハンドリング
- タイムアウト: 60秒
- リトライ: 最大3回
- レート制限: APIの制限に準拠

## Polar決済API

### 基本情報
- **サービス**: Polar.sh
- **ドキュメント**: [Polar Documentation](https://docs.polar.sh/)
- **認証**: APIキー

### 主な機能
- サブスクリプション作成
- 都度購入処理
- 決済履歴取得
- Webhook受信

### 実装時の確認事項
- APIキーの取得方法
- Webhookエンドポイントの設定
- サンドボックス環境の利用

## Cloudflare R2

### 基本情報
- **サービス**: Cloudflare R2
- **API**: S3互換API
- **認証**: Access Key ID / Secret Access Key

### 主な操作
- 画像のアップロード
- 画像の取得（署名付きURL）
- 画像の削除

### 実装例（AWS SDK使用）

```typescript
import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";

const s3Client = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY!,
  },
});

// アップロード
await s3Client.send(new PutObjectCommand({
  Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME!,
  Key: `images/${imageId}.png`,
  Body: buffer,
  ContentType: "image/png",
}));
```

## Turso Database

### 基本情報
- **サービス**: Turso
- **データベース**: SQLite（分散型）
- **接続**: libSQLクライアント
- **MCPサーバー**: 利用可能（AIアシスタントとの統合）

### 接続方法

```typescript
import { createClient } from "@libsql/client";

const client = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN!,
});
```

### 主な操作
- クエリ実行
- トランザクション
- マイグレーション

### Turso MCPサーバー

**Model Context Protocol (MCP) サーバー**を使用することで、AIアシスタントがTursoデータベースと直接やり取りできます。

#### 機能
- **データベース操作**: データベースの作成・削除・一覧表示
- **テーブル操作**: テーブルの一覧表示、構造取得、データの挿入・更新・削除
- **クエリ実行**: SELECTクエリの実行、スキーマ変更（CREATE TABLE、ALTER TABLE、DROP TABLE等）

#### 設定方法

1. **MCPサーバーのインストール**:
```bash
npm install -g @modelcontextprotocol/server-turso
```

2. **Cursor設定** (`.cursor/mcp.json` または設定ファイル):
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

3. **環境変数の設定**:
```env
TURSO_DATABASE_URL=libsql://your-database-url
TURSO_AUTH_TOKEN=your-auth-token
```

#### メリット
- AIアシスタントが自然言語でデータベース操作を実行可能
- スキーマ変更やクエリの実行を効率化
- 開発中のデータベース操作が容易

#### 参考資料
- [Turso MCP Server公式ブログ](https://turso.tech/blog/introducing-the-turso-database-mcp-server)

## NextAuth.js

### 基本情報
- **ライブラリ**: NextAuth.js (Auth.js)
- **認証プロバイダー**: Google OAuth

### 設定

```typescript
// app/api/auth/[...nextauth]/route.ts
import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  // データベースアダプター（Turso）
  adapter: TursoAdapter(client),
};

export default NextAuth(authOptions);
```

## 環境変数一覧

```env
# Gemini API
GEMINI_API_KEY=

# Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
NEXTAUTH_URL=
NEXTAUTH_SECRET=

# Turso Database
TURSO_DATABASE_URL=
TURSO_AUTH_TOKEN=

# Cloudflare R2
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_R2_ACCESS_KEY_ID=
CLOUDFLARE_R2_SECRET_ACCESS_KEY=
CLOUDFLARE_R2_BUCKET_NAME=

# Polar
POLAR_API_KEY=
POLAR_WEBHOOK_SECRET=
```

