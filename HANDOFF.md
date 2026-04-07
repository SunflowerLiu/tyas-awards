# TYAS 提名系統 - 轉移指南

## 目前進度

系統已完成核心功能，可以在本機運行測試：

| 功能 | 狀態 |
|------|------|
| 登入頁面 (Google OAuth + 開發模式) | ✅ 完成 |
| 教師端 - 查看分配的獎項 | ✅ 完成 |
| 教師端 - 提名學生表單 | ✅ 完成 |
| 管理員 - Dashboard 總覽 | ✅ 完成 |
| 管理員 - 教師/學生/獎項管理 (試算表介面) | ✅ 完成 |
| 管理員 - 投票權限設定 | ✅ 完成 |
| 管理員 - 投票進度監測 | ✅ 完成 |
| 管理員 - 報表匯出 (Excel/PDF) | ✅ 完成 |
| Google OAuth 實際連線 | ⏳ 需設定 credentials |
| Vercel 部署 | ⏳ 待測試 |
| 學校伺服器部署 | ⏳ 待 IT 配合 |

## 轉移到另一台電腦的步驟

### 方法一：透過 OneDrive（最簡單）

你的專案在 OneDrive 裡，所以另一台電腦只要登入同一個 OneDrive 帳號，
檔案會自動同步。但 `node_modules` 需要重新安裝。

在新電腦上：

```bash
# 1. 打開終端機，進入專案目錄
cd "你的OneDrive路徑/桌面/10_Work/TYAS/Awards/End of Year Awards/tyas-awards"

# 2. 確認有 Node.js（需要 v18 以上）
node -v

# 3. 安裝依賴套件
npm install

# 4. 初始化資料庫（填入測試資料）
npm run db:seed

# 5. 啟動開發伺服器
npm run dev
```

然後打開瀏覽器前往 http://localhost:3000

### 方法二：用 Git + GitHub（推薦，更安全）

```bash
# 在目前的電腦上，先初始化 Git 並推送
cd "桌面/10_Work/TYAS/Awards/End of Year Awards/tyas-awards"
git init
git add .
git commit -m "Initial commit: TYAS Awards nomination system"

# 在 GitHub 建立一個新的 private repo，然後：
git remote add origin https://github.com/你的帳號/tyas-awards.git
git push -u origin main

# 在新電腦上
git clone https://github.com/你的帳號/tyas-awards.git
cd tyas-awards
npm install
npm run db:seed
npm run dev
```

## 需要安裝的軟體

| 軟體 | 版本 | 用途 |
|------|------|------|
| Node.js | v18+ | JavaScript 執行環境 |
| npm | 隨 Node.js 安裝 | 套件管理 |

下載：https://nodejs.org/ （選 LTS 版本）

## 常用指令

```bash
npm run dev        # 啟動開發伺服器 (http://localhost:3000)
npm run build      # 打包正式版本
npm run start      # 啟動正式版本
npm run db:seed    # 重新填入測試資料（會清空現有資料）
```

## 測試登入

開發模式下，登入頁面底部有快速登入按鈕：
- **Admin** → 管理員介面 (`admin@tyas.edu.tw`)
- **Teacher ES** → 國小教師 (`chen@tyas.edu.tw`)
- **Teacher MS** → 國中教師 (`lin@tyas.edu.tw`)
- **Teacher HS** → 高中教師 (`huang@tyas.edu.tw`)

## 正式使用前需要做的事

### 1. 設定 Google OAuth（讓教師用 Google 帳號登入）

1. 前往 https://console.cloud.google.com/
2. 建立專案 → 啟用 Google+ API
3. 建立 OAuth 2.0 用戶端 ID
4. 在 `.env` 檔案中填入：
   ```
   GOOGLE_CLIENT_ID=你的client_id
   GOOGLE_CLIENT_SECRET=你的client_secret
   ```

### 2. 修改測試資料為真實資料

編輯 `scripts/seed.ts`，把教師和學生改成真實名單，然後執行：
```bash
npm run db:seed
```

或者透過管理員介面直接新增/編輯教師和學生。

## 檔案結構簡介

```
tyas-awards/
├── data/awards.db          ← SQLite 資料庫（所有資料都在這）
├── scripts/seed.ts         ← 測試資料產生腳本
├── src/
│   ├── app/
│   │   ├── admin/          ← 管理員頁面（7個子頁面）
│   │   ├── teacher/        ← 教師頁面（Dashboard + 提名表單）
│   │   ├── login/          ← 登入頁
│   │   └── api/            ← API 路由（資料讀寫）
│   └── lib/
│       ├── db.ts           ← 資料庫操作（最重要的檔案）
│       ├── auth.ts         ← Google OAuth 設定
│       └── dev-auth.ts     ← 開發模式登入輔助
├── .env                    ← 環境變數（密鑰等）
└── package.json            ← 專案設定
```

## 遇到問題？

1. `npm install` 失敗 → 確認 Node.js 版本 >= 18
2. `npm run dev` 失敗 → 確認在 `tyas-awards` 目錄下執行
3. 頁面空白 → 檢查終端機有無錯誤訊息
4. 資料庫錯誤 → 執行 `npm run db:seed` 重建資料庫
