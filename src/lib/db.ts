import Database from "better-sqlite3";
import path from "path";

const DB_PATH = path.join(process.cwd(), "data", "awards.db");

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH);
    _db.pragma("journal_mode = WAL");
    _db.pragma("foreign_keys = ON");
  }
  return _db;
}

export function initDb() {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS teachers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      department TEXT NOT NULL CHECK(department IN ('ES','MS','HS','ALL')),
      is_admin INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS students (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      grade INTEGER NOT NULL CHECK(grade BETWEEN 1 AND 12),
      class_name TEXT NOT NULL,
      department TEXT NOT NULL CHECK(department IN ('ES','MS','HS')),
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS awards (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      grade_min INTEGER NOT NULL,
      grade_max INTEGER NOT NULL,
      department TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      criteria TEXT NOT NULL DEFAULT '',
      max_nominees INTEGER NOT NULL DEFAULT 2,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS voting_permissions (
      id TEXT PRIMARY KEY,
      teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
      award_id TEXT NOT NULL REFERENCES awards(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(teacher_id, award_id)
    );

    CREATE TABLE IF NOT EXISTS nominations (
      id TEXT PRIMARY KEY,
      teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
      award_id TEXT NOT NULL REFERENCES awards(id) ON DELETE CASCADE,
      student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      reason TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(teacher_id, award_id, student_id)
    );
  `);
}

function uid(): string {
  return crypto.randomUUID();
}

// ===== Teacher CRUD =====
export function getTeachers() {
  return getDb().prepare("SELECT * FROM teachers ORDER BY department, name").all() as Teacher[];
}
export function getTeacherByEmail(email: string) {
  return getDb().prepare("SELECT * FROM teachers WHERE email = ?").get(email) as Teacher | undefined;
}
export function getTeacherById(id: string) {
  return getDb().prepare("SELECT * FROM teachers WHERE id = ?").get(id) as Teacher | undefined;
}
export function createTeacher(data: { name: string; email: string; department: string; is_admin?: number | boolean; is_active?: number | boolean }) {
  const id = uid();
  getDb().prepare(
    "INSERT INTO teachers (id, name, email, department, is_admin, is_active) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(id, data.name, data.email, data.department, data.is_admin ? 1 : 0, data.is_active === undefined || data.is_active ? 1 : 0);
  return id;
}
export function updateTeacher(id: string, data: Partial<Teacher>) {
  const fields: string[] = [];
  const values: unknown[] = [];
  for (const [key, val] of Object.entries(data)) {
    if (key === "id" || key === "created_at") continue;
    fields.push(`${key} = ?`);
    values.push(key === "is_admin" || key === "is_active" ? (val ? 1 : 0) : val);
  }
  fields.push("updated_at = datetime('now')");
  values.push(id);
  getDb().prepare(`UPDATE teachers SET ${fields.join(", ")} WHERE id = ?`).run(...values);
}
export function deleteTeacher(id: string) {
  getDb().prepare("DELETE FROM teachers WHERE id = ?").run(id);
}

// ===== Student CRUD =====
export function getStudents() {
  return getDb().prepare("SELECT * FROM students ORDER BY grade, class_name, name").all() as Student[];
}
export function getStudentsByGradeRange(min: number, max: number) {
  return getDb().prepare("SELECT * FROM students WHERE grade BETWEEN ? AND ? AND is_active = 1 ORDER BY grade, class_name, name").all(min, max) as Student[];
}
export function createStudent(data: { name: string; grade: number; class_name: string; department: string; is_active?: number | boolean }) {
  const id = uid();
  getDb().prepare(
    "INSERT INTO students (id, name, grade, class_name, department, is_active) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(id, data.name, data.grade, data.class_name, data.department, data.is_active === undefined || data.is_active ? 1 : 0);
  return id;
}
export function updateStudent(id: string, data: Partial<Student>) {
  const fields: string[] = [];
  const values: unknown[] = [];
  for (const [key, val] of Object.entries(data)) {
    if (key === "id" || key === "created_at") continue;
    fields.push(`${key} = ?`);
    values.push(key === "is_active" ? (val ? 1 : 0) : val);
  }
  fields.push("updated_at = datetime('now')");
  values.push(id);
  getDb().prepare(`UPDATE students SET ${fields.join(", ")} WHERE id = ?`).run(...values);
}
export function deleteStudent(id: string) {
  getDb().prepare("DELETE FROM students WHERE id = ?").run(id);
}

// ===== Award CRUD =====
export function getAwards() {
  return getDb().prepare("SELECT * FROM awards ORDER BY sort_order, name").all() as Award[];
}
export function getAwardById(id: string) {
  return getDb().prepare("SELECT * FROM awards WHERE id = ?").get(id) as Award | undefined;
}
export function createAward(data: { name: string; category: string; grade_min: number; grade_max: number; department: string; description?: string; criteria?: string; max_nominees?: number; is_active?: number | boolean; sort_order?: number }) {
  const id = uid();
  getDb().prepare(
    "INSERT INTO awards (id, name, category, grade_min, grade_max, department, description, criteria, max_nominees, is_active, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).run(id, data.name, data.category, data.grade_min, data.grade_max, data.department, data.description || "", data.criteria || "", data.max_nominees || 2, data.is_active === undefined || data.is_active ? 1 : 0, data.sort_order || 0);
  return id;
}
export function updateAward(id: string, data: Partial<Award>) {
  const fields: string[] = [];
  const values: unknown[] = [];
  for (const [key, val] of Object.entries(data)) {
    if (key === "id" || key === "created_at") continue;
    fields.push(`${key} = ?`);
    values.push(key === "is_active" ? (val ? 1 : 0) : val);
  }
  fields.push("updated_at = datetime('now')");
  values.push(id);
  getDb().prepare(`UPDATE awards SET ${fields.join(", ")} WHERE id = ?`).run(...values);
}
export function deleteAward(id: string) {
  getDb().prepare("DELETE FROM awards WHERE id = ?").run(id);
}

// ===== Voting Permission CRUD =====
export function getPermissions() {
  return getDb().prepare(`
    SELECT vp.*, t.name as teacher_name, t.department as teacher_dept, a.name as award_name
    FROM voting_permissions vp
    JOIN teachers t ON vp.teacher_id = t.id
    JOIN awards a ON vp.award_id = a.id
    ORDER BY t.name, a.sort_order
  `).all() as VotingPermissionJoined[];
}
export function getPermissionsByTeacher(teacherId: string) {
  return getDb().prepare(`
    SELECT vp.*, a.*
    FROM voting_permissions vp
    JOIN awards a ON vp.award_id = a.id
    WHERE vp.teacher_id = ? AND a.is_active = 1
    ORDER BY a.sort_order
  `).all(teacherId) as (VotingPermission & Award)[];
}
export function createPermission(teacherId: string, awardId: string) {
  const id = uid();
  getDb().prepare(
    "INSERT OR IGNORE INTO voting_permissions (id, teacher_id, award_id) VALUES (?, ?, ?)"
  ).run(id, teacherId, awardId);
  return id;
}
export function deletePermission(id: string) {
  getDb().prepare("DELETE FROM voting_permissions WHERE id = ?").run(id);
}
export function deletePermissionByTeacherAward(teacherId: string, awardId: string) {
  getDb().prepare("DELETE FROM voting_permissions WHERE teacher_id = ? AND award_id = ?").run(teacherId, awardId);
}

// ===== Nomination CRUD =====
export function getNominations() {
  return getDb().prepare(`
    SELECT n.*, t.name as teacher_name, a.name as award_name, s.name as student_name, s.grade, s.class_name
    FROM nominations n
    JOIN teachers t ON n.teacher_id = t.id
    JOIN awards a ON n.award_id = a.id
    JOIN students s ON n.student_id = s.id
    ORDER BY a.sort_order, s.grade, s.name
  `).all() as NominationJoined[];
}
export function getNominationsByTeacher(teacherId: string) {
  return getDb().prepare(`
    SELECT n.*, a.name as award_name, s.name as student_name, s.grade, s.class_name
    FROM nominations n
    JOIN awards a ON n.award_id = a.id
    JOIN students s ON n.student_id = s.id
    WHERE n.teacher_id = ?
    ORDER BY a.sort_order, s.grade
  `).all(teacherId) as NominationJoined[];
}
export function getNominationsByAward(awardId: string) {
  return getDb().prepare(`
    SELECT n.*, t.name as teacher_name, s.name as student_name, s.grade, s.class_name
    FROM nominations n
    JOIN teachers t ON n.teacher_id = t.id
    JOIN students s ON n.student_id = s.id
    WHERE n.award_id = ?
    ORDER BY s.grade, s.name
  `).all(awardId) as NominationJoined[];
}
export function createNomination(data: { teacher_id: string; award_id: string; student_id: string; reason?: string }) {
  const id = uid();
  getDb().prepare(
    "INSERT INTO nominations (id, teacher_id, award_id, student_id, reason) VALUES (?, ?, ?, ?, ?)"
  ).run(id, data.teacher_id, data.award_id, data.student_id, data.reason || "");
  return id;
}
export function updateNomination(id: string, data: Partial<{ reason: string; status: string }>) {
  const fields: string[] = [];
  const values: unknown[] = [];
  for (const [key, val] of Object.entries(data)) {
    fields.push(`${key} = ?`);
    values.push(val);
  }
  fields.push("updated_at = datetime('now')");
  values.push(id);
  getDb().prepare(`UPDATE nominations SET ${fields.join(", ")} WHERE id = ?`).run(...values);
}
export function deleteNomination(id: string) {
  getDb().prepare("DELETE FROM nominations WHERE id = ?").run(id);
}

// ===== Dashboard / Stats =====
export function getAwardStats() {
  return getDb().prepare(`
    SELECT
      a.id, a.name, a.category, a.department, a.grade_min, a.grade_max,
      COUNT(DISTINCT n.id) as nomination_count,
      COUNT(DISTINCT CASE WHEN n.status = 'approved' THEN n.id END) as approved_count,
      COUNT(DISTINCT vp.teacher_id) as assigned_teachers,
      COUNT(DISTINCT CASE WHEN n.teacher_id IS NOT NULL THEN vp.teacher_id END) as voted_teachers
    FROM awards a
    LEFT JOIN nominations n ON a.id = n.award_id
    LEFT JOIN voting_permissions vp ON a.id = vp.award_id
    WHERE a.is_active = 1
    GROUP BY a.id
    ORDER BY a.sort_order
  `).all() as AwardStats[];
}
export function getTeacherStats() {
  return getDb().prepare(`
    SELECT
      t.id, t.name, t.email, t.department,
      COUNT(DISTINCT vp.award_id) as assigned_awards,
      COUNT(DISTINCT n.award_id) as nominated_awards
    FROM teachers t
    LEFT JOIN voting_permissions vp ON t.id = vp.teacher_id
    LEFT JOIN nominations n ON t.id = n.teacher_id
    WHERE t.is_admin = 0 AND t.is_active = 1
    GROUP BY t.id
    ORDER BY t.department, t.name
  `).all() as TeacherStats[];
}

// ===== Types =====
export interface Teacher {
  id: string; name: string; email: string; department: string;
  is_admin: number; is_active: number; created_at: string; updated_at: string;
}
export interface Student {
  id: string; name: string; grade: number; class_name: string; department: string;
  is_active: number; created_at: string; updated_at: string;
}
export interface Award {
  id: string; name: string; category: string; grade_min: number; grade_max: number;
  department: string; description: string; criteria: string; max_nominees: number;
  is_active: number; sort_order: number; created_at: string; updated_at: string;
}
export interface VotingPermission {
  id: string; teacher_id: string; award_id: string; created_at: string;
}
export interface VotingPermissionJoined extends VotingPermission {
  teacher_name: string; teacher_dept: string; award_name: string;
}
export interface Nomination {
  id: string; teacher_id: string; award_id: string; student_id: string;
  reason: string; status: string; created_at: string; updated_at: string;
}
export interface NominationJoined extends Nomination {
  teacher_name?: string; award_name: string; student_name: string; grade: number; class_name: string;
}
export interface AwardStats {
  id: string; name: string; category: string; department: string;
  grade_min: number; grade_max: number;
  nomination_count: number; approved_count: number;
  assigned_teachers: number; voted_teachers: number;
}
export interface TeacherStats {
  id: string; name: string; email: string; department: string;
  assigned_awards: number; nominated_awards: number;
}
