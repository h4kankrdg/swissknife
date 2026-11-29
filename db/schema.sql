-- Swiss Knife database schema (Postgres / Neon).
-- Safe to run more than once. Apply with the Neon SQL editor or psql.

-- Admin-edited text for a tool. A row overrides the defaults in lib/tools.ts;
-- no row means the tool uses its built-in text.
CREATE TABLE IF NOT EXISTS tool_content (
  tool_id     text PRIMARY KEY,
  name        text NOT NULL,
  description text NOT NULL,
  aliases     text[] NOT NULL DEFAULT '{}',
  updated_at  timestamptz NOT NULL DEFAULT now(),
  updated_by  text NOT NULL
);

-- Every change, for history and undo. name/description/aliases are NULL for
-- a reset to the built-in text.
CREATE TABLE IF NOT EXISTS tool_content_history (
  id          bigserial PRIMARY KEY,
  tool_id     text NOT NULL,
  name        text,
  description text,
  aliases     text[],
  action      text NOT NULL CHECK (action IN ('edit', 'restore', 'reset')),
  changed_at  timestamptz NOT NULL DEFAULT now(),
  changed_by  text NOT NULL
);
CREATE INDEX IF NOT EXISTS tool_content_history_tool_idx
  ON tool_content_history (tool_id, changed_at DESC);

-- One-time login links. Only a SHA-256 hash of the token is stored.
CREATE TABLE IF NOT EXISTS admin_login_tokens (
  token_hash text PRIMARY KEY,
  email      text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  used_at    timestamptz
);

-- Signed-in admin sessions. Only a SHA-256 hash of the cookie value is stored.
CREATE TABLE IF NOT EXISTS admin_sessions (
  session_hash text PRIMARY KEY,
  email        text NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  expires_at   timestamptz NOT NULL
);

-- Login link requests, for rate limiting by IP and by email.
CREATE TABLE IF NOT EXISTS admin_login_requests (
  id         bigserial PRIMARY KEY,
  ip         text NOT NULL,
  email      text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admin_login_requests_ip_idx ON admin_login_requests (ip, created_at);
CREATE INDEX IF NOT EXISTS admin_login_requests_email_idx ON admin_login_requests (email, created_at);

-- Which tools are hidden and which are Popular (in order). At most one row;
-- no row means every tool is shown and lib/tools.ts decides what is Popular.
CREATE TABLE IF NOT EXISTS display_settings (
  id         boolean PRIMARY KEY DEFAULT true CHECK (id),
  hidden     text[] NOT NULL DEFAULT '{}',
  popular    text[] NOT NULL DEFAULT '{}',
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by text NOT NULL
);

-- Every change to display_settings, for history and undo. hidden/popular are
-- NULL for a reset to the original settings.
CREATE TABLE IF NOT EXISTS display_settings_history (
  id         bigserial PRIMARY KEY,
  hidden     text[],
  popular    text[],
  action     text NOT NULL CHECK (action IN ('edit', 'restore', 'reset')),
  changed_at timestamptz NOT NULL DEFAULT now(),
  changed_by text NOT NULL
);
