"""Refresh the 2027 player pool from published IPL match records."""

import argparse
from datetime import date
import io
import json
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile

SEASON = 2027
SOURCE_URL = "https://cricsheet.org/downloads/ipl_json.zip"
SOURCE = {"name": "Cricsheet", "url": SOURCE_URL, "kind": "match-appearances"}
MANIFEST = Path(__file__).resolve().parents[1] / "data" / "rosters-2027.json"
TEAM_CODES = {
    "Chennai Super Kings": "CSK",
    "Delhi Capitals": "DC",
    "Gujarat Titans": "GT",
    "Kolkata Knight Riders": "KKR",
    "Lucknow Super Giants": "LSG",
    "Mumbai Indians": "MI",
    "Punjab Kings": "PBKS",
    "Rajasthan Royals": "RR",
    "Royal Challengers Bangalore": "RCB",
    "Royal Challengers Bengaluru": "RCB",
    "Sunrisers Hyderabad": "SRH",
}
MAX_DOWNLOAD = 100 * 1024 * 1024


def build_manifest(archive):
    latest = {}
    appearances = {}
    through = None
    matches = 0

    for file in archive.infolist():
        if not file.filename.endswith(".json"):
            continue
        info = json.loads(archive.read(file))["info"]
        if str(info["season"]) != str(SEASON):
            continue

        match_date = max(date.fromisoformat(day) for day in info["dates"])
        if match_date.year != SEASON:
            raise ValueError(f"Unexpected date for the IPL {SEASON}: {match_date}")
        if len(info["teams"]) != 2 or set(info["teams"]) != info["players"].keys():
            raise ValueError(f"Mismatched teams and player lists in {file.filename}")

        through = max(through, match_date) if through else match_date
        matches += 1
        registry = info.get("registry", {}).get("people", {})

        for team, players in info["players"].items():
            if team not in TEAM_CODES:
                raise ValueError(f"Unknown IPL team: {team}")
            if not players or any(not isinstance(player, str) or not player.strip() for player in players):
                raise ValueError(f"Invalid IPL player list in {file.filename}")
            code = TEAM_CODES[team]
            appearances.setdefault(code, set())
            for player in players:
                identity = registry.get(player) or player
                # Keep the latest published spelling per Cricsheet ID, with a stable tie-break.
                entry = (match_date, code, player)
                latest[identity] = max(latest.get(identity, entry), entry)

    for _, team, player in latest.values():
        appearances[team].add(player)

    return {
        "season": SEASON,
        "source": SOURCE,
        "through": through.isoformat() if through else None,
        "matches": matches,
        "teams": {
            team: sorted(entries, key=lambda player: (player.casefold(), player))
            for team, entries in sorted(appearances.items())
            if entries
        },
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archive", type=Path, help="Read an existing Cricsheet ZIP for offline use")
    parser.add_argument("--output", type=Path, default=MANIFEST, help="Override the manifest path")
    args = parser.parse_args()

    if args.archive:
        archive_source = args.archive
    else:
        with urlopen(SOURCE_URL, timeout=60) as response:
            downloaded = response.read(MAX_DOWNLOAD + 1)
        if len(downloaded) > MAX_DOWNLOAD:
            raise ValueError("Cricsheet archive exceeds the download size limit")
        archive_source = io.BytesIO(downloaded)

    with ZipFile(archive_source) as archive:
        manifest = build_manifest(archive)

    previous_text = args.output.read_text(encoding="utf-8") if args.output.exists() else None
    previous = json.loads(previous_text) if previous_text is not None else {}
    older_date = (manifest["through"] or "") < (previous.get("through") or "")
    fewer_matches = manifest["matches"] < previous.get("matches", 0)
    if older_date or fewer_matches:
        raise ValueError("Cricsheet published fewer matches than the saved snapshot")

    content = json.dumps(manifest, ensure_ascii=False, indent=2) + "\n"
    if content != previous_text:
        temporary = args.output.with_suffix(".json.tmp")
        temporary.write_text(content, encoding="utf-8")
        temporary.replace(args.output)
    print(f"IPL {SEASON}: {manifest['matches']} matches across {len(manifest['teams'])} franchises")


if __name__ == "__main__":
    main()
