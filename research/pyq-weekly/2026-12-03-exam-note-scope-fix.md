# Multi-exam chapter catalogue scoping repair
Date: 3 December 2026

## Root cause
The Notes CMS loader appended rows from every exam into one shared chapter catalogue without filtering their exam value. The shared folder view and summary also lacked a consistent selected-exam total. The separate UPSC Foundation Series appeared in non-UPSC workspaces.

## Repair
- Use the selected exam's explicit subject allowlist to build the folder list.
- Filter CMS-published note rows by exam. Legacy untagged entries are treated as UPSC CSE only; explicitly universal rows can be shared.
- Rebuild the filtered CMS-note list on every exam switch while preserving the existing examChanged event.
- Calculate the chapter total from the selected exam's allowed subjects and matching CMS notes. Display it in the Notes summary and sidebar; the chapter-read KPI and subject progress use the same selected-exam list.
- Namespace non-UPSC read-progress keys while preserving existing UPSC progress keys.
- Publish a TAD_NOTE_PACK for the learning snapshot and expose the selected exam's syllabus outline to the syllabus tracker.
- Hide the UPSC Foundation Series on non-UPSC workspaces; keep the private revision notebook visible.

## Static baseline chapter totals
These are current authored starter-note counts mapped to each exam. They are not claims of full official-syllabus coverage.

| Exam | Chapters |
|---|---:|
| UPSC CSE | 231 |
| TNPSC Group 1 | 220 |
| SSC CGL | 177 |
| Banking PO | 90 |
| TNPSC Group 2 / 2A | 125 |
| TNPSC Group 4 | 125 |
| SSC CHSL | 25 |
| SSC JE Civil | 18 |
| RRB NTPC | 25 |
| RRB JE Civil | 18 |
| Banking Clerk | 33 |
| GATE Civil | 16 |
| ESE Civil | 13 |
| NDA | 20 |
| CDS | 20 |
| UGC NET Paper 1 | 13 |

Matching published CMS notes are counted only in the selected exam's workspace. Notes assigned to another exam are excluded.

## Regression
The live smoke test switches through all 16 exam profiles and checks selected folders, lesson content, expected chapter count, KPI denominator, active TAD_NOTE_PACK count and the active-exam learning/syllabus headings.
