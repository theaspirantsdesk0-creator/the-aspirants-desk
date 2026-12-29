-- Keep the intentionally learner-callable grading RPCs SECURITY DEFINER,
-- while preventing caller-controlled object resolution.
-- Both function bodies use schema-qualified relations and auth.uid().
ALTER FUNCTION public.check_published_practice_answer(uuid, text)
  SET search_path = '';

ALTER FUNCTION public.submit_mock_exam(uuid)
  SET search_path = '';
