from __future__ import annotations

import argparse
import os
from pathlib import Path

WORKER_JS = """export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const rawPath = decodeURIComponent(url.pathname.replace(/^\\/+/, ""));
    const path = rawPath || "index.html";

    let obj = await env.BUCKET.get(path);

    // Підтримка шляхів без .html (наприклад, /sites/consular_ua)
    if (!obj && !path.endsWith(".html") && !path.includes(".")) {
      obj = await env.BUCKET.get(`${path}.html`);
    }

    if (obj) {
      const headers = new Headers();
      obj.writeHttpMetadata(headers);
      headers.set("etag", obj.httpEtag);
      return new Response(obj.body, { headers, status: 200 });
    }

    const page404 = await env.BUCKET.get("404.html");
    const headers = new Headers();
    if (page404) {
      page404.writeHttpMetadata(headers);
      headers.set("etag", page404.httpEtag);
      return new Response(page404.body, { headers, status: 404 });
    }

    return new Response("Not Found", { status: 404 });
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


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Generate worker.js and wrangler.toml inside generation_artifacts/."
    )
    parser.add_argument(
        "--out-dir",
        default="generation_artifacts",
        help="Target directory (default: generation_artifacts)",
    )
    parser.add_argument(
        "--bucket",
        default=os.environ.get("R2_BUCKET_NAME", "my-r2-bucket"),
        help="R2 bucket name (default: R2_BUCKET_NAME env var)",
    )
    parser.add_argument(
        "--name",
        default="r2-site-router",
        help="Cloudflare Worker name (default: r2-site-router)",
    )
    args = parser.parse_args()

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    (out_dir / "worker.js").write_text(WORKER_JS, encoding="utf-8")
    (out_dir / "wrangler.toml").write_text(
        WRANGLER_TOML_TEMPLATE.format(
            worker_name=args.name,
            bucket_name=args.bucket,
        ),
        encoding="utf-8",
    )

    print(f"Created {out_dir / 'worker.js'} and {out_dir / 'wrangler.toml'}")


if __name__ == "__main__":
    main()

