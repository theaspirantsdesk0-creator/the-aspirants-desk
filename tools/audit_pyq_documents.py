#!/usr/bin/env python3
"""Audit provenance metadata for official UPSC paper PDFs without copying question text."""
from __future__ import annotations

import argparse
import json
from collections import Counter
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
DOCUMENTS = ROOT / "data" / "pyq" / "verified-documents.json"
SOURCES = ROOT / "data" / "pyq" / "sources.json"
YEARS = range(2001, 2026)
CATEGORIES = {"General", "General Studies", "Optional", "Literature"}


def audit_documents(documents: object, source_manifest: object) -> dict:
    """Validate the paper-level catalogue and return transparent coverage counts."""
    errors: list[str] = []
    rows = documents.get("documents", []) if isinstance(documents, dict) else None
    source_rows = source_manifest.get("sources", []) if isinstance(source_manifest, dict) else []
    hosts = {
        str(row.get("allowed_host", "")).lower()
        for row in source_rows
        if isinstance(row, dict) and row.get("allowed_host")
    }
    if not isinstance(rows, list):
        rows = []
        errors.append("verified-documents.json must contain a documents array")

    ids: set[str] = set()
    positions: set[tuple] = set()
    counts: Counter[str] = Counter()
    by_year: Counter[str] = Counter()
    for number, row in enumerate(rows, 1):
        label = f"document {number}"
        if not isinstance(row, dict):
            errors.append(f"{label}: expected an object")
            continue
        for key in ("id", "exam", "year", "stage", "subject", "paper", "category",
                    "status", "title", "document_url", "verification"):
            if row.get(key) in (None, ""):
                errors.append(f"{label}: missing {key}")
        identifier = str(row.get("id", "")).strip()
        if identifier:
            if identifier in ids:
                errors.append(f"{label}: duplicate id {identifier}")
            ids.add(identifier)
        year = row.get("year")
        if isinstance(year, bool) or not isinstance(year, int) or year not in YEARS:
            errors.append(f"{label}: year must be an integer from 2001 to 2025")
        if row.get("stage") not in {"Prelims", "Mains"}:
            errors.append(f"{label}: stage must be Prelims or Mains")
        if row.get("category") not in CATEGORIES:
            errors.append(f"{label}: unsupported category")
        position = (year, row.get("stage"), row.get("subject"), row.get("paper"))
        if all(value not in (None, "") for value in position):
            if position in positions:
                errors.append(f"{label}: duplicate year/stage/subject/paper entry {position}")
            positions.add(position)
        if row.get("status") != "verified":
            errors.append(f"{label}: manifest entries must remain explicitly verified")
        parsed = urlparse(str(row.get("document_url", "")))
        host = (parsed.hostname or "").lower()
        if (parsed.scheme != "https" or not host
                or not any(host == allowed or host.endswith("." + allowed) for allowed in hosts)):
            errors.append(f"{label}: document_url must use a registered official HTTPS host")
        verification = row.get("verification")
        if not isinstance(verification, dict):
            errors.append(f"{label}: verification must be an object")
        else:
            for key in ("verified_at", "method"):
                if not verification.get(key):
                    errors.append(f"{label}: verification.{key} is required")
        counts[str(row.get("category") or "unspecified")] += 1
        if isinstance(year, int) and not isinstance(year, bool):
            by_year[str(year)] += 1

    return {
        "documents_checked": len(rows),
        "unique_ids": len(ids),
        "by_category": dict(sorted(counts.items())),
        "by_year": dict(sorted(by_year.items())),
        "errors": errors,
    }



def build_inventory_coverage(inventory: object) -> dict:
    """Summarise every planned paper row by year and status without inferring availability."""
    rows = inventory.get("documents", []) if isinstance(inventory, dict) else []
    statuses = ("verified", "source_found", "not_checked", "published")
    years = range(2001, 2026)
    yearly = []
    overall = Counter()
    stage_totals = {stage: Counter() for stage in ("Prelims", "Mains")}
    errors = []
    if not isinstance(rows, list):
        rows = []
        errors.append("documents.json must contain a documents array")

    for row in rows:
        if not isinstance(row, dict):
            errors.append("inventory contains a non-object row")
            continue
        status = row.get("status")
        if status not in statuses:
            errors.append(f"unsupported inventory status: {status}")
            continue
        year = row.get("year")
        if isinstance(year, bool) or not isinstance(year, int) or year not in years:
            errors.append(f"inventory row has an invalid year: {year}")
            continue
        overall[status] += 1
        stage = row.get("stage")
        if stage in stage_totals:
            stage_totals[stage][status] += 1

    for year in years:
        year_rows = [row for row in rows if isinstance(row, dict) and row.get("year") == year]
        year_status = Counter(row.get("status") for row in year_rows)
        by_stage = {}
        for stage in ("Prelims", "Mains"):
            stage_rows = [row for row in year_rows if row.get("stage") == stage]
            stage_status = Counter(row.get("status") for row in stage_rows)
            by_stage[stage] = {
                "planned_entries": len(stage_rows),
                **{status: stage_status.get(status, 0) for status in statuses},
            }
        yearly.append({
            "year": year,
            "planned_entries": len(year_rows),
            **{status: year_status.get(status, 0) for status in statuses},
            "by_stage": by_stage,
        })

    return {
        "scope": {"from_year": 2001, "to_year": 2025},
        "planned_entries": len(rows),
        "status_totals": {status: overall.get(status, 0) for status in statuses},
        "stage_totals": {
            stage: {status: stage_totals[stage].get(status, 0) for status in statuses}
            for stage in ("Prelims", "Mains")
        },
        "yearly_coverage": yearly,
        "errors": errors,
        "interpretation": (
            "source_found means an official index link was discovered but the PDF has not "
            "been checked. verified means PDF metadata was checked. Neither status proves "
            "that every question has been transcribed or published. not_checked is not proof "
            "that a paper is unavailable."
        ),
    }

def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--json", action="store_true", help="emit machine-readable verified-document JSON")
    parser.add_argument("--inventory-report", type=Path, help="write year-by-year paper inventory status report")
    args = parser.parse_args()
    try:
        documents = json.loads(DOCUMENTS.read_text(encoding="utf-8"))
        sources = json.loads(SOURCES.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: cannot read document manifest or source register: {exc}")
        return 1
    report = audit_documents(documents, sources)
    inventory_errors = []
    if args.inventory_report:
        try:
            inventory = json.loads((ROOT / "data" / "pyq" / "documents.json").read_text(encoding="utf-8"))
            inventory_report = build_inventory_coverage(inventory)
            inventory_errors = inventory_report["errors"]
            args.inventory_report.parent.mkdir(parents=True, exist_ok=True)
            args.inventory_report.write_text(json.dumps(inventory_report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            print(f"Year-by-year inventory report written: {args.inventory_report}")
        except (OSError, json.JSONDecodeError) as exc:
            inventory_errors = [f"cannot build inventory coverage report: {exc}"]
    print(json.dumps(report, indent=2, ensure_ascii=False) if args.json else
          f"Verified official paper documents: {report['documents_checked']}\n"
          f"Unique document IDs: {report['unique_ids']}\n"
          f"Categories: {report['by_category']}\n"
          f"Structural/provenance errors: {len(report['errors'])}")
    for error in report["errors"] + inventory_errors:
        print("ERROR:", error)
    if not report["errors"] and not inventory_errors:
        print("PASS: document metadata and year-by-year inventory report are valid")
    return 1 if report["errors"] or inventory_errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
