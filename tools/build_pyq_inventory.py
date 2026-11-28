#!/usr/bin/env python3
"""Build the paper-level PYQ inventory from the coverage and verified-source manifests.

The generated inventory contains paper metadata only. It never transcribes questions
or promotes a source-discovery record into a verified or published question.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import unicodedata
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
COVERAGE = ROOT / "data" / "pyq" / "coverage.json"
VERIFIED = ROOT / "data" / "pyq" / "verified-documents.json"
OUTPUT = ROOT / "data" / "pyq" / "documents.json"


def slug(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", str(value).casefold())
    normalized = "".join(char for char in normalized if not unicodedata.combining(char))
    return re.sub(r"[^a-z0-9]+", "-", normalized).strip("-")


def verified_key(document: dict) -> tuple[str, str]:
    category = document.get("category")
    if category == "General Studies":
        return f"General Studies {document.get('paper')}", ""
    if category == "General":
        return str(document.get("paper") or ""), ""
    if category in {"Optional", "Literature"}:
        return f"Optional {document.get('paper')}", str(document.get("subject") or "")
    raise ValueError(f"Unsupported verified document category: {category!r}")


def build_inventory() -> dict:
    coverage = json.loads(COVERAGE.read_text(encoding="utf-8"))
    verified_payload = json.loads(VERIFIED.read_text(encoding="utf-8"))
    first_year = coverage.get("scope", {}).get("from_year")
    last_year = coverage.get("scope", {}).get("to_year")
    if first_year != 2001 or last_year != 2025:
        raise ValueError("Coverage scope must remain 2001-2025")
    years = range(first_year, last_year + 1)
    subjects = coverage.get("optional_subjects", [])
    if len(subjects) != 48:
        raise ValueError("Expected 48 optional and literature subjects")
    rows = []

    def add_row(year: int, stage: str, paper: str, subject: str = "", category: str = ""):
        suffix = f"-{slug(subject)}" if subject else ""
        rows.append({
            "id": f"cse-{stage.casefold()}-{year}-{slug(paper)}{suffix}",
            "exam": "Civil Services Examination",
            "year": year,
            "stage": stage,
            "paper": paper,
            "optional_subject": subject,
            "optional_category": category,
            "status": "not_checked",
        })

    for group in coverage.get("targets", []):
        stage = group.get("stage")
        papers = group.get("papers", [])
        if not stage or not papers:
            raise ValueError("Each core coverage group must have a stage and paper targets")
        for year in years:
            for paper in papers:
                add_row(year, stage, paper)

    for subject in subjects:
        name = subject.get("name")
        category = subject.get("category")
        if not name or category not in {"optional", "literature"}:
            raise ValueError("Optional-subject manifest contains an invalid row")
        for year in years:
            for paper in ("Optional Paper I", "Optional Paper II"):
                add_row(year, "Mains", paper, name, category)

    seen_ids = set()
    seen_keys = set()
    for row in rows:
        key = (row["year"], row["stage"], row["paper"], row["optional_subject"])
        if row["id"] in seen_ids or key in seen_keys:
            raise ValueError(f"Duplicate paper inventory row: {key}")
        seen_ids.add(row["id"])
        seen_keys.add(key)

    verified_documents = verified_payload.get("documents", [])
    if not isinstance(verified_documents, list):
        raise ValueError("Verified source manifest must contain a documents array")
    updated = 0
    for document in verified_documents:
        if not isinstance(document, dict) or document.get("status") != "verified":
            raise ValueError("Only explicitly verified paper documents may be imported")
        for field in ("id", "year", "stage", "subject", "paper", "title", "document_url"):
            if not document.get(field):
                raise ValueError(f"Verified paper is missing {field}")
        evidence = document.get("verification")
        if not isinstance(evidence, dict) or not evidence.get("verified_at") or not evidence.get("method"):
            raise ValueError(f"{document['id']} is missing verification evidence")
        parsed = urlparse(document["document_url"])
        if parsed.scheme != "https" or parsed.hostname not in {"upsc.gov.in", "www.upsc.gov.in"}:
            raise ValueError(f"{document['id']} is not hosted on the official UPSC domain")
        paper, subject = verified_key(document)
        matches = [
            row for row in rows
            if row["year"] == document["year"] and row["stage"] == document["stage"]
            and row["paper"] == paper and row["optional_subject"] == subject
        ]
        if len(matches) != 1:
            raise ValueError(f"{document['id']} must match exactly one inventory row; found {len(matches)}")
        matches[0].update({
            "status": "verified",
            "document_url": document["document_url"],
            "document_title": document["title"],
            "verified_at": evidence["verified_at"],
            "verification_method": evidence["method"],
            "verified_document_id": document["id"],
        })
        updated += 1

    if updated != len(verified_documents):
        raise ValueError("Not every verified paper document was reconciled")
    return {
        "schema_version": 1,
        "scope": coverage["scope"],
        "note": (
            "A planned paper row is not evidence that a PDF is available. Only rows marked "
            "verified have an exact UPSC-hosted PDF and recorded metadata verification. "
            "Question-level publication is tracked separately."
        ),
        "generated_from": "coverage.json + verified-documents.json",
        "official_indexes": coverage.get("official_indexes", []),
        "inventory_summary": {
            "planned_entries": len(rows),
            "verified_entries": updated,
            "published_entries": 0,
            "not_checked_entries": len(rows) - updated,
        },
        "documents": rows,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="write the generated inventory")
    args = parser.parse_args()
    try:
        expected_inventory = build_inventory()
        rendered = json.dumps(expected_inventory, indent=2, ensure_ascii=False) + "\n"
        if args.write:
            OUTPUT.write_text(rendered, encoding="utf-8")
            print(f"Wrote {OUTPUT.relative_to(ROOT)}")
        else:
            actual = OUTPUT.read_text(encoding="utf-8")
            if actual != rendered:
                print("ERROR: documents.json is stale. Run: python tools/build_pyq_inventory.py --write", file=sys.stderr)
                return 1
            print("PASS: PYQ paper inventory matches its source manifests")
        print(f"Paper rows: {len(expected_inventory['documents'])}")
        print(f"Verified UPSC PDFs: {expected_inventory['inventory_summary']['verified_entries']}")
        return 0
    except (OSError, json.JSONDecodeError, ValueError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
