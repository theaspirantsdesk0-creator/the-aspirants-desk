# Exam curriculum packs

This folder contains modular, exam-specific lesson packs. It is loaded after `assets/js/other-exam-content.js` and before the main application script in `index.html`.

## Files

- `registry.js` — merges a pack into `window.TAD.NOTES`, registers its official syllabus source and refreshes subject-count metadata.
- `gate-civil.js` — GATE 2027 Civil Engineering.
- `ese-civil.js` — UPSC Engineering Services Examination 2027, Civil.
- `ssc-je-civil.js` — SSC Junior Engineer, Civil & Structural.
- `rrb-ntpc.js` — RRB NTPC Undergraduate, CEN 07/2025.
- `rrb-je-civil.js` — RRB JE, Civil & Allied Engineering, CEN 05/2025.
- `ugc-net-paper1.js` — UGC-NET Paper I, all ten units.

## Pack contract

Each pack calls `window.TAD_REGISTER_EXAM_CURRICULUM` with:

- `exam`: exact value in `#globalExamSelector`.
- `sourceLabel` and `sourceUrl`: official examination notice, syllabus or information bulletin.
- `updated`: editorial date in ISO format.
- `subjects`: map of exact subject-folder names to arrays of `[lesson title, lesson body]` pairs.

Folder names must match the selected exam's `EXAM_META[exam].subj` values exactly. Each lesson body should be a self-contained beginner explanation, identify important concepts, and give an exam-oriented application or study cue. Avoid copying generic UPSC lessons into another exam merely to increase chapter counts.

## Publication and safety rules

These packs contain original learning notes, not official PYQs, MCQs or answer keys. Do not add records to the published question banks from these files. Practice questions require a traceable source, checked answer and distractors, a supporting explanation, exam/topic metadata, duplicate review and the human-review process in `data/questions/README.md`.

RRB NTPC is explicitly mapped to the Undergraduate CEN 07/2025. A future Graduate-level NTPC CEN must have its own reviewed pattern and must not inherit Undergraduate timings or post requirements automatically.

After adding or changing a pack, update the exact subject list in `EXAM_META`, the exam's syllabus checklist in `SYLLABI`, exam-specific dashboard cards, `tools/live_smoke.mjs`, the service-worker precache list and the release notes. Run the quality checks and browser smoke workflow before merging.

## Official sources

- GATE 2027 Civil: https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CE_GATE2027_Syllabus.pdf
- ESE 2027: https://www.upsc.gov.in/uploads/2026/09/Notif-ESEP-2027-Engl-160926.pdf
- SSC JE: https://ssc.gov.in/api/attachment/uploads/masterData/Static/JE.pdf
- RRB NTPC UG CEN 07/2025: https://www.rrbcdg.gov.in/uploads/2025/07-NTPCUG/072025NTPCUG-CEN.pdf
- RRB JE CEN 05/2025: https://www.rrbcdg.gov.in/uploads/2025/05-JE/052025JE-CEN.pdf
- UGC-NET Information Bulletin: https://ugcnet.nta.nic.in/information-bulletin/
- UGC-NET Paper I syllabus: https://ugcnetonline.in/syllabus-new.php