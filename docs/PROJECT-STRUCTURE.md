# The Aspirant's Desk — project structure

This repository is organised by responsibility. Keep new work in the matching folder rather than adding more large inline blocks to index.html.

- index.html — application shell, shared navigation, page containers and core authentication bootstrap.
- assets/css/ — one stylesheet per feature or design layer. reader-first-theme.css is the final visual override and should remain the single source for the active reading palette.
- assets/js/ — independent feature controllers (exam workspace, Notes Studio, mock exams, Anbuu, PYQ inventory, planner, analytics and publishing).
- assets/js/exam-curricula/ — one syllabus-backed lesson pack per exam, plus a small registry that adds exact exam-specific subject folders to the Notes and Notes Studio engines.
- assets/images/ — original educational illustrations and icons used by the interface.
- data/ — static, version-controlled learning content, split by exam and subject where possible.
- data/pyq/ — source-verification inventory and editorial topic references for official previous-year papers.
- data/questions/ — exam- and subject-specific practice banks. Do not label practice questions as official PYQs.
- data/upsc/ — UPSC-only optional and syllabus reference material.
- supabase/migrations/ — ordered database changes; never edit the live database by silently changing frontend assumptions.
- supabase/functions/ — server-side Edge Functions and provider integrations.
- docs/ — setup, security, testing and architecture notes.
- research/pyq-weekly/ — dated research and source-audit notes.

## Exam workspace rules

1. The exam selector is the single active workspace context.
2. Every exam-specific view, notification, question bank, subject list and progress record must be filtered by the exact selected exam or a documented exam family. Do not show UPSC-only material in another exam's workspace.
3. Shared learning tools may remain available across exams, but their content and saved progress must retain the active exam context.
4. Notifications are stored with an exact exam category. The admin publisher must select the intended exam and provide a detailed note and optional official source URL.
5. Daily motivation quotes are selected from the local quote bank and the recent quote history is stored per browser so adjacent days cannot repeat.
6. Add scripts and styles as separate files, include them in index.html, and precache them in sw.js when they are part of the offline shell.
7. Verify the published site with the project quality workflow and live browser smoke test after each UI change.