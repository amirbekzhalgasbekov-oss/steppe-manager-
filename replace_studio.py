#!/usr/bin/env python3
"""Массовая замена студии/футера во всех файлах сайта.

Запуск (из папки с сайтом или указать путь):
  python replace_studio.py            # пробный прогон, ничего не меняет
  python replace_studio.py --apply    # применить изменения
  python replace_studio.py C:\\site --apply
"""
import os
import sys

# (что искать, на что менять) — при необходимости добавляй свои строки
REPLACEMENTS = [
    ("© 2026 Amirbek Zhalgasbekov. Все права защищены.",
     "© 2026 Amirbek Zhalgasbekov, Danat Zhanabay · Zh.DA. Все права защищены."),
    ("Copyright (c) 2026 Amirbek Zhalgasbekov.",
     "Copyright (c) 2026 Amirbek Zhalgasbekov and Danat Zhanabay (Zh.DA)."),
    ("<li><b>Автор:</b> Жалгасбеков Амирбек</li>",
     "<li><b>Авторы:</b> Жалгасбеков Амирбек, Жанабай Данат</li>"),
    ("Zh.A.T", "Zh.DA"),
]

EXTENSIONS = (".html", ".htm", ".js", ".css", ".json", ".webmanifest", ".txt", ".md", "LICENSE")
SKIP_DIRS = {".git", "node_modules", ".idea", ".vscode"}


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    apply = "--apply" in sys.argv
    root = args[0] if args else "."

    changed_files = 0
    total = 0
    for folder, dirs, files in os.walk(root):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        for name in files:
            if not name.endswith(EXTENSIONS):
                continue
            path = os.path.join(folder, name)
            try:
                with open(path, encoding="utf-8") as f:
                    text = f.read()
            except (UnicodeDecodeError, OSError):
                continue

            new = text
            count = 0
            for old, rep in REPLACEMENTS:
                n = new.count(old)
                if n:
                    new = new.replace(old, rep)
                    count += n
            if count:
                changed_files += 1
                total += count
                print(f"{'OK ' if apply else 'найдено'}  {path}  ({count})")
                if apply:
                    with open(path, "w", encoding="utf-8", newline="") as f:
                        f.write(new)

    print(f"\nФайлов: {changed_files}, замен: {total}")
    if not apply:
        print("Это пробный прогон. Добавь --apply, чтобы применить.")


if __name__ == "__main__":
    main()
