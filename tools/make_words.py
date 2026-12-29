import json

with open("data/typing_dataset.json", encoding="utf-8") as f:
    data = json.load(f)

texts = {"easy": [], "medium": [], "hard": []}
for topic in data.values():
    for level, items in topic.items():
        texts[level] += items

texts = {level: list(dict.fromkeys(items)) for level, items in texts.items()}

with open("js/words.js", "w", encoding="utf-8") as f:
    f.write(f"const texts = {json.dumps(texts)};\n")

print({level: len(items) for level, items in texts.items()})