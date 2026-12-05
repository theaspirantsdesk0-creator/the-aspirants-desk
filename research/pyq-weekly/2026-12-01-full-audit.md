# PYQ archive audit and completion report — 2026-12-01

## Completed and verified in this run

### 1. Official 2025 Anthropology Paper I
- Official UPSC PDF opened: https://www.upsc.gov.in/uploads/2026/07/anthropology-paper-i-10.pdf
- PDF heading confirms Civil Services (Main) Examination 2025, Anthropology Paper I, 3 hours, 250 marks.
- Repository inventory status changed from source_found to verified.
- Added the paper to `data/pyq/verified-documents.json`.
- Added 28 question/subpart topic references to Supabase for the complete Paper I question structure, including marks and the direct official PDF source.
- Database display text explicitly says “Topic reference only (not verbatim)”; the official PDF link is the source for exact wording.
- Paper I topic coverage is now 28/28. The records were checked against official PDF indexed text; the page-image endpoint was unavailable in that session.

### 2. 2025 Anthropology Paper II
- Existing official document record retained as verified.
- The four initial references were expanded by 24 additional subpart topic references.
- Paper II now has 28/28 subparts indexed; all are source-verified and published as explicitly non-verbatim topic references.
- Research report: `research/pyq-weekly/2026-12-01-anthropology-2025-paper-ii.md`.

### 3. PYQ tracker accuracy fix
- Updated `assets/js/pyq-inventory.js`.
- The paper-level tracker no longer labels a document-level count as “Published questions”.
- Summary now reports verified official papers, official source found/pending checks, and not checked.
- Confirmed the tracker script is referenced from `index.html`.

### 4. Database cleanup
- Removed the single unpublished, unverified TEST QUESTION row.
- At the initial cleanup stage, the query confirmed 9 source-verified and published records and zero test rows. Subsequent batches expanded the bank; the current total is reported in the final reconciliation below.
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

### 8. 2025 Anthropology Paper II — full subpart coverage
- Visually reviewed all four pages of the official UPSC 2025 Anthropology Paper II PDF.
- Confirmed all 28 subparts across Questions 1–8: Q1(a–e), Q2(a–c), Q3(a–c), Q4(a–c), Q5(a–e), Q6(a–c), Q7(a–c), Q8(a–c).
- The first four verified references were already published; 24 additional subpart topic references have now been added.
- Each entry has the exact question/subpart identifier, its marks, the official PDF link and a verification method.
- All stored descriptions remain paraphrased topic references, not verbatim question text.
- The 2025 Anthropology Paper II question-topic index is complete at 28/28 subparts. Paper I is also complete at 28/28; its indexed-text limitation is documented in section 9.

### 9. 2025 Anthropology Paper I — full subpart topic index
- The official UPSC-hosted Anthropology Paper I PDF opens as indexed text and identifies the 2025 paper, eight questions, and two sections.
- Its indexed text exposes all 28 question subparts and their marks. An independent subject-paper index corroborates the question/subpart list.
- Added the remaining 23 paraphrased topic references; the five previously published references were retained.
- Paper I and Paper II subpart topic coverage are both 28/28.
- Limitation: page-image capture for this PDF was unavailable in this session. The added rows' provenance methods explicitly say they were checked against official PDF indexed text, not visually transcribed. No verbatim question text or answers were added.

### 10. 2025 PSIR Paper I — complete subpart topic index
- The official UPSC-hosted 2025 PSIR Paper I PDF was checked through its indexed text; the paper identifies eight main questions and 28 subparts with their marks.
- Added all 28 question/subpart topic references to Supabase and the static fallback.
- The PDF page-image endpoint was unavailable in this session; the provenance method explicitly records indexed-text verification rather than visual inspection.
- A separate four-page transcription was used only as corroboration; the official UPSC PDF remains the source of record.
- Every stored description is labelled “Topic reference only (not verbatim)” and links to the direct official UPSC PDF.
- PSIR Paper I subpart index: 28/28.

### 11. 2025 PSIR Paper II — complete subpart topic index
- The official UPSC-hosted Civil Services (Main) Examination 2025 PSIR Paper II PDF was opened as indexed text.
- Confirmed the paper header, eight main questions, 28 subpart identifiers, topic prompts and marks across its English text.
- Added all 28 question/subpart topic references to Supabase and the static fallback.
- The page-image endpoint failed for the question pages in this session. The verification method records official indexed-text checking and does not claim visual page inspection.
- Every stored description is labelled “Topic reference only (not verbatim)” and links to the official UPSC PDF.
- PSIR Paper II subpart index: 28/28.

## Current repository inventory

- Planned paper records: 2,575.
- Document-level verified: 29.
- Official source found but not verified: 80.
- Not checked: 2,466.
- The document catalogue's `published_entries=0` is a document-inventory status count; it is not the Supabase question publication count.
- Static `data/pyq/questions.json` now mirrors all 192 verified Supabase records as a resilient fallback. Each record is explicitly a non-verbatim topic reference; the live archive still reads Supabase first and deduplicates the static mirror.
- The inventory was regenerated from `coverage.json`, `2025-source-discovery.json`, and `verified-documents.json`; it reconciles to 29 verified, 80 source-found, and 2,466 not checked.

## Current question database
- Total records: 192.
- Source-verified: 192.
- Published: 192.
- Unverified or test rows: 0.
- Breakdown: Anthropology Papers I–II = 28 each; PSIR Papers I–II = 28 each; Essay = 8; General Studies Papers I–III = 20 each; General Studies Paper IV = 12.
- All 192 are non-verbatim topic references with question/subpart numbers and official UPSC PDF links; no answer key is included.

## Validation limits
- The pipeline recovery was merged and validated at commit `54733ef`: project quality checks passed, GitHub Pages build/deployment passed, and the live browser smoke test passed. The 48-record Essay/GS I/II, 32-record GS III/IV, and two 23-record Anthropology optional batches are mirrored into the static fallback in follow-up changes; each follow-up requires its own post-merge checks.
- The 2024 CSAT paper PDF and official key could not be opened by the current retrieval service in this run, so no question-level CSAT import was made.

## Remaining work — not marked complete
1. 2024 CSAT Q1–10 exact transcription and official key verification.
2. 2024 Prelims GS I Q1–10 exact transcription and official key verification.
3. More question references from 2025 Anthropology Papers I and II.
4. Remaining 2025 optional papers and literature optionals.
5. 2024 CSAT and Prelims GS I question-level topic verification; official answer-key mapping remains a separate step.
6. Historical coverage from 2001–2023 across Prelims, Mains and optional papers.

No unverified question or guessed answer was published.
