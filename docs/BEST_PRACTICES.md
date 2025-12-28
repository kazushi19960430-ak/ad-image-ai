# ベストプラクティス・セキュリティガイドライン

## 目次

1. [セキュリティ全般](#セキュリティ全般)
2. [新規ユーザー作成時のデータ保護](#新規ユーザー作成時のデータ保護)
3. [Next.js セキュリティ](#nextjs-セキュリティ)
4. [NextAuth.js セキュリティ](#nextauthjs-セキュリティ)
5. [データベースセキュリティ](#データベースセキュリティ)
6. [API セキュリティ](#api-セキュリティ)
7. [画像アップロードセキュリティ](#画像アップロードセキュリティ)
8. [決済セキュリティ](#決済セキュリティ)
9. [コード品質](#コード品質)
10. [パフォーマンス最適化](#パフォーマンス最適化)

---

## セキュリティ全般

### 基本原則

1. **最小権限の原則**: 必要最小限の権限のみを付与
2. **防御的プログラミング**: すべての入力を検証・サニタイズ
3. **エラーメッセージ**: 機密情報を含めない
4. **ログ管理**: 機密情報をログに出力しない
5. **依存関係の管理**: 定期的にセキュリティアップデートを確認

### 環境変数の管理

```typescript
// ❌ 悪い例: クライアントサイドでAPIキーを露出
const apiKey = "hardcoded-key";

// ✅ 良い例: 環境変数で管理（サーバーサイドのみ）
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  throw new Error("GEMINI_API_KEY is not set");
}
```

### セキュリティヘッダーの設定

```typescript
// next.config.ts
const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on'
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload'
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN'
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff'
  },
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block'
  },
  {
    key: 'Referrer-Policy',
    value: 'origin-when-cross-origin'
  }
];
```

---

## 新規ユーザー作成時のデータ保護

### 🔒 必須: データスキーマ保護チェックリスト

#### 1. 入力検証（Input Validation）

```typescript
// ✅ 良い例: Zodを使用したスキーマ検証
import { z } from 'zod';

const userSchema = z.object({
  email: z.string().email().max(255),
  name: z.string().min(1).max(100).trim(),
  google_id: z.string().uuid(),
});

// ユーザー作成時の検証
export async function createUser(data: unknown) {
  // 1. スキーマ検証
  const validatedData = userSchema.parse(data);
  
  // 2. 重複チェック
  const existingUser = await db.query(
    'SELECT id FROM users WHERE email = ? OR google_id = ?',
    [validatedData.email, validatedData.google_id]
  );
  
  if (existingUser.length > 0) {
    throw new Error('User already exists');
  }
  
  // 3. データのサニタイズ（必要に応じて）
  const sanitizedData = {
    ...validatedData,
    name: sanitizeHtml(validatedData.name), // HTMLタグの除去
  };
  
  // 4. データベースへの保存
  return await db.execute(
    'INSERT INTO users (id, email, name, google_id, credits) VALUES (?, ?, ?, ?, ?)',
    [
      generateId(),
      sanitizedData.email,
      sanitizedData.name,
      sanitizedData.google_id,
      5, // デフォルトクレジット
    ]
  );
}
```

#### 2. SQLインジェクション対策

```typescript
// ❌ 悪い例: SQLインジェクションの脆弱性
const query = `SELECT * FROM users WHERE email = '${email}'`;

// ✅ 良い例: パラメータ化クエリを使用
const query = 'SELECT * FROM users WHERE email = ?';
const result = await db.execute(query, [email]);
```

#### 3. データ型の検証

```typescript
// ✅ 型安全性を確保
interface UserCreateInput {
  email: string;
  name: string;
  google_id: string;
  image?: string;
}

// 型チェック + ランタイム検証
function validateUserInput(input: unknown): UserCreateInput {
  if (typeof input !== 'object' || input === null) {
    throw new Error('Invalid input');
  }
  
  const user = input as Partial<UserCreateInput>;
  
  if (!user.email || typeof user.email !== 'string') {
    throw new Error('Email is required and must be a string');
  }
  
  if (!user.name || typeof user.name !== 'string') {
    throw new Error('Name is required and must be a string');
  }
  
  if (!user.google_id || typeof user.google_id !== 'string') {
    throw new Error('Google ID is required and must be a string');
  }
  
  return {
    email: user.email,
    name: user.name,
    google_id: user.google_id,
    image: user.image,
  };
}
```

#### 4. データスキーマの制約

```sql
-- ✅ データベースレベルでの制約
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,  -- UNIQUE制約で重複防止
  name TEXT NOT NULL CHECK(length(name) > 0 AND length(name) <= 100),
  google_id TEXT UNIQUE NOT NULL,
  credits INTEGER DEFAULT 5 CHECK(credits >= 0),  -- 負の値防止
  subscription_status TEXT DEFAULT 'free' CHECK(subscription_status IN ('free', 'active', 'cancelled')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### 5. トランザクション管理

```typescript
// ✅ トランザクションで一貫性を保証
export async function createUserWithDefaults(data: UserCreateInput) {
  const client = await db.getClient();
  
  try {
    await client.beginTransaction();
    
    // 1. ユーザー作成
    const userId = generateId();
    await client.execute(
      'INSERT INTO users (id, email, name, google_id, credits) VALUES (?, ?, ?, ?, ?)',
      [userId, data.email, data.name, data.google_id, 5]
    );
    
    // 2. 初期データの設定（必要に応じて）
    // ...
    
    await client.commit();
    return userId;
  } catch (error) {
    await client.rollback();
    throw error;
  } finally {
    client.release();
  }
}
```

#### 6. レート制限

```typescript
// ✅ ユーザー作成のレート制限
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(5, '1 h'), // 1時間に5回まで
});

export async function createUserWithRateLimit(data: UserCreateInput) {
  const ip = getClientIP();
  const { success } = await ratelimit.limit(ip);
  
  if (!success) {
    throw new Error('Too many requests. Please try again later.');
  }
  
  return await createUser(data);
}
```

#### 7. データのサニタイズ

```typescript
// ✅ HTML/スクリプトタグの除去
import DOMPurify from 'isomorphic-dompurify';

function sanitizeUserInput(input: string): string {
  // HTMLタグの除去
  const sanitized = DOMPurify.sanitize(input, { 
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: []
  });
  
  // 改行・タブの正規化
  return sanitized.trim().replace(/\s+/g, ' ');
}
```

---

## Next.js セキュリティ

### 1. Server Components の活用

```typescript
// ✅ サーバーサイドでのみ機密データを処理
// app/dashboard/page.tsx
export default async function DashboardPage() {
  const session = await getServerSession();
  if (!session) {
    redirect('/login');
  }
  
  // サーバーサイドでデータ取得
  const user = await getUserData(session.user.id);
  
  return <Dashboard user={user} />;
}
```

### 2. API Route の保護

```typescript
// ✅ 認証チェック
// app/api/images/route.ts
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  
  if (!session || !session.user) {
    return new Response('Unauthorized', { status: 401 });
  }
  
  // 認証済みユーザーのみ処理
  const body = await request.json();
  // ...
}
```

### 3. CSRF 対策

```typescript
// ✅ Next.jsはデフォルトでCSRF対策済み
// 追加の保護が必要な場合
import { csrf } from '@/lib/csrf';

export async function POST(request: Request) {
  await csrf(request);
  // ...
}
```

### 4. XSS 対策

```typescript
// ✅ ReactはデフォルトでXSS対策済み
// 危険なHTMLを表示する場合はサニタイズ
import DOMPurify from 'isomorphic-dompurify';

function SafeHTML({ html }: { html: string }) {
  const sanitized = DOMPurify.sanitize(html);
  return <div dangerouslySetInnerHTML={{ __html: sanitized }} />;
}
```

---

## NextAuth.js セキュリティ

### 1. セッション管理

```typescript
// ✅ セキュアなセッション設定
export const authOptions: NextAuthOptions = {
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30日
  },
  jwt: {
    maxAge: 30 * 24 * 60 * 60,
  },
  cookies: {
    sessionToken: {
      name: `__Secure-next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
  },
};
```

### 2. ユーザー作成時の検証

```typescript
// ✅ NextAuthコールバックでの検証
export const authOptions: NextAuthOptions = {
  callbacks: {
    async signIn({ user, account, profile }) {
      // Google認証の場合のみ許可
      if (account?.provider !== 'google') {
        return false;
      }
      
      // メールドメインの検証（必要に応じて）
      // if (!user.email?.endsWith('@allowed-domain.com')) {
      //   return false;
      // }
      
      return true;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub as string;
      }
      return session;
    },
  },
};
```

---

## データベースセキュリティ

### 1. パラメータ化クエリ

```typescript
// ✅ すべてのクエリでパラメータ化を使用
const result = await db.execute(
  'SELECT * FROM users WHERE email = ? AND id = ?',
  [email, userId]
);
```

### 2. 接続プールの設定

```typescript
// ✅ 接続数の制限
const client = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN!,
  maxConnections: 10, // 接続数の制限
});
```

### 3. データベースバックアップ

- 定期的なバックアップの実施
- バックアップの暗号化
- 復旧テストの実施

---

## API セキュリティ

### 1. API キーの管理

```typescript
// ✅ サーバーサイドでのみAPIキーを使用
// app/api/generate/route.ts
export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('API key not configured');
  }
  
  // APIキーはサーバーサイドでのみ使用
  const response = await fetch('https://generativelanguage.googleapis.com/...', {
    headers: {
      'x-goog-api-key': apiKey,
    },
  });
}
```

### 2. レート制限

```typescript
// ✅ APIエンドポイントでのレート制限
import { Ratelimit } from '@upstash/ratelimit';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '1 m'), // 1分に10回
});

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return new Response('Unauthorized', { status: 401 });
  }
  
  const { success } = await ratelimit.limit(session.user.id);
  if (!success) {
    return new Response('Too many requests', { status: 429 });
  }
  
  // 処理続行
}
```

---

## 画像アップロードセキュリティ

### 1. ファイルタイプの検証

```typescript
// ✅ 許可されたファイルタイプのみ受け入れ
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png'];
const MAX_FILE_SIZE = 30 * 1024 * 1024; // 30MB

export async function uploadImage(file: File) {
  // MIMEタイプの検証
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    throw new Error('Invalid file type');
  }
  
  // ファイルサイズの検証
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('File too large');
  }
  
  // 実際のファイルタイプの検証（Magic Number）
  const buffer = await file.arrayBuffer();
  const isValid = await validateImageType(buffer);
  if (!isValid) {
    throw new Error('Invalid image file');
  }
  
  // アップロード処理
}
```

### 2. ファイル名のサニタイズ

```typescript
// ✅ 安全なファイル名の生成
function generateSafeFileName(originalName: string): string {
  const ext = originalName.split('.').pop();
  const safeName = crypto.randomUUID();
  return `${safeName}.${ext}`;
}
```

---

## 決済セキュリティ

### 1. Webhook の検証

```typescript
// ✅ Polar Webhookの署名検証
import crypto from 'crypto';

export async function verifyPolarWebhook(
  payload: string,
  signature: string
): Promise<boolean> {
  const secret = process.env.POLAR_WEBHOOK_SECRET!;
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}
```

### 2. 決済データの保護

```typescript
// ✅ 決済情報はログに出力しない
export async function processPayment(data: PaymentData) {
  // ❌ ログに決済情報を出力しない
  // console.log('Payment data:', data);
  
  // ✅ 必要最小限の情報のみログ
  console.log('Payment processed:', { 
    userId: data.userId, 
    amount: data.amount,
    status: 'processing'
  });
}
```

---

## コード品質

### 1. TypeScript の活用

```typescript
// ✅ 型安全性を確保
interface User {
  id: string;
  email: string;
  name: string;
  credits: number;
}

function getUser(id: string): Promise<User> {
  // 型安全な実装
}
```

### 2. エラーハンドリング

```typescript
// ✅ 適切なエラーハンドリング
export async function createUser(data: UserCreateInput) {
  try {
    return await db.execute(/* ... */);
  } catch (error) {
    // 機密情報を含めない
    console.error('User creation failed:', error);
    throw new Error('Failed to create user');
  }
}
```

---

## パフォーマンス最適化

### 1. データベースクエリの最適化

```typescript
// ✅ インデックスを活用
// ✅ N+1問題の回避
const users = await db.execute('SELECT * FROM users WHERE id IN (?)', [userIds]);
```

### 2. キャッシュの活用

```typescript
// ✅ 適切なキャッシュ戦略
import { unstable_cache } from 'next/cache';

const getCachedUser = unstable_cache(
  async (id: string) => getUser(id),
  ['user'],
  { revalidate: 3600 } // 1時間
);
```

---

## チェックリスト

### 新規ユーザー作成時の必須チェック

- [ ] 入力検証（Zod等のスキーマ検証）
- [ ] SQLインジェクション対策（パラメータ化クエリ）
- [ ] データ型の検証
- [ ] データベース制約（UNIQUE、CHECK等）
- [ ] トランザクション管理
- [ ] レート制限
- [ ] データのサニタイズ
- [ ] エラーハンドリング（機密情報の漏洩防止）
- [ ] ログ管理（機密情報の除外）

### セキュリティ全般

- [ ] 環境変数の適切な管理
- [ ] セキュリティヘッダーの設定
- [ ] HTTPSの強制
- [ ] 認証・認可の実装
- [ ] CSRF対策
- [ ] XSS対策
- [ ] 依存関係のセキュリティ監査

---

## 参考リソース

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Next.js Security](https://nextjs.org/docs/app/building-your-application/configuring/security-headers)
- [NextAuth.js Security](https://next-auth.js.org/configuration/options#security)
- [Turso Security](https://docs.turso.tech/)

