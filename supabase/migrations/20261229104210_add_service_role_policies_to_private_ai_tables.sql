-- Explicitly document the service-role-only access path for private AI state.
-- RLS remains enabled; browser roles receive no policies or table grants.
CREATE POLICY "Service role manages AI daily usage"
  ON private.ai_daily_usage
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role manages Anbuu mentor state"
  ON private.anbuu_mentor_state
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);
