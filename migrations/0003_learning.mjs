// Обучение minders lab: доступ к программам, персональные приглашения и закрытые материалы.
// c_enroll   — у пользователя есть доступ к программе (role: participant | instructor).
// c_invite   — одноразовая ссылка-приглашение. В базе лежит только sha256 токена; после первого открытия
//              ссылка привязывается к аккаунту (used_by) и больше не работает.
// c_file     — материал занятия. Хранится в базе, а не в репозитории: репозиторий публичный.
export const sql = `
CREATE TABLE IF NOT EXISTS c_enroll (entity INTEGER NOT NULL REFERENCES entity(id) ON DELETE CASCADE, program TEXT NOT NULL, role TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (entity, program));
CREATE TABLE IF NOT EXISTS c_invite (
  entity     INTEGER PRIMARY KEY REFERENCES entity(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  email      TEXT NOT NULL,
  name       TEXT,
  program    TEXT NOT NULL,
  role       TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  used_at    INTEGER,
  used_by    INTEGER REFERENCES entity(id) ON DELETE SET NULL,
  revoked    INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS c_invite_email ON c_invite(email);
CREATE TABLE IF NOT EXISTS c_file (
  entity   INTEGER PRIMARY KEY REFERENCES entity(id) ON DELETE CASCADE,
  program  TEXT NOT NULL,
  module   TEXT NOT NULL,
  title    TEXT NOT NULL,
  audience TEXT NOT NULL,
  name     TEXT NOT NULL,
  mime     TEXT NOT NULL,
  size     INTEGER NOT NULL,
  data     BLOB NOT NULL
);
CREATE INDEX IF NOT EXISTS c_file_module ON c_file(program, module);
`;
