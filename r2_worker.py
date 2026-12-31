from __future__ import annotations

from entry_point2 import get_config, get_urls
import os
from pathlib import Path

WORKER_JS ="""

export default {
  async fetch(request, env) {
    const path = decodeURIComponent(new URL(request.url).pathname.slice(1)) || "index.html";
    const status = path_list.has(path) ? 200 : 404;
    const obj = await env.BUCKET.get(status === 200 ? path : "404.html");

    const headers = new Headers();
    obj.writeHttpMetadata(headers);
    headers.set("etag", obj.httpEtag);

    return new Response(obj.body, { headers, status });
  },
};
"""

WRANGLER_TOML_TEMPLATE = """name = "{worker_name}"
main = "worker.js"
compatibility_date = "2026-01-01"

[[r2_buckets]]
binding = "BUCKET"
bucket_name = "{bucket_name}"


[[routes]]
pattern = "pt-partners-legal.com/*"
zone_name = "pt-partners-legal.com"
"""

WORKER_NAME = os.environ.get("R2_WORKER_NAME", "r2-site-router")
BUCKET_NAME = os.environ.get("R2_BUCKET_NAME", "my-r2-bucket")
def main() -> None:
    config = get_config()
    urls = [ u.lstrip('/')  for u, _ in get_urls(config=config)]
    urls.append("index.html")
    urls.append('sitemap.xml')
    urls.append('robots.txt')


    start_JS = f'const path_list = new Set({urls});'
    print("URLS: ",urls)

    out_dir = Path(config["sites_directory"])
    out_dir.mkdir(parents=True, exist_ok=True)

    (out_dir / "worker.js").write_text(start_JS + WORKER_JS, encoding="utf-8")
    (out_dir / "wrangler.toml").write_text(
        WRANGLER_TOML_TEMPLATE.format(
            worker_name=WORKER_NAME,
            bucket_name=BUCKET_NAME,
        ),
        encoding="utf-8",
    )

    print(f"Created {out_dir / 'worker.js'} and {out_dir / 'wrangler.toml'}")


if __name__ == "__main__":
    main()

