import mysql from "mysql2/promise";

const globalForMysql = globalThis;

export function getPool() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required on the server.");
  if (!globalForMysql.mysqlPool) {
    globalForMysql.mysqlPool = mysql.createPool({
      uri: process.env.DATABASE_URL,
      connectionLimit: 10,
      charset: "utf8mb4",
      waitForConnections: true,
    });
  }
  return globalForMysql.mysqlPool;
}
