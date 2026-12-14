# Official UPSC previous-year-question archive

This directory tracks Civil Services Examination question-paper coverage and verification. It must remain separate from the topic-wise practice bank in `data/questions/`.

## Source of truth

- [UPSC Previous Year Question Papers](https://www.upsc.gov.in/examinations/previous-question-papers)
- [UPSC Archived Question Papers](https://www.upsc.gov.in/archived-exam-documents/question-papers/)

## Status meanings

- `not_checked`: no source inspection recorded.
- `source_found`: a link to a document was found in the official UPSC index. This is discovery only; do not publish question text.
- `verified`: the official PDF itself was opened and its exam year, stage, subject and paper metadata were checked. Question text still needs its own transcription and editorial review.
- `published`: only use after the exact question and metadata have been checked against the PDF and the reuse approach has been reviewed.

A file-size record, search result, or official index link alone does not verify the contents of a PDF. A timeout or file-size limit is not evidence that a source is invalid; it means content verification remains incomplete.

## Answer and explanation policy

Do not label editorial answers as official UPSC answer keys. Add answers only where they can be supported independently; label them as editorial explanations. If no reliable answer can be established, leave it blank rather than guessing.

## Coverage target

The coverage manifest targets 2001–2025 for Prelims GS I and CSAT, Mains Essay and GS I–IV, all optional subjects and literature optionals. Targets are planning metadata, not a claim that those papers have been sourced, verified or published.

The 2025 source-discovery manifest now records 91 direct PDF links listed by the official UPSC 2025 Civil Services index: seven core papers, 50 optional-subject papers and 34 optional-literature papers. These are labelled `source_found`, not `verified`. Each link remains ineligible for question publication until its PDF heading and metadata are checked. Two links with inconsistent archive labels/filenames (Animal Husbandry Paper II and Kannada Paper I) carry explicit review notes.



## Question-level archive snapshot (14 December 2026)

The static fallback and live Supabase `public.pyq_questions` table contain 319 published, source-verified, non-verbatim topic references. The first 2024 batches account for 15 references: nine for Prelims GS Paper I (Q1–Q4 and Q6–Q10; Q5 withheld because the English and Hindi indexed text disagree) and six for CSAT (Q1–Q6, Series A). The remaining 304 references are from 2025 Mains papers. The 2025 Mains references cover Essay, GS I–IV, Anthropology I–II, PSIR I–II, Sociology I–II and Public Administration I–II. The official verified-document register now contains 34 PDFs; the 2025 PSIR Paper II PDF was added after opening the official eight-page document and confirming its heading/code. These are topic references, not verbatim reproductions of UPSC question text. The dated 5 December research reports below record the smaller 201/207-record totals at that time; they are historical batch audits, not the current archive total.

- `research/pyq-weekly/2026-12-05-2024-prelims-gs1-q1-10.md`
- `research/pyq-weekly/2026-12-05-2024-csat-q1-q2.md`

## Copyright and provenance

Prefer linking to official UPSC PDFs rather than reproducing full paper text. Preserve source URL, year, stage, paper and verification method for each record. Never convert discovery-only records into published question records automatically.
