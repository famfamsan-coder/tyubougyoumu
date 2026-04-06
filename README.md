# 厨房管理システム（gyomu-kanri）

飲食店向けの業務管理Webアプリです。お知らせ・朝礼メモ・OODAループ・衛生チェックリスト・清掃管理を一元管理できます。

## 機能一覧

| 機能 | 説明 |
|---|---|
| ダッシュボード | 本日のサマリー・朝礼メモ入力 |
| お知らせ・メモ | 朝礼メモ投稿・事前登録・当日表示 |
| OODAループ | 気づき→分析→決定→実行のカンバンボード管理 |
| 自己チェック | 体温・健康状態・身だしなみの日次チェック |
| 洗浄消毒チェック | 調理器具・設備の洗浄確認 |
| 温度チェック | 冷蔵・冷凍庫の温度記録（基準超過アラート） |
| 清掃リスト | 月間カレンダー形式の清掃スケジュール管理 |
| チェックリスト履歴 | 月別・日別一覧（行政提出用印刷対応） |

---

## 技術スタック

- **フレームワーク**: Next.js 16 (App Router, Turbopack)
- **スタイル**: Tailwind CSS v4
- **言語**: TypeScript
- **DB / Auth**: Supabase (PostgreSQL + Row Level Security)
- **ホスティング**: Vercel (Hobby)

---

## ローカル開発セットアップ

### 1. リポジトリのクローン

```bash
git clone <your-repo-url>
cd gyomu-kanri
```

### 2. パッケージのインストール

```bash
npm install
```

### 3. 環境変数の設定

```bash
cp .env.local.example .env.local
```

`.env.local` を開き、Supabase の接続情報を入力してください（後述）。

### 4. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開いてください。

---

## Supabase プロジェクトの設定

### 1. Supabase プロジェクト作成

1. [https://supabase.com](https://supabase.com) にアクセスしてアカウント作成
2. **New project** からプロジェクトを作成
3. リージョン: **Northeast Asia (Tokyo)** を推奨

### 2. テーブル作成

Supabase ダッシュボードの **SQL Editor** を開き、以下のファイルの内容を貼り付けて実行してください。

```
supabase/migrations/001_initial_schema.sql
```

### 3. 認証設定

1. **Authentication > Settings** から **Email provider** が有効になっていることを確認
2. **Authentication > Users** から初期管理者アカウントを作成
   - 「Add user」→ メールアドレス・パスワードを設定

### 4. 環境変数の取得

Supabase ダッシュボードの **Settings > API** から以下を取得し `.env.local` に設定:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 5. スタッフレコードの作成

認証ユーザーを作成後、SQL Editor で以下を実行してスタッフテーブルに紐付けます:

```sql
INSERT INTO staff (auth_id, name, role)
VALUES (
  '（Supabase AuthのユーザーUUID）',
  '山田 太郎',
  'admin'
);
```

ユーザーUUIDは **Authentication > Users** の一覧から確認できます。

---

## Vercel へのデプロイ

### 1. GitHub リポジトリを作成してプッシュ

```bash
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/<your-username>/gyomu-kanri.git
git push -u origin main
```

### 2. Vercel にインポート

1. [https://vercel.com](https://vercel.com) にログイン
2. **Add New > Project** から GitHub リポジトリをインポート
3. **Framework Preset**: Next.js（自動検出）

### 3. 環境変数の設定

Vercel の **Settings > Environment Variables** に以下を追加:

| 変数名 | 値 |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | SupabaseプロジェクトのURL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabaseの匿名キー |

### 4. デプロイ

**Deploy** ボタンを押せば自動ビルド・デプロイが実行されます。

---

## 環境変数の説明

| 変数名 | 必須 | 説明 |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Supabaseプロジェクトエンドポイント |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | 公開用匿名キー（RLSで保護） |

> **注意**: `NEXT_PUBLIC_` プレフィックスのため、クライアント側にも公開されます。Supabase の Row Level Security（RLS）が有効になっているので、認証済みユーザーのみデータアクセスできます。

---

## Supabase 無料枠の注意事項

- **7日間アクセスがないとプロジェクトが一時停止**されます
- 定期的にアプリにアクセスするか、Supabaseダッシュボードから手動で再開してください
- 本番運用では有料プランへのアップグレードを推奨

---

## ライセンス

MIT
