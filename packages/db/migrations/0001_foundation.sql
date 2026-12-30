-- Every business table carries workspace_id, and the database itself refuses rows from other workspaces.
CREATE SCHEMA app;
GRANT USAGE ON SCHEMA app TO app_user;

CREATE FUNCTION app.current_workspace() RETURNS uuid LANGUAGE sql STABLE AS
  $$ SELECT nullif(current_setting('app.workspace_id', true), '')::uuid $$;
CREATE FUNCTION app.current_account() RETURNS uuid LANGUAGE sql STABLE AS
  $$ SELECT nullif(current_setting('app.user_id', true), '')::uuid $$;

CREATE TABLE app.users (
  id uuid PRIMARY KEY, name text NOT NULL, email text NOT NULL UNIQUE CHECK (email = lower(email)),
  password_hash text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE app.sessions (
  token_hash text PRIMARY KEY, user_id uuid NOT NULL REFERENCES app.users ON DELETE CASCADE,
  expires_at timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON app.sessions (user_id);

CREATE TABLE app.workspaces (id uuid PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE app.memberships (
  workspace_id uuid NOT NULL REFERENCES app.workspaces ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES app.users ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('owner','admin','manager','member','viewer')),
  PRIMARY KEY (workspace_id, user_id)
);
CREATE INDEX ON app.memberships (user_id);
CREATE TABLE app.business_profiles (
  workspace_id uuid PRIMARY KEY REFERENCES app.workspaces ON DELETE CASCADE,
  answers jsonb NOT NULL, summary text NOT NULL, notices jsonb NOT NULL DEFAULT '[]',
  confirmed_at timestamptz, updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE app.team_agents (
  workspace_id uuid NOT NULL REFERENCES app.workspaces ON DELETE CASCADE,
  agent_id text NOT NULL, reason text NOT NULL, position int NOT NULL, start_now boolean NOT NULL,
  active boolean NOT NULL DEFAULT false, level text NOT NULL DEFAULT 'act_after_approval' CHECK (level IN ('read','draft','act_after_approval')),
  PRIMARY KEY (workspace_id, agent_id)
);
CREATE TABLE app.action_requests (
  id uuid PRIMARY KEY, workspace_id uuid NOT NULL REFERENCES app.workspaces ON DELETE CASCADE,
  agent_id text NOT NULL, action text NOT NULL, title text NOT NULL, payload jsonb NOT NULL, fingerprint text NOT NULL,
  status text NOT NULL CHECK (status IN ('draft','pending','approved','rejected')),
  approved_fingerprint text, decided_by uuid REFERENCES app.users, decided_at timestamptz, note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status <> 'approved' OR (approved_fingerprint = fingerprint AND decided_by IS NOT NULL))
);
CREATE INDEX ON app.action_requests (workspace_id, status, created_at DESC);
CREATE TABLE app.ai_usage (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, workspace_id uuid NOT NULL REFERENCES app.workspaces ON DELETE CASCADE,
  agent_id text NOT NULL, tier text NOT NULL, provider text NOT NULL, model text NOT NULL,
  input_tokens int NOT NULL, output_tokens int NOT NULL, cost_micros bigint NOT NULL, at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON app.ai_usage (workspace_id, at);
CREATE TABLE app.audit_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, workspace_id uuid NOT NULL REFERENCES app.workspaces ON DELETE CASCADE,
  actor_id uuid REFERENCES app.users, action text NOT NULL, detail jsonb NOT NULL DEFAULT '{}', at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON app.audit_events (workspace_id, at DESC);

DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['business_profiles','team_agents','action_requests','ai_usage','audit_events'] LOOP
    EXECUTE format('ALTER TABLE app.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE app.%I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY own_workspace ON app.%I USING (workspace_id = app.current_workspace()) WITH CHECK (workspace_id = app.current_workspace())', t);
  END LOOP;
END $$;
ALTER TABLE app.workspaces ENABLE ROW LEVEL SECURITY; ALTER TABLE app.workspaces FORCE ROW LEVEL SECURITY;
CREATE POLICY own_workspace ON app.workspaces USING (id = app.current_workspace()) WITH CHECK (id = app.current_workspace());
ALTER TABLE app.memberships ENABLE ROW LEVEL SECURITY; ALTER TABLE app.memberships FORCE ROW LEVEL SECURITY;
CREATE POLICY own_workspace ON app.memberships USING (workspace_id = app.current_workspace()) WITH CHECK (workspace_id = app.current_workspace());
-- At sign-in we know the person but not yet the workspace.
CREATE POLICY own_membership ON app.memberships FOR SELECT USING (user_id = app.current_account());

GRANT SELECT, INSERT, UPDATE ON app.users TO app_user;
GRANT SELECT, INSERT, DELETE ON app.sessions TO app_user;
GRANT SELECT, INSERT, UPDATE ON app.workspaces, app.business_profiles, app.action_requests TO app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON app.memberships, app.team_agents TO app_user;
-- Usage and history can be added to and read, never changed or removed.
GRANT SELECT, INSERT ON app.ai_usage, app.audit_events TO app_user;
