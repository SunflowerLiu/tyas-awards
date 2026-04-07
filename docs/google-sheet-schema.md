# Google Sheet Schema

這個 MVP 目前會真的寫入 `Nominations` 分頁，其他分頁先作為 master-data / 後續擴充預留。  
程式第一次成功寫入時，會自動補齊缺少的分頁與 header row。

## Spreadsheet Tabs

### `Nominations`

主要寫入表，老師端送出的提名會 append 到這裡。

| Column | Purpose |
| --- | --- |
| `submission_id` | 系統產生的唯一提名 ID |
| `submitted_at` | 送出時間（ISO timestamp） |
| `school_year` | 學年度，例如 `2025-2026` |
| `nomination_cycle` | 提名批次，例如 `EOY Awards` |
| `source_app` | 資料來源，現階段固定 `teacher_portal` |
| `award_id` | 獎項 ID |
| `award_name` | 獎項名稱 |
| `award_type` | 獎項型別 |
| `nomination_status` | 初始寫入為 `pending` |
| `teacher_id` | 提名老師 ID |
| `teacher_name` | 提名老師姓名 |
| `teacher_role` | 老師角色 |
| `teacher_department` | 所屬學部 |
| `student_id` | 學生 ID |
| `student_name` | 學生姓名 |
| `grade` | 年級 |
| `class_code` | 班級代碼，例如 `G7A` |
| `subject_id` | 科目 ID，非學科獎可空白 |
| `subject_name` | 科目名稱，非學科獎可空白 |
| `rationale` | 提名理由 |
| `evidence` | 具體事證 / 例子 |
| `admin_notes` | Admin 後續審核備註 |
| `reviewed_by` | 審核者 |
| `reviewed_at` | 審核時間 |

### `Teachers`

老師主檔與權限範圍。

| Column | Purpose |
| --- | --- |
| `teacher_id` | 老師 ID |
| `teacher_name` | 老師姓名 |
| `department` | ES / MS / HS |
| `role_label` | 角色說明 |
| `homeroom_classes` | 導師班級 |
| `subject_assignments` | 科目與班級配置 |
| `allowed_award_ids` | 可提名獎項 |
| `is_active` | 是否啟用 |
| `updated_at` | 最後更新時間 |

### `Students`

學生主檔。

| Column | Purpose |
| --- | --- |
| `student_id` | 學生 ID |
| `student_name` | 學生姓名 |
| `grade` | 年級 |
| `class_code` | 班級 |
| `department` | ES / MS / HS |
| `is_active` | 是否在籍 |
| `updated_at` | 最後更新時間 |

### `Awards`

獎項設定主檔。

| Column | Purpose |
| --- | --- |
| `award_id` | 獎項 ID |
| `award_name` | 獎項名稱 |
| `award_type` | 型別 |
| `department` | 適用學部 |
| `grade_range_label` | 適用年級 |
| `nominator_role` | 提名角色 |
| `quota_label` | 名額規則 |
| `criteria` | 評選標準 |
| `is_auto` | 是否自動產生 |
| `requires_reason` | 是否需要理由 |
| `updated_at` | 最後更新時間 |

### `Subjects`

Academic Achievement 科目設定主檔。

| Column | Purpose |
| --- | --- |
| `subject_id` | 科目 ID |
| `subject_name` | 科目名稱 |
| `department` | 適用學部 |
| `subject_type` | `core` / `specialty` / `AP` |
| `applies_to_grades` | 適用年級 |
| `updated_at` | 最後更新時間 |

## Required Environment Variables

| Name | Purpose |
| --- | --- |
| `GOOGLE_SHEETS_SPREADSHEET_ID` | 目標 Spreadsheet ID |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Service Account email |
| `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` | Service Account private key，需保留 `\n` |
| `TYAS_AWARD_SCHOOL_YEAR` | 選填，預設 `2025-2026` |
| `TYAS_AWARD_NOMINATION_CYCLE` | 選填，預設 `EOY Awards` |

## Setup Notes

1. 先建立一份 Google Sheet。
2. 把該試算表分享給 service account email，權限至少 `Editor`。
3. 把 `.env.local` 補齊。
4. 第一次送出 nomination 時，系統會自動建立缺少的 tabs 與欄位列。
