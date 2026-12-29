"""Writes lib/l10n/app_rw.arb from the approved rows of the translation spreadsheet.

    python tool/arb_from_xlsx.py translations/ORELAXER-app-Kinyarwanda.xlsx rw

Only rows with Approved = Yes are written; any other phrase shows in English.
Placeholders ({count}, {name}, ...) must match the English, or the script stops.
Needs openpyxl (pip install openpyxl). Run flutter gen-l10n afterwards.
"""
import json
import re
import sys

from openpyxl import load_workbook

SHEETS = ['App phrases', 'Form messages', 'Dates', 'Statuses']


def arb_key(key):
    """form.planner.arrival.2 -> formPlannerArrival2 (the key used in the app)."""
    parts = key.split('.')
    return parts[0] + ''.join(p[:1].upper() + p[1:] for p in parts[1:])


def placeholders(text):
    return sorted(set(re.findall(r'\{(\w+)[,}]', text)))


def main(xlsx, locale):
    template = json.load(open('lib/l10n/app_en.arb', encoding='utf-8'))
    wb = load_workbook(xlsx, data_only=True)
    out = {'@@locale': locale}
    problems = []
    for name in SHEETS:
        if name not in wb.sheetnames:
            continue
        for row in wb[name].iter_rows(min_row=2, values_only=True):
            key, english, text, approved = row[2], row[3], row[4], row[5]
            if not key or str(approved).strip().lower() != 'yes' or not text:
                continue
            k = arb_key(key)
            if k not in template:
                problems.append(f'{key}: not in app_en.arb')
            elif template[k] != english:
                problems.append(f'{key}: the English in the sheet differs from app_en.arb')
            elif placeholders(english) != placeholders(text):
                problems.append(f'{key}: placeholders differ from the English')
            else:
                out[k] = text.strip()
    if problems:
        sys.exit('Not written:\n' + '\n'.join(problems))
    path = f'lib/l10n/app_{locale}.arb'
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
        f.write('\n')
    print(f'{path}: {len(out) - 1} approved phrases')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else 'rw')
