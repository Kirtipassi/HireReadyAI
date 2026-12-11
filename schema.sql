CREATE TABLE MockInterview (
  id INT AUTO_INCREMENT PRIMARY KEY,
  jsonMockResp LONGTEXT NOT NULL,
  jobPosition VARCHAR(255) NOT NULL,
  jobDesc TEXT NOT NULL,
  jobExperience VARCHAR(50) NOT NULL,
  createdBy VARCHAR(255) NOT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  mockId CHAR(36) NOT NULL UNIQUE,
  INDEX idx_mock_interview_created_by (createdBy)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE userAnswer (
  id INT AUTO_INCREMENT PRIMARY KEY,
  mockId CHAR(36) NOT NULL,
  question TEXT NOT NULL,
  questionHash CHAR(64) NOT NULL,
  correctAns TEXT,
  userAns TEXT,
  feedback TEXT,
  rating TINYINT NULL,
  userEmail VARCHAR(255) NOT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_answer_mock FOREIGN KEY (mockId) REFERENCES MockInterview(mockId) ON DELETE CASCADE,
  UNIQUE KEY uq_user_answer_question (mockId, questionHash),
  INDEX idx_user_answer_mock_id (mockId),
  INDEX idx_user_answer_email (userEmail)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
