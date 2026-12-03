# PYQ archive audit and completion report — 2026-12-01

## Completed and verified in this run

### 1. Official 2025 Anthropology Paper I
- Official UPSC PDF opened: https://www.upsc.gov.in/uploads/2026/07/anthropology-paper-i-10.pdf
- PDF heading confirms Civil Services (Main) Examination 2025, Anthropology Paper I, 3 hours, 250 marks.
- Repository inventory status changed from source_found to verified.
- Added the paper to `data/pyq/verified-documents.json`.
- Added five question-topic reference records to Supabase for Q1(a), Q2(a), Q3(c), Q4(b), Q5(d), with marks and direct official PDF source.
- Database display text explicitly says “Topic reference only (not verbatim)”; the official PDF link is the source for exact wording.
- Five records are source-verified and published.

### 2. 2025 Anthropology Paper II
- Existing official document record retained as verified.
- Four question-topic references retained in Supabase for Q1(a), Q2(a), Q3(a), Q4(a).
- All four are source-verified and published; stored text is explicitly non-verbatim topic reference, not purported exact question text.
- Research report: `research/pyq-weekly/2026-12-01-anthropology-2025-paper-ii.md`.

### 3. PYQ tracker accuracy fix
- Updated `assets/js/pyq-inventory.js`.
- The paper-level tracker no longer labels a document-level count as “Published questions”.
- Summary now reports verified official papers, official source found/pending checks, and not checked.
- Confirmed the tracker script is referenced from `index.html`.

### 4. Database cleanup
- Removed the single unpublished, unverified TEST QUESTION row.
- Post-cleanup query confirms 9 total records, all 9 source-verified, all 9 published, and zero test rows.
- Breakdown: 2025 Anthropology Optional Paper I = 5 records; Paper II = 4 records.

### 5. CSAT status correction
- The 2024 CSAT official paper is marked document-level verified in the repository catalogue (80 questions).
- Question-level transcription and official answer-key mapping are not complete. No CSAT question records were inserted.
- Report: `research/pyq-weekly/2026-12-01-csat-2024-gs2.md`.

### 6. 2025 Mains Essay, GS Paper I and GS Paper II batch
- Manually reviewed the official UPSC-hosted 2025 Essay paper (printed page 2), General Studies Paper I (printed pages 2–4), and General Studies Paper II (printed pages 2–4).
- Added eight Essay topic references, twenty GS I topic references, and twenty GS II topic references.
- Each record has its verified question number, marks, official PDF source, verification timestamp and method.
- All 48 stored descriptions are labelled “Topic reference only (not verbatim)”; no original question wording or answer key was reproduced.
- Database total after import: 57 records — all source-verified and published. The static fallback is being synchronised with the same 57 IDs.

### 7. 2025 Mains General Studies Papers III and IV
- Reviewed the official UPSC question-paper PDFs, including their instruction pages and question pages across the full paper.
- Added 20 General Studies Paper III topic references and 12 General Studies Paper IV topic references.
- Each record includes question number, marks, an official UPSC PDF URL and a verification method.
- Wording is explicitly labelled as non-verbatim topic reference; no question text or answers are represented as verbatim official material.
- The GS III and GS IV URLs were standardised to the direct official archive links. GS IV Q3's summary was refined to reflect the three quotations' themes.
- Supabase now contains 89 published and source-verified records; this batch synchronises the static fallback to the same 89 IDs.

## Current repository inventory

- Planned paper records: 2,575.
- Document-level verified: 29.
- Official source found but not verified: 80.
- Not checked: 2,466.
- The document catalogue's `published_entries=0` is a document-inventory status count; it is not the Supabase question publication count.
- Static `data/pyq/questions.json` now mirrors all 89 verified Supabase records as a resilient fallback. Each record is explicitly a non-verbatim topic reference; the live archive still reads Supabase first and deduplicates the static mirror.
- The inventory was regenerated from `coverage.json`, `2025-source-discovery.json`, and `verified-documents.json`; it reconciles to 29 verified, 80 source-found, and 2,466 not checked.

## Current question database
- Total records: 89.
- Source-verified: 89.
- Published: 89.
- Unverified or test rows: 0.
- Breakdown: Anthropology Papers I–II = 9; Essay = 8; General Studies Paper I = 20; General Studies Paper II = 20; General Studies Paper III = 20; General Studies Paper IV = 12.
- All 89 are non-verbatim topic references with question numbers and official UPSC PDF links; no answer key is included.

## Validation limits
- The pipeline recovery was merged and validated at commit `54733ef`: project quality checks passed, GitHub Pages build/deployment passed, and the live browser smoke test passed. The 48-record Essay/GS I/II and 32-record GS III/IV additions are mirrored into the static fallback in follow-up changes; each follow-up requires its own post-merge checks.
- The 2024 CSAT paper PDF and official key could not be opened by the current retrieval service in this run, so no question-level CSAT import was made.

## Remaining work — not marked complete
1. 2024 CSAT Q1–10 exact transcription and official key verification.
2. 2024 Prelims GS I Q1–10 exact transcription and official key verification.
3. More question references from 2025 Anthropology Papers I and II.
4. Remaining 2025 optional papers and literature optionals.
5. 2024 CSAT and Prelims GS I question-level topic verification; official answer-key mapping remains a separate step.
6. Historical coverage from 2001–2023 across Prelims, Mains and optional papers.

No unverified question or guessed answer was published.
