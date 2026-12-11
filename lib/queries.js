import crypto from "crypto";
import { getPool } from "./mysql";

export async function createInterview({ mockId, jsonMockResp, jobPosition, jobDesc, jobExperience, createdBy }) {
  const pool = getPool();
  await pool.execute(
    "INSERT INTO MockInterview (mockId, jsonMockResp, jobPosition, jobDesc, jobExperience, createdBy) VALUES (?, ?, ?, ?, ?, ?)",
    [mockId, jsonMockResp, jobPosition, jobDesc, jobExperience, createdBy]
  );
  return { mockId };
}

export async function getInterview(mockId, email) {
  const pool = getPool();
  const [rows] = await pool.execute(
    "SELECT mockId, jsonMockResp, jobPosition, jobDesc, jobExperience, createdAt FROM MockInterview WHERE mockId = ? AND createdBy = ? LIMIT 1",
    [mockId, email]
  );
  return rows[0] || null;
}

export async function listInterviews(email) {
  const pool = getPool();
  const [rows] = await pool.execute(
    "SELECT mockId, jobPosition, jobExperience, createdAt FROM MockInterview WHERE createdBy = ? ORDER BY id DESC",
    [email]
  );
  return rows;
}

export async function deleteInterview(mockId, email) {
  const pool = getPool();
  const [result] = await pool.execute("DELETE FROM MockInterview WHERE mockId = ? AND createdBy = ?", [mockId, email]);
  return result.affectedRows > 0;
}

export async function saveAnswer({ mockId, question, correctAns, userAns, feedback, rating, userEmail }) {
  const pool = getPool();
  const questionHash = crypto.createHash("sha256").update(question).digest("hex");
  await pool.execute(
    "INSERT INTO userAnswer (mockId, question, questionHash, correctAns, userAns, feedback, rating, userEmail) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE correctAns = VALUES(correctAns), userAns = VALUES(userAns), feedback = VALUES(feedback), rating = VALUES(rating), userEmail = VALUES(userEmail), createdAt = CURRENT_TIMESTAMP",
    [mockId, question, questionHash, correctAns, userAns, feedback, rating, userEmail]
  );
}

export async function getAnswers(mockId, email) {
  const pool = getPool();
  const [rows] = await pool.execute(
    "SELECT a.id, a.question, a.correctAns, a.userAns, a.feedback, a.rating, a.createdAt FROM userAnswer a INNER JOIN MockInterview m ON m.mockId = a.mockId WHERE a.mockId = ? AND m.createdBy = ? ORDER BY a.id ASC",
    [mockId, email]
  );
  return rows;
}

export async function getDashboardData(email) {
  const pool = getPool();
  const [interviews, scoreRows, firstRows, latestRows] = await Promise.all([
    pool.execute("SELECT COUNT(*) AS totalInterviews FROM MockInterview WHERE createdBy = ?", [email]),
    pool.execute("SELECT MAX(a.rating) AS bestScore, AVG(a.rating) AS averageScore FROM userAnswer a INNER JOIN MockInterview m ON m.mockId = a.mockId WHERE m.createdBy = ?", [email]),
    pool.execute("SELECT a.rating FROM userAnswer a INNER JOIN MockInterview m ON m.mockId = a.mockId WHERE m.createdBy = ? AND a.rating IS NOT NULL ORDER BY a.createdAt ASC, a.id ASC LIMIT 1", [email]),
    pool.execute("SELECT a.rating FROM userAnswer a INNER JOIN MockInterview m ON m.mockId = a.mockId WHERE m.createdBy = ? AND a.rating IS NOT NULL ORDER BY a.createdAt DESC, a.id DESC LIMIT 1", [email]),
  ]);
  const first = firstRows[0][0]?.rating;
  const latest = latestRows[0][0]?.rating;
  const improvementRate = first === undefined || latest === undefined || first === 0 ? 0 : Math.round(((latest - first) / first) * 100);
  return { totalInterviews: interviews[0][0].totalInterviews, bestScore: scoreRows[0][0].bestScore, averageScore: scoreRows[0][0].averageScore, improvementRate };
}
