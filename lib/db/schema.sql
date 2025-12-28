-- ==================================
-- Advertising Image AI - データベーススキーマ
-- ==================================
-- Turso (SQLite) 用のスキーマ定義

-- ユーザーテーブル
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  image TEXT,
  google_id TEXT UNIQUE,
  credits INTEGER DEFAULT 5 CHECK(credits >= 0),
  subscription_status TEXT DEFAULT 'free' CHECK(subscription_status IN ('free', 'active', 'cancelled')),
  subscription_start_date DATETIME,
  subscription_end_date DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id);

-- 画像テーブル
CREATE TABLE IF NOT EXISTS images (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  prompt TEXT NOT NULL,
  catch_copy TEXT,
  template_id TEXT,
  image_url TEXT NOT NULL,
  image_size TEXT,
  image_format TEXT,
  platform_type TEXT,
  is_edited INTEGER DEFAULT 0,
  original_image_id TEXT,
  credits_used INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (original_image_id) REFERENCES images(id) ON DELETE SET NULL,
  FOREIGN KEY (template_id) REFERENCES templates(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_images_user_id ON images(user_id);
CREATE INDEX IF NOT EXISTS idx_images_created_at ON images(created_at);
CREATE INDEX IF NOT EXISTS idx_images_template_id ON images(template_id);

-- テンプレートテーブル
CREATE TABLE IF NOT EXISTS templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  preview_image_url TEXT,
  default_prompt TEXT,
  default_size TEXT,
  default_format TEXT,
  is_active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_templates_category ON templates(category);
CREATE INDEX IF NOT EXISTS idx_templates_is_active ON templates(is_active);

-- 決済履歴テーブル
CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  polar_payment_id TEXT UNIQUE,
  amount INTEGER NOT NULL,
  currency TEXT DEFAULT 'JPY',
  payment_type TEXT NOT NULL CHECK(payment_type IN ('subscription', 'one_time')),
  credits_granted INTEGER NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('pending', 'completed', 'failed', 'refunded')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_polar_payment_id ON payments(polar_payment_id);

-- セッションテーブル (NextAuth用)
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  session_token TEXT UNIQUE NOT NULL,
  user_id TEXT NOT NULL,
  expires DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_session_token ON sessions(session_token);

-- アカウントテーブル (NextAuth用)
CREATE TABLE IF NOT EXISTS accounts (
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

CREATE INDEX IF NOT EXISTS idx_accounts_user_id ON accounts(user_id);

-- 認証トークンテーブル (NextAuth用)
CREATE TABLE IF NOT EXISTS verification_tokens (
  identifier TEXT NOT NULL,
  token TEXT NOT NULL,
  expires DATETIME NOT NULL,
  PRIMARY KEY (identifier, token)
);

-- 初期テンプレートデータ
INSERT OR IGNORE INTO templates (id, name, description, category, default_size, default_format, is_active) VALUES
('template-fb-feed', 'Facebookフィード広告', 'Facebookフィード用の広告バナー（1200x628px）', 'facebook', '1200x628', 'JPEG', 1),
('template-fb-square', 'Facebook正方形広告', 'Facebook用の正方形広告バナー（1080x1080px）', 'facebook', '1080x1080', 'JPEG', 1),
('template-fb-story', 'Facebookストーリーズ', 'Facebookストーリーズ用の縦長画像（1080x1920px）', 'facebook', '1080x1920', 'JPEG', 1),
('template-ig-post', 'Instagram投稿', 'Instagram投稿用の正方形画像（1080x1080px）', 'instagram', '1080x1080', 'JPEG', 1),
('template-ig-story', 'Instagramストーリーズ', 'Instagramストーリーズ用の縦長画像（1080x1920px）', 'instagram', '1080x1920', 'JPEG', 1),
('template-banner-wide', 'ワイドバナー', '汎用ワイドバナー（1200x300px）', 'banner', '1200x300', 'JPEG', 1);

