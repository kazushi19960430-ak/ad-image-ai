# 開発ガイドライン

## プロジェクト構造

```
ad-image-ai/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   ├── (auth)/            # 認証関連ページ
│   ├── dashboard/         # ダッシュボード
│   ├── generate/          # 画像生成ページ
│   ├── history/           # 画像履歴ページ
│   └── layout.tsx         # ルートレイアウト
├── components/            # Reactコンポーネント
│   ├── ui/               # 基本UIコンポーネント
│   └── features/         # 機能別コンポーネント
├── lib/                   # ユーティリティ・ライブラリ
│   ├── db/               # データベース関連
│   ├── api/              # APIクライアント
│   └── utils/            # ヘルパー関数
├── types/                 # TypeScript型定義
├── public/                # 静的ファイル
└── docs/                 # ドキュメント
```

## コーディング規約

### TypeScript

- 型安全性を重視
- `any` の使用を避ける
- インターフェースと型エイリアスを適切に使用

### コンポーネント

- 関数コンポーネントを使用
- コンポーネント名はPascalCase
- Propsは型定義を必ず記述

```typescript
interface ImageCardProps {
  image: Image;
  onDelete?: (id: string) => void;
}

export function ImageCard({ image, onDelete }: ImageCardProps) {
  // ...
}
```

### ファイル命名

- コンポーネント: `PascalCase.tsx`
- ユーティリティ: `camelCase.ts`
- 型定義: `camelCase.ts` または `types.ts`

### エラーハンドリング

```typescript
try {
  const result = await apiCall();
  return { success: true, data: result };
} catch (error) {
  console.error('Error:', error);
  return { success: false, error: error.message };
}
```

## 開発フロー

### 1. ブランチ戦略

- `main`: 本番環境
- `develop`: 開発環境
- `feature/*`: 機能開発
- `fix/*`: バグ修正

### 2. コミットメッセージ

```
feat: 画像生成機能の追加
fix: クレジット計算のバグ修正
docs: API仕様書の更新
refactor: コンポーネントのリファクタリング
```

### 3. プルリクエスト

- タイトルに変更内容を明記
- 説明に変更の理由を記載
- 関連するIssue番号を記載

## テスト

### ユニットテスト

```typescript
// __tests__/utils/credit.test.ts
import { calculateCredits } from '@/lib/utils/credit';

describe('calculateCredits', () => {
  it('should calculate credits correctly', () => {
    expect(calculateCredits(10, 2)).toBe(8);
  });
});
```

### 統合テスト

- APIエンドポイントのテスト
- データベース操作のテスト

### E2Eテスト

- PlaywrightまたはCypressを使用
- 主要なユーザーフローのテスト

## パフォーマンス最適化

### 画像最適化

- Next.js Imageコンポーネントを使用
- 画像の遅延読み込み
- 適切なサイズの画像を配信

### データフェッチング

- Server Componentsを活用
- 必要に応じてキャッシュを使用
- ページネーションの実装

### バンドルサイズ

- 動的インポートの活用
- 不要な依存関係の削除
- Tree shakingの確認

## セキュリティ

### APIキーの管理

- 環境変数で管理
- クライアントサイドに露出しない
- 定期的なローテーション

### 認証・認可

- NextAuth.jsを使用
- セッション管理の適切な実装
- CSRF対策

### 入力検証

- ユーザー入力の検証
- SQLインジェクション対策
- XSS対策

## デバッグ

### ログ

```typescript
// 開発環境のみログ出力
if (process.env.NODE_ENV === 'development') {
  console.log('Debug info:', data);
}
```

### エラー追跡

- エラーログの記録
- 本番環境ではSentryなどのサービスを検討

## 依存関係の管理

### パッケージの追加

```bash
npm install <package-name>
```

### パッケージの更新

```bash
npm update
```

### セキュリティ監査

```bash
npm audit
npm audit fix
```

## ドキュメント

- コードコメントを適切に記述
- README.mdを最新に保つ
- 変更時は関連ドキュメントを更新

## Turso MCPサーバーの活用

### MCPサーバーとは

Model Context Protocol (MCP) サーバーを使用することで、AIアシスタント（Cursor等）がTursoデータベースと直接やり取りできます。

### 使用方法

1. **データベース操作**: AIアシスタントに「usersテーブルを作成して」と指示
2. **クエリ実行**: 「最近登録したユーザー10人を取得して」と指示
3. **スキーマ変更**: 「imagesテーブルに新しいカラムを追加して」と指示

### 設定済みの場合

開発中は、AIアシスタントに自然言語でデータベース操作を依頼できます：
- 「usersテーブルの構造を確認して」
- 「サンプルユーザーを3人追加して」
- 「imagesテーブルにインデックスを追加して」

### 注意事項

- 本番環境のデータベースには直接操作しない
- 重要なスキーマ変更はマイグレーションファイルとして管理
- MCPサーバーは開発効率化のためのツール

## 参考リソース

- [Next.js Documentation](https://nextjs.org/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [NextAuth.js Documentation](https://next-auth.js.org/)
- [Turso MCP Server](https://turso.tech/blog/introducing-the-turso-database-mcp-server)

