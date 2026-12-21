#!/usr/bin/env python3
"""
Import the authoritative EquipLend defence bank from the XLSX workbook.

Reads both language sheets (Русский / English), pairs every row by ID,
validates that no field is empty, groups the bank's Topic column into six
visual categories, extracts T-turn references for the card chips, and
writes src/questions/bank.js for the build.

Usage:  python3 scripts/import-xlsx.py [path/to/workbook.xlsx]
"""
from __future__ import annotations

import json
import re
import sys
import zipfile
from collections import OrderedDict
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_XLSX = ROOT / "Assignment_1_EquipLend_Defence_Question_Bank.xlsx"
OUT = ROOT / "src" / "questions" / "bank.js"

NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
REL_NS = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"

# Visual grouping uses the bank's own Topic column. The icon and accent are
# presentation metadata, not content; the names are read from the workbook.
CATEGORY_META = OrderedDict([
    ("Scope & stakeholders", ("SCO", "users", "#2f6f5e")),
    ("Functional requirements", ("FR", "list", "#a92b39")),
    ("Non-functional requirements", ("NFR", "gauge", "#335d8a")),
    ("Risks & conflicts", ("RSK", "alert", "#986a24")),
    ("SMART & SRS quality", ("SMT", "target", "#2e6a6e")),
    ("Change request", ("CHG", "refresh", "#a4522b")),
])


def fail(message: str) -> None:
    print("ERROR: " + message, file=sys.stderr)
    sys.exit(1)


def shared_strings(zf: zipfile.ZipFile) -> list[str]:
    root = ET.fromstring(zf.read("xl/sharedStrings.xml"))
    values: list[str] = []
    for si in root.findall(NS + "si"):
        text = "".join(node.text or "" for node in si.iter(NS + "t"))
        text = text.replace("_x000D_", "\n").replace("\r\n", "\n")
        values.append(text)
    return values


def sheet_targets(zf: zipfile.ZipFile) -> dict[str, str]:
    workbook = ET.fromstring(zf.read("xl/workbook.xml"))
    rels = ET.fromstring(zf.read("xl/_rels/workbook.xml.rels"))
    relmap = {rel.attrib["Id"]: rel.attrib["Target"] for rel in rels}
    targets: dict[str, str] = {}
    for sheet in workbook.find(NS + "sheets"):
        target = relmap[sheet.attrib[REL_NS + "id"]]
        if not target.startswith("/"):
            target = "xl/" + target.lstrip("/")
        targets[sheet.attrib["name"]] = target
    return targets


def parse_sheet(zf: zipfile.ZipFile, target: str, strings: list[str]) -> dict[int, dict[str, str]]:
    root = ET.fromstring(zf.read(target))
    rows: dict[int, dict[str, str]] = {}
    for row in root.find(NS + "sheetData").findall(NS + "row"):
        row_num = int(row.attrib["r"])
        cells: dict[str, str] = {}
        for cell in row.findall(NS + "c"):
            ref = cell.attrib.get("r", "")
            column_match = re.match(r"[A-Z]+", ref)
            if not column_match:
                continue
            column = column_match.group(0)
            cell_type = cell.attrib.get("t")
            value_node = cell.find(NS + "v")
            if cell_type == "s" and value_node is not None:
                value = strings[int(value_node.text)]
            elif cell_type == "inlineStr":
                value = "".join(node.text or "" for node in cell.iter(NS + "t"))
            elif value_node is not None:
                value = value_node.text or ""
            else:
                value = ""
            cells[column] = value.replace("_x000D_", "\n").replace("\r\n", "\n").strip()
        rows[row_num] = cells
    return rows


def cell(rows: dict[int, dict[str, str]], row: int, column: str) -> str:
    return (rows.get(row, {}).get(column) or "").strip()


def extract_turns(*texts: str) -> list[str]:
    numbers: set[int] = set()
    for text in texts:
        for start, end in re.findall(r"\bT(\d{1,2})\s*[–-]\s*T?(\d{1,2})\b", text):
            for number in range(int(start), int(end) + 1):
                numbers.add(number)
        for number in re.findall(r"\bT(\d{1,2})\b", text):
            numbers.add(int(number))
    return [f"T{number}" for number in sorted(numbers) if 1 <= number <= 22]


def main() -> None:
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_XLSX
    if not source.exists():
        fail(f"workbook not found: {source}")

    with zipfile.ZipFile(source) as zf:
        strings = shared_strings(zf)
        targets = sheet_targets(zf)

        ru_name = next((name for name in targets if name.lower().startswith("рус")), None)
        en_name = next((name for name in targets if name.lower().startswith("eng")), None)
        if not ru_name or not en_name:
            fail(f"expected Russian and English sheets, found: {list(targets)}")

        ru = parse_sheet(zf, targets[ru_name], strings)
        en = parse_sheet(zf, targets[en_name], strings)

    # Locate the ID header row instead of assuming it never moves.
    header_row = next((row for row, cells in en.items() if cells.get("B") == "ID"), None)
    if header_row is None:
        fail("English sheet has no ID header row")

    ids_en = [cell(en, row, "B") for row in sorted(en) if re.fullmatch(r"Q\d{2}", cell(en, row, "B"))]
    ids_ru = [cell(ru, row, "B") for row in sorted(ru) if re.fullmatch(r"Q\d{2}", cell(ru, row, "B"))]
    if ids_en != ids_ru:
        fail(f"Russian and English IDs do not align:\nEN={ids_en}\nRU={ids_ru}")
    expected = [f"Q{n:02d}" for n in range(1, 41)]
    if ids_en != expected:
        fail(f"expected Q01–Q40 in order, found {ids_en}")

    title = {"en": cell(en, 2, "B"), "ru": cell(ru, 2, "B")}
    bank_source = {"en": cell(en, 5, "B"), "ru": cell(ru, 5, "B")}
    bank_note = {"en": cell(en, 6, "B"), "ru": cell(ru, 6, "B")}

    questions = []
    categories: OrderedDict[str, dict] = OrderedDict()
    problems: list[str] = []

    data_rows = [row for row in sorted(en) if re.fullmatch(r"Q\d{2}", cell(en, row, "B"))]
    for row, qid in zip(data_rows, ids_en):
        topic = {"en": cell(en, row, "C"), "ru": cell(ru, row, "C")}
        src = {"en": cell(en, row, "D"), "ru": cell(ru, row, "D")}
        question = {"en": cell(en, row, "E"), "ru": cell(ru, row, "E")}
        hints = [
            {"en": cell(en, row, "F"), "ru": cell(ru, row, "F")},
            {"en": cell(en, row, "G"), "ru": cell(ru, row, "G")},
        ]
        answer = {"en": cell(en, row, "H"), "ru": cell(ru, row, "H")}

        if not topic["en"] or topic["en"] not in CATEGORY_META:
            problems.append(f"{qid}: unknown Topic {topic['en']!r}")
            cat = "SCO"
        else:
            cat = CATEGORY_META[topic["en"]][0]
        if not topic["ru"]:
            problems.append(f"{qid}: empty Russian Topic")
        for field_name, value in (("question", question), ("answer", answer), ("source", src)):
            for lang in ("en", "ru"):
                if not value[lang]:
                    problems.append(f"{qid}: empty {field_name}.{lang}")
        for index, hint in enumerate(hints, 1):
            for lang in ("en", "ru"):
                if not hint[lang]:
                    problems.append(f"{qid}: empty hint {index}.{lang}")

        if cat not in categories:
            meta = CATEGORY_META[topic["en"]]
            categories[cat] = {
                "id": meta[0],
                "name": topic["en"],
                "nameRu": topic["ru"],
                "icon": meta[1],
                "accent": meta[2],
                "count": 0,
            }
        categories[cat]["count"] += 1

        questions.append({
            "id": qid,
            "cat": cat,
            "topic": topic,
            "source": src,
            "turns": extract_turns(src["en"], src["ru"]),
            "question": question,
            "hints": hints,
            "answer": answer,
        })

    if problems:
        print("The workbook has invalid rows:", file=sys.stderr)
        for problem in problems:
            print("  - " + problem, file=sys.stderr)
        sys.exit(1)

    bank = {
        "version": 3,
        "title": title,
        "source": bank_source,
        "note": bank_note,
        "categories": list(categories.values()),
        "questions": questions,
    }

    payload = json.dumps(bank, ensure_ascii=False, indent=2)
    payload = payload.replace("</script>", "<\\/script>")
    payload = payload.replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(
        "/* Generated by scripts/import-xlsx.py from "
        + source.name
        + " — do not edit by hand. */\n"
        + "window.QUESTION_BANK = "
        + payload
        + ";\n",
        encoding="utf-8",
    )

    print(f"Imported {len(questions)} questions across {len(categories)} topic groups.")
    print("  " + " · ".join(f"{c['id']} {c['count']}" for c in categories.values()))
    print(f"  {OUT.relative_to(ROOT)}")
    print("  Russian title: " + title["ru"])
    print("  English title: " + title["en"])


if __name__ == "__main__":
    main()
