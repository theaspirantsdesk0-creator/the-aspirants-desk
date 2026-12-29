-- Defense in depth for the private Anbuu mentor state table.
-- Access remains limited to postgres/service_role; no client policies are added.
ALTER TABLE private.anbuu_mentor_state ENABLE ROW LEVEL SECURITY;
