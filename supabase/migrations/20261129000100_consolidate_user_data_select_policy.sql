-- Preserve the exact access model while avoiding overlapping SELECT policies.
-- Owners retain CRUD access only to their own saved workspace records.
-- Desk admins retain SELECT-only access to learner records.
DROP POLICY IF EXISTS user_data_admin_read_all ON public.user_data;
DROP POLICY IF EXISTS user_data_owner_all ON public.user_data;

CREATE POLICY user_data_select_owner_or_admin
ON public.user_data
FOR SELECT
TO authenticated
USING (
  user_id = (SELECT auth.uid())
  OR (SELECT private.is_desk_admin())
);

CREATE POLICY user_data_insert_owner
ON public.user_data
FOR INSERT
TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY user_data_update_owner
ON public.user_data
FOR UPDATE
TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY user_data_delete_owner
ON public.user_data
FOR DELETE
TO authenticated
USING (user_id = (SELECT auth.uid()));
