# データベーススキーマ詳細

## データベース情報

- **サービス**: Turso
- **タイプ**: SQLite（分散型）
- **接続**: libSQLクライアント

## テーブル一覧

### 1. users（ユーザー）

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

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_google_id ON users(google_id);
```

**説明**:
- ユーザー基本情報を保存
- 新規登録時に自動的に5クレジット付与
- サブスクリプション状態を管理

### 2. images（画像）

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
  FOREIGN KEY (original_image_id) REFERENCES images(id) ON DELETE SET NULL,
  FOREIGN KEY (template_id) REFERENCES templates(id) ON DELETE SET NULL
);

CREATE INDEX idx_images_user_id ON images(user_id);
CREATE INDEX idx_images_created_at ON images(created_at);
CREATE INDEX idx_images_template_id ON images(template_id);
```

**説明**:
- 生成・編集された画像のメタデータを保存
- ユーザーごとの画像履歴を管理
- 編集履歴を追跡可能

### 3. templates（テンプレート）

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

CREATE INDEX idx_templates_category ON templates(category);
CREATE INDEX idx_templates_is_active ON templates(is_active);
```

**説明**:
- 画像生成用のテンプレート情報
- カテゴリ別に分類
- デフォルト設定を保持

### 4. payments（決済履歴）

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

CREATE INDEX idx_payments_user_id ON payments(user_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_polar_payment_id ON payments(polar_payment_id);
```

**説明**:
- 決済履歴を保存
- Polar決済IDと連携
- クレジット付与履歴を追跡

### 5. sessions（セッション）- NextAuth用

```sql
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  session_token TEXT UNIQUE NOT NULL,
  user_id TEXT NOT NULL,
  expires DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_session_token ON sessions(session_token);
```

### 6. accounts（アカウント）- NextAuth用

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

CREATE INDEX idx_accounts_user_id ON accounts(user_id);
```

### 7. verification_tokens（認証トークン）- NextAuth用

```sql
CREATE TABLE verification_tokens (
  identifier TEXT NOT NULL,
  token TEXT NOT NULL,
  expires DATETIME NOT NULL,
  PRIMARY KEY (identifier, token)
);
```

## マイグレーション

### 初期マイグレーション

```sql
-- 上記のCREATE TABLE文を順番に実行
```

### マイグレーションツール

Turso CLIを使用してマイグレーションを管理：

```bash
# マイグレーションファイルの作成
turso db migrations create <database-name> <migration-name>

# マイグレーションの適用
turso db migrations apply <database-name>
```

## データの初期投入

### テンプレートデータ

```sql
INSERT INTO templates (id, name, description, category, default_size, default_format, is_active) VALUES
('template-1', 'Facebookフィード広告', 'Facebookフィード用の広告バナー', 'facebook', '1200x628', 'JPEG', TRUE),
('template-2', 'Instagram投稿', 'Instagram投稿用の正方形画像', 'instagram', '1080x1080', 'JPEG', TRUE),
('template-3', 'Facebookストーリーズ', 'Facebookストーリーズ用の縦長画像', 'facebook', '1080x1920', 'JPEG', TRUE);
```

## クエリ例

### ユーザーの画像履歴取得

```sql
SELECT * FROM images 
WHERE user_id = ? 
ORDER BY created_at DESC 
LIMIT 20 OFFSET ?;
```

### ユーザーのクレジット残高取得

```sql
SELECT credits FROM users WHERE id = ?;
```

### クレジット消費

```sql
UPDATE users 
SET credits = credits - ? 
WHERE id = ? AND credits >= ?;
```

### 決済完了時のクレジット付与

```sql
UPDATE users 
SET credits = credits + ? 
WHERE id = ?;
```

