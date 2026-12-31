"""Build the local word bank from the learner's Oxford 3000 by CEFR PDF."""
import json
import re
import sys
from pathlib import Path


def extract(pages):
    level = None
    words = {}
    for page in pages:
        for raw in page.splitlines():
            line = " ".join(raw.split())
            if re.fullmatch(r"[AB][12]", line):
                level = line
                continue
            if not line or line.startswith(("©", "The Oxford")) or re.match(r"^\d+ /", line):
                continue
            if line in ("adj.", "number"):
                continue
            head = re.split(r" (?:\(|adj\.|adv\.|v\.|n\.|det\.|pron\.|prep\.|conj\.|exclam\.|modal |auxiliary |number|ordinal|indefinite |definite )", line)[0]
            head = re.sub(r"\d+$", "", head).replace("’", "'")
            for word in head.split(", "):
                if not level or not re.fullmatch(r"[A-Za-z'-]+(?: [A-Za-z'-]+)*", word):
                    raise ValueError(line)
                words.setdefault(word.lower(), [word, level])
    if len(words) < 2800:
        raise ValueError("Incomplete word list")
    return list(words.values())


if __name__ == "__main__":
    import pymupdf
    with pymupdf.open(sys.argv[1]) as pdf:
        bank = extract(page.get_text() for page in pdf)
    target = Path(__file__).resolve().parents[1] / ".local" / "vocabulary.json"
    target.parent.mkdir(exist_ok=True)
    target.write_text(json.dumps(bank), encoding="utf8")
    print(len(bank), "distinct words and phrases")
