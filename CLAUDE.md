@AGENTS.md

# TYAS End-of-Year Awards 提名系統

## 專案概述
取代原本 Google Doc 的年度獎項提名流程，建立網頁版提名系統。
教師登入後看到自己可提名的獎項並進行提名；管理員透過試算表式介面管理所有資料、監測進度、匯出報表。

## 技術架構
- **框架**: Next.js 16 + React 19 + Tailwind CSS 4
- **資料庫**: SQLite (better-sqlite3)，資料檔在 `data/awards.db`
- **認證**: NextAuth.js v5 (Google OAuth)，開發模式有 `/api/dev-login` 快速登入
- **報表匯出**: xlsx (Excel) + jspdf (PDF)
- **部署目標**: Vercel（測試）→ 學校伺服器（正式）

## 目前完成的功能
- ✅ 登入頁（Google OAuth + 開發模式快速登入按鈕）
- ✅ 教師端 Dashboard：查看被分配的獎項、提名進度
- ✅ 教師端提名表單：搜尋學生、選擇、填寫理由、提交
- ✅ 管理員 Dashboard：總覽卡片、各類別完成進度
- ✅ 管理員試算表管理：Teachers / Students / Awards（inline 編輯、新增、刪除）
- ✅ 管理員投票權限設定：教師 × 獎項 矩陣勾選
- ✅ 管理員投票監測：教師完成率、獎項提名狀態（紅黃綠）
- ✅ 管理員報表匯出：選擇類型 + 格式（Excel/PDF）一鍵下載
- ✅ 資料庫已建立並填入測試資料（10 教師、50 學生、34 獎項、98 權限）

## 尚未完成
- ⏳ 設定 Google OAuth credentials（填入 .env 的 GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET）
- ⏳ 把 scripts/seed.ts 中的測試資料換成真實教師/學生名單
- ⏳ 部署到 Vercel 測試
- ⏳ 打包供 IT 部署到學校伺服器

## 重要決策
- 資料庫從 Prisma + SQLite 改為直接用 better-sqlite3（Prisma v7 與 SQLite adapter 相容性問題太多）
- 所有 DB 操作集中在 `src/lib/db.ts`（CRUD 函式 + 型別定義）
- 開發模式用 cookie-based dev-session 繞過 OAuth，方便測試
- 獎項資料來自 2024-2025 年度的 Word 提名表（34 個獎項，涵蓋 general / academic_core / specialty / language / elective / AP）

## 關鍵檔案
- `src/lib/db.ts` — 資料庫 schema、所有 CRUD 函式、型別定義（最重要）
- `src/lib/auth.ts` — NextAuth Google OAuth 設定
- `src/lib/dev-auth.ts` — 開發模式 session 輔助（讀 dev-session cookie）
- `scripts/seed.ts` — 資料庫初始化 + 測試資料
- `src/app/admin/` — 管理員所有頁面（7 個子頁面）
- `src/app/teacher/` — 教師 Dashboard + 提名表單
- `src/app/api/` — 所有 API 路由

## 常用指令
```bash
npm run dev        # 啟動開發伺服器 http://localhost:3000
npm run build      # 打包正式版
npm run start      # 啟動正式版
npm run db:seed    # 重建資料庫 + 填入測試資料
```

## 測試帳號（開發模式）
登入頁底部有 Dev Mode 按鈕，或直接訪問：
- 管理員: `/api/dev-login?email=admin@tyas.edu.tw`
- ES 教師: `/api/dev-login?email=chen@tyas.edu.tw`
- MS 教師: `/api/dev-login?email=lin@tyas.edu.tw`
- HS 教師: `/api/dev-login?email=huang@tyas.edu.tw`
