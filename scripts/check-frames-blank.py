#!/usr/bin/env python3
"""
اعتبارسنجی blankness فریم‌های Visual Regression — WEB-E2E-002
استفاده: python3 scripts/check-frames-blank.py <run-id>
هر فریم باید «غیر یکنواخت» باشد (std>=3) تا ثابت شود محتوای واقعی در دید کاربر هست.
گزارش: docs/evidence/visual-regression/frames-report-<run-id>.txt
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
run_id = sys.argv[1] if len(sys.argv) > 1 else ""
base = ROOT / "docs" / "evidence" / "visual-regression" / run_id
frames_root = base / "frames"

lines = [f"# Frames blankness report — {run_id}"]
total = passed = 0
blanks = []
for d in sorted(frames_root.iterdir()) if frames_root.exists() else []:
    if not d.is_dir():
        continue
    for f in sorted(d.glob("*.png")):
        total += 1
        a = np.asarray(Image.open(f).convert("L"))
        sd = float(a.std())
        ok = sd >= 3.0
        if ok:
            passed += 1
        else:
            blanks.append(f"{d.name}/{f.name} sd={sd:.2f}")
        lines.append(f"{'PASS' if ok else 'FAIL'}  {d.name}/{f.name}  std={sd:.2f}")

lines.insert(1, f"نتیجه: {passed}/{total} فریم غیرخالی PASS")
if blanks:
    lines.append("")
    lines.append("فریم‌های خالی (FAIL):")
    lines.extend(blanks)
out = ROOT / "docs" / "evidence" / "visual-regression" / f"frames-report-{run_id}.txt"
out.write_text("\n".join(lines), encoding="utf-8")
print(f"FRAMES: {passed}/{total} PASS — report: {out.relative_to(ROOT)}")
if blanks:
    print("BLANK FRAMES:", len(blanks))
    for b in blanks[:10]:
        print("  ", b)
sys.exit(1 if blanks else 0)
