import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "..", "data", "awards.db");

const db = new Database(dbPath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

const uid = () => crypto.randomUUID();

// Create tables
db.exec(`
  DROP TABLE IF EXISTS nominations;
  DROP TABLE IF EXISTS voting_permissions;
  DROP TABLE IF EXISTS awards;
  DROP TABLE IF EXISTS students;
  DROP TABLE IF EXISTS teachers;

  CREATE TABLE teachers (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
    department TEXT NOT NULL, is_admin INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE students (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, grade INTEGER NOT NULL,
    class_name TEXT NOT NULL, department TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE awards (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL,
    grade_min INTEGER NOT NULL, grade_max INTEGER NOT NULL,
    department TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
    criteria TEXT NOT NULL DEFAULT '', max_nominees INTEGER NOT NULL DEFAULT 2,
    is_active INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE voting_permissions (
    id TEXT PRIMARY KEY, teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    award_id TEXT NOT NULL REFERENCES awards(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(teacher_id, award_id)
  );
  CREATE TABLE nominations (
    id TEXT PRIMARY KEY, teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    award_id TEXT NOT NULL REFERENCES awards(id) ON DELETE CASCADE,
    student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    reason TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(teacher_id, award_id, student_id)
  );
`);

// ===== TEACHERS =====
const insertTeacher = db.prepare("INSERT INTO teachers (id, name, email, department, is_admin) VALUES (?, ?, ?, ?, ?)");
const teacherData = [
  { name: "Admin User", email: "admin@tyas.edu.tw", department: "ALL", isAdmin: 1 },
  { name: "Ms. Chen", email: "chen@tyas.edu.tw", department: "ES", isAdmin: 0 },
  { name: "Mr. Wang", email: "wang@tyas.edu.tw", department: "ES", isAdmin: 0 },
  { name: "Ms. Lin", email: "lin@tyas.edu.tw", department: "MS", isAdmin: 0 },
  { name: "Mr. Lee", email: "lee@tyas.edu.tw", department: "MS", isAdmin: 0 },
  { name: "Ms. Huang", email: "huang@tyas.edu.tw", department: "HS", isAdmin: 0 },
  { name: "Mr. Davis", email: "davis@tyas.edu.tw", department: "HS", isAdmin: 0 },
  { name: "Ms. Park", email: "park@tyas.edu.tw", department: "ES", isAdmin: 0 },
  { name: "Mr. Kim", email: "kim@tyas.edu.tw", department: "MS", isAdmin: 0 },
  { name: "Ms. Johnson", email: "johnson@tyas.edu.tw", department: "HS", isAdmin: 0 },
];
const teachers: { id: string; name: string; department: string; isAdmin: number }[] = [];
for (const t of teacherData) {
  const id = uid();
  insertTeacher.run(id, t.name, t.email, t.department, t.isAdmin);
  teachers.push({ id, name: t.name, department: t.department, isAdmin: t.isAdmin });
}

// ===== STUDENTS =====
const insertStudent = db.prepare("INSERT INTO students (id, name, grade, class_name, department) VALUES (?, ?, ?, ?, ?)");
const studentData = [
  { name: "Aaron", grade: 1, cls: "G1", dept: "ES" },
  { name: "Ellie", grade: 1, cls: "G1", dept: "ES" },
  { name: "Jared", grade: 1, cls: "G1", dept: "ES" },
  { name: "Danny", grade: 1, cls: "G1", dept: "ES" },
  { name: "Luna", grade: 2, cls: "G2", dept: "ES" },
  { name: "Sunny", grade: 2, cls: "G2", dept: "ES" },
  { name: "Austin", grade: 2, cls: "G2", dept: "ES" },
  { name: "Bella", grade: 2, cls: "G2", dept: "ES" },
  { name: "James", grade: 3, cls: "G3", dept: "ES" },
  { name: "Kevin", grade: 3, cls: "G3", dept: "ES" },
  { name: "Mia", grade: 3, cls: "G3", dept: "ES" },
  { name: "Soho", grade: 3, cls: "G3", dept: "ES" },
  { name: "Caleb", grade: 4, cls: "G4A", dept: "ES" },
  { name: "Sunha", grade: 4, cls: "G4A", dept: "ES" },
  { name: "Lydia", grade: 4, cls: "G4A", dept: "ES" },
  { name: "Thomas", grade: 4, cls: "G4B", dept: "ES" },
  { name: "Felicia", grade: 4, cls: "G4B", dept: "ES" },
  { name: "Lucy", grade: 4, cls: "G4B", dept: "ES" },
  { name: "Ella", grade: 5, cls: "G5", dept: "ES" },
  { name: "Hailey", grade: 5, cls: "G5", dept: "ES" },
  { name: "Queenie", grade: 5, cls: "G5", dept: "ES" },
  { name: "Taeyang", grade: 5, cls: "G5", dept: "ES" },
  { name: "Eddy", grade: 6, cls: "G6", dept: "MS" },
  { name: "Jake", grade: 6, cls: "G6", dept: "MS" },
  { name: "Sally", grade: 6, cls: "G6", dept: "MS" },
  { name: "Natalie", grade: 6, cls: "G6", dept: "MS" },
  { name: "Lena", grade: 7, cls: "G7A", dept: "MS" },
  { name: "Elwin", grade: 7, cls: "G7A", dept: "MS" },
  { name: "Anthony", grade: 7, cls: "G7A", dept: "MS" },
  { name: "Cody", grade: 7, cls: "G7B", dept: "MS" },
  { name: "Mike", grade: 7, cls: "G7B", dept: "MS" },
  { name: "Josh", grade: 7, cls: "G7B", dept: "MS" },
  { name: "Katrina", grade: 8, cls: "G8", dept: "MS" },
  { name: "Irene", grade: 8, cls: "G8", dept: "MS" },
  { name: "Benjamin", grade: 8, cls: "G8", dept: "MS" },
  { name: "Cherry", grade: 8, cls: "G8", dept: "MS" },
  { name: "Alexander", grade: 9, cls: "G9", dept: "HS" },
  { name: "Rosalie", grade: 9, cls: "G9", dept: "HS" },
  { name: "Lina", grade: 9, cls: "G9", dept: "HS" },
  { name: "Emily", grade: 10, cls: "G10", dept: "HS" },
  { name: "Jonus", grade: 10, cls: "G10", dept: "HS" },
  { name: "Stephen", grade: 10, cls: "G10", dept: "HS" },
  { name: "Morris", grade: 11, cls: "G11", dept: "HS" },
  { name: "Kae", grade: 11, cls: "G11", dept: "HS" },
  { name: "Jeff", grade: 11, cls: "G11", dept: "HS" },
  { name: "Austin C.", grade: 11, cls: "G11", dept: "HS" },
  { name: "Joy", grade: 12, cls: "G12", dept: "HS" },
  { name: "Logan", grade: 12, cls: "G12", dept: "HS" },
  { name: "Enrin", grade: 12, cls: "G12", dept: "HS" },
  { name: "Angelina", grade: 12, cls: "G12", dept: "HS" },
];
for (const s of studentData) {
  insertStudent.run(uid(), s.name, s.grade, s.cls, s.dept);
}

// ===== AWARDS =====
const insertAward = db.prepare("INSERT INTO awards (id, name, category, grade_min, grade_max, department, description, criteria, max_nominees, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
let sortOrder = 0;

const awardIds: Record<string, string> = {};
function addAward(name: string, category: string, gradeMin: number, gradeMax: number, dept: string, desc: string, criteria: string, maxNom: number) {
  const id = uid();
  insertAward.run(id, name, category, gradeMin, gradeMax, dept, desc, criteria, maxNom, sortOrder++);
  awardIds[name] = id;
  return id;
}

// General awards
addAward("Grade Completion", "general", 1, 4, "ES", "Completing their grade", "Every student gets one award", 99);
addAward("Most-Improved Award", "general", 1, 12, "ALL", "Students who have made the most social/academic/lingual progress", "1. Social, academic, or linguistic improvement\n2. Based on teacher recommendations\n3. 1-2 students per grade", 2);
addAward("School Spirit", "general", 1, 12, "ALL", "Participated in student activities, initiative, dedication to school community", "1. Teacher nominations\n2. One student per school level", 1);
addAward("Citizenship Award", "general", 1, 12, "ALL", "Students who have represented TYAS in outside activities", "1. Participated in outside events or competitions\n2. Music, art, sports, MUN, WSC, etc.", 10);
addAward("Community Service Award", "general", 9, 12, "HS", "Top student(s) with the most volunteer hours", "1. Most volunteer hours throughout the year\n2. Awarded to one student unless a tie", 2);
addAward("Commitment Award", "general", 1, 12, "ALL", "Student who has not missed a day of school or fewest days", "1. Highest attendance throughout the year\n2. One or more students per grade level", 5);

// Academic - Core
for (const subj of ["English Language Arts", "Science", "Social Studies", "Mathematics", "Technology"]) {
  addAward(`${subj} Achievement`, "academic_core", 1, 12, "ALL", `Academic Achievement in ${subj}`, "1. 90-100% average across all quarters\n2. Shows significant interest\n3. One student per subject per grade", 2);
}

// Academic - Specialty
for (const subj of ["Music", "Computer", "Art", "Physical Education", "STEM"]) {
  addAward(`${subj} Achievement`, "academic_specialty", 1, 12, "ALL", `Academic Achievement in ${subj}`, "1. 90-100% average\n2. Shows significant interest\n3. One student per subject per grade", 2);
}

// Academic - Languages
for (const lang of [
  { n: "Chinese (Advanced)", min: 1, max: 8 }, { n: "Chinese (Beginner)", min: 1, max: 8 },
  { n: "Spanish", min: 6, max: 8 }, { n: "Spanish I", min: 9, max: 12 }, { n: "Spanish II", min: 9, max: 12 },
]) {
  addAward(`${lang.n} Achievement`, "academic_language", lang.min, lang.max, "ALL", `Academic Achievement in ${lang.n}`, "1. Outstanding performance in language study\n2. One student per grade", 2);
}

// Academic - Electives
for (const el of [
  { n: "Journalism", min: 6, max: 8 }, { n: "Digital Publication", min: 9, max: 12 },
  { n: "Mythology", min: 6, max: 8 }, { n: "Electronics", min: 6, max: 8 },
  { n: "Website Design", min: 6, max: 8 }, { n: "Global Issues", min: 9, max: 12 },
  { n: "Musical Theater Production", min: 9, max: 12 },
]) {
  addAward(`${el.n} Achievement`, "academic_elective", el.min, el.max, "ALL", `Academic Achievement in ${el.n}`, "1. Outstanding performance\n2. One student per grade", 2);
}

// Academic - AP
for (const ap of ["AP Chinese", "AP English Literature & Composition", "AP Psychology", "AP Physics 1", "AP Computer Science", "AP Art"]) {
  addAward(`${ap} Achievement`, "academic_ap", 9, 12, "HS", `Academic Achievement in ${ap}`, "1. Outstanding performance in AP course\n2. One student per course", 2);
}

// ===== VOTING PERMISSIONS =====
const insertPerm = db.prepare("INSERT OR IGNORE INTO voting_permissions (id, teacher_id, award_id) VALUES (?, ?, ?)");
const allAwards = db.prepare("SELECT * FROM awards").all() as { id: string; category: string; department: string; grade_min: number; grade_max: number }[];
const nonAdminTeachers = teachers.filter(t => !t.isAdmin);

// General awards -> all matching teachers
const generalAwards = allAwards.filter(a => a.category === "general");
for (const teacher of nonAdminTeachers) {
  for (const award of generalAwards) {
    if (award.department === "ALL" || award.department === teacher.department) {
      insertPerm.run(uid(), teacher.id, award.id);
    }
  }
}

// Academic awards -> 2 teachers per department match
const academicAwards = allAwards.filter(a => a.category.startsWith("academic_"));
for (const award of academicAwards) {
  const matching = nonAdminTeachers.filter(t => {
    if (award.department !== "ALL" && award.department !== t.department) return false;
    if (t.department === "ES" && award.grade_min <= 5) return true;
    if (t.department === "MS" && award.grade_max >= 6 && award.grade_min <= 8) return true;
    if (t.department === "HS" && award.grade_max >= 9) return true;
    return false;
  });
  for (const teacher of matching.slice(0, 2)) {
    insertPerm.run(uid(), teacher.id, award.id);
  }
}

// Count results
const counts = {
  teachers: (db.prepare("SELECT COUNT(*) as c FROM teachers").get() as { c: number }).c,
  students: (db.prepare("SELECT COUNT(*) as c FROM students").get() as { c: number }).c,
  awards: (db.prepare("SELECT COUNT(*) as c FROM awards").get() as { c: number }).c,
  permissions: (db.prepare("SELECT COUNT(*) as c FROM voting_permissions").get() as { c: number }).c,
};

console.log("Seed completed!");
console.log(`  Teachers: ${counts.teachers}`);
console.log(`  Students: ${counts.students}`);
console.log(`  Awards: ${counts.awards}`);
console.log(`  Voting Permissions: ${counts.permissions}`);

db.close();
