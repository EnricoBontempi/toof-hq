#!/usr/bin/env python3
"""Genera business_plan/simulatore/src/data/businessPlanData.json
direttamente dalle fonti autorevoli:
  - business_plan/03_costi_dati.csv
  - business_plan/04_input.toml
  - business_plan/05_input.toml

Nessun listino o parametro viene ricopiato a mano nel simulatore.
"""
import csv
import json
import os
import tomllib

SIM_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BP_DIR = os.path.dirname(SIM_DIR)
OUT_PATH = os.path.join(SIM_DIR, "src", "data", "businessPlanData.json")


def main():
    with open(os.path.join(BP_DIR, "03_costi_dati.csv"), encoding="utf-8") as f:
        costi_rows = list(csv.DictReader(f, delimiter=";"))

    with open(os.path.join(BP_DIR, "04_input.toml"), "rb") as f:
        input4 = tomllib.load(f)

    with open(os.path.join(BP_DIR, "05_input.toml"), "rb") as f:
        input5 = tomllib.load(f)

    payload = {
        "meta": {
            "fonti": [
                "business_plan/03_costi_dati.csv",
                "business_plan/04_input.toml",
                "business_plan/05_input.toml",
            ],
            "generato_da": "business_plan/simulatore/scripts/sync_data.py",
        },
        "costi": costi_rows,
        "input4": input4,
        "input5": input5,
    }

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
        f.write("\n")

    print(
        f"Generato {os.path.relpath(OUT_PATH, BP_DIR)}: "
        f"{len(costi_rows)} righe CSV, "
        f"{len(input4['dizionario'])} chiavi p4, "
        f"{len(input5['dizionario'])} chiavi p5."
    )


if __name__ == "__main__":
    main()
