from pathlib import Path
import html
import tomllib

INDEX_HTML = """<!doctype html>
<html lang="uk">
<head>
  <meta charset="utf-8">
  <meta http-equiv="refresh" content="0; url=/sites/consular_ua.html">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Перехід на сторінку</title>
</head>
<body>
  <p>Перехід на <a href="/sites/consular_ua.html">/sites/consular_ua.html</a>…</p>
  <script>location.replace("/sites/consular_ua.html");</script>
</body>
</html>
"""

NOT_FOUND_HTML_START = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>404</title>
  <style>
    *, *::before, *::after {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #f5f5f5;
      color: #1a1a1a;
    }

    .box {
      background: #ffffff;
      padding: 40px;
      border-radius: 16px;
      max-width: 520px;
      width: 100%;
    }

    h1 {
      margin: 0 0 12px;
      font-size: 32px;
      font-weight: 600;
      line-height: 1.1;
    }

    p {
      margin: 0 0 24px;
      color: #555555;
      font-size: 16px;
    }

    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li + li {
      margin-top: 10px;
    }

    a {
      text-decoration: none;
      color: #1a1a1a;
      border-bottom: 1px solid #cccccc;
      padding-bottom: 1px;
      transition: border-color 0.15s ease;
    }

    a:hover {
      border-color: #1a1a1a;
    }

    @media (max-width: 768px) {
      body {
        display: block;
        padding: 0;
        background: #ffffff;
      }

      .box {
        padding: 24px 16px;
        border-radius: 0;
        background: transparent;
      }
    }
  </style>
</head>
<body>
  <main class="box">
    <h1>404</h1>
    <p>Available pages:</p>
    <ul>
"""
NOT_FOUND_HTML_END ="""
    </ul>
  </main>
</body>
</html>
"""


def get_config(config_file: str = "sitegen.toml") -> dict:
    config_path = Path(config_file)
    raw_config_toml = config_path.read_text(encoding="utf-8")
    return tomllib.loads(raw_config_toml)


def get_urls(config: dict) -> list[tuple[str, str]]:
    data_config = config.get("data_config", [])
    entries: list[tuple[str, str]] = []
    for item in data_config:
        prefix = str(item.get("prefix", "")).strip("/")
        site_name = str(item.get("site_name", "")).lstrip("/")
        parts = [p for p in (prefix, site_name) if p]
        url = "/" + "/".join(parts)
        label = Path(site_name).name if site_name else url
        entries.append((url, label))
    return entries


def generate_items_html(entries: list[tuple[str, str]]) -> str:
    rows = []
    for url, label in entries:
        safe_url = html.escape(url, quote=True)
        safe_label = html.escape(label)
        rows.append(f'      <li><a href="{safe_url}">{safe_label}</a></li>')
    return "\n".join(rows)


def main() -> None:
    config = get_config()
    entries = get_urls(config=config)
    items_html = generate_items_html(entries=entries)

    out_dir = Path(config["sites_directory"])
    out_dir.mkdir(parents=True, exist_ok=True)
    
    content_404 = NOT_FOUND_HTML_START + items_html + NOT_FOUND_HTML_END

    (out_dir / "index.html").write_text(INDEX_HTML.strip() + "\n", encoding="utf-8")
    (out_dir / "404.html").write_text(content_404, encoding="utf-8")


if __name__ == "__main__":
    main()

