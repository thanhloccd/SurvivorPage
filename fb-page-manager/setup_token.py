#!/usr/bin/env python3
"""Exchange a short-lived User Token for a never-expiring Page Access Token."""

import argparse
import json
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ENV_PATH = Path(__file__).resolve().parent / ".env"


def load_env(path: Path) -> dict[str, str]:
    data: dict[str, str] = {}
    if not path.exists():
        return data
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        data[key.strip()] = value.strip().strip('"').strip("'")
    return data


def update_env(path: Path, updates: dict[str, str]) -> None:
    lines = path.read_text(encoding="utf-8").splitlines() if path.exists() else []
    seen: set[str] = set()
    new_lines: list[str] = []
    for raw_line in lines:
        stripped = raw_line.strip()
        if stripped and not stripped.startswith("#") and "=" in stripped:
            key = stripped.split("=", 1)[0].strip()
            if key in updates:
                new_lines.append(f"{key}={updates[key]}")
                seen.add(key)
                continue
        new_lines.append(raw_line)
    for key, value in updates.items():
        if key not in seen:
            new_lines.append(f"{key}={value}")
    path.write_text("\n".join(new_lines) + "\n", encoding="utf-8")


def graph_get(version: str, endpoint: str, params: dict[str, str]) -> dict:
    query = urllib.parse.urlencode(params)
    url = f"https://graph.facebook.com/{version}/{endpoint.lstrip('/')}?{query}"
    req = urllib.request.Request(url, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        try:
            err = json.loads(body).get("error", {})
            msg = f"{err.get('message', body)} (code={err.get('code')}, subcode={err.get('error_subcode')})"
        except json.JSONDecodeError:
            msg = body
        raise RuntimeError(f"Graph API error on {endpoint}: {msg}") from exc


def format_expiry(ts: int | None) -> str:
    if not ts or ts == 0:
        return "NEVER (vĩnh viễn)"
    dt = datetime.fromtimestamp(ts, tz=timezone.utc)
    return dt.strftime("%Y-%m-%d %H:%M UTC")


def main() -> int:
    parser = argparse.ArgumentParser(description="Setup never-expiring Facebook Page Access Token")
    parser.add_argument("--page-id", help="Select a specific Page ID if multiple pages exist")
    args = parser.parse_args()

    env = load_env(ENV_PATH)
    version = env.get("FB_GRAPH_VERSION") or "v27.0"
    app_id = env.get("FB_APP_ID", "")
    app_secret = env.get("FB_APP_SECRET", "")
    short_token = env.get("FB_SHORT_USER_TOKEN", "")

    missing = [
        name
        for name, val in [
            ("FB_APP_ID", app_id),
            ("FB_APP_SECRET", app_secret),
            ("FB_SHORT_USER_TOKEN", short_token),
        ]
        if not val
    ]
    if missing:
        print(f"ERROR: Thiếu giá trị trong .env: {', '.join(missing)}", file=sys.stderr)
        return 1

    app_token = f"{app_id}|{app_secret}"

    # 1. Inspect input token
    debug_in = graph_get(version, "debug_token", {"input_token": short_token, "access_token": app_token}).get("data", {})
    if not debug_in.get("is_valid"):
        print("ERROR: FB_SHORT_USER_TOKEN không hợp lệ hoặc đã hết hạn. Hãy tạo lại trong Graph API Explorer.", file=sys.stderr)
        return 1

    token_type = debug_in.get("type", "UNKNOWN")
    scopes = debug_in.get("scopes", [])
    print(f"Input token OK | type={token_type} | expires={format_expiry(debug_in.get('expires_at'))}")
    print(f"Scopes: {', '.join(scopes) if scopes else '(none)'}")

    # 2. If user accidentally pasted a Page Token directly, still support checking/saving it
    if token_type == "PAGE":
        me = graph_get(version, "me", {"fields": "id,name,category", "access_token": short_token})
        page_id = me["id"]
        page_name = me.get("name", "")
        update_env(
            ENV_PATH,
            {
                "FB_PAGE_ID": page_id,
                "FB_PAGE_NAME": page_name,
                "FB_PAGE_ACCESS_TOKEN": short_token,
            },
        )
        print(f"\nSaved Page Token trực tiếp cho Page: {page_name} (ID: {page_id})")
        if debug_in.get("expires_at", 0) != 0:
            print(
                "LƯU Ý: Token này có hạn sử dụng vì là Page Token tạo trực tiếp từ Explorer. "
                "Để lấy Token vĩnh viễn, hãy lấy User Token rồi chạy lại script này."
            )
        return 0

    # 3. Exchange short-lived User Token -> long-lived User Token (60 days)
    exchanged = graph_get(
        version,
        "oauth/access_token",
        {
            "grant_type": "fb_exchange_token",
            "client_id": app_id,
            "client_secret": app_secret,
            "fb_exchange_token": short_token,
        },
    )
    long_user_token = exchanged.get("access_token")
    if not long_user_token:
        print("ERROR: Không đổi được sang Long-lived User Token.", file=sys.stderr)
        return 1

    # 4. Fetch managed Pages using the Long-lived User Token -> returns never-expiring Page Tokens
    accounts_resp = graph_get(
        version,
        "me/accounts",
        {
            "fields": "id,name,category,access_token,tasks",
            "access_token": long_user_token,
        },
    )
    pages = accounts_resp.get("data", [])
    if not pages:
        print(
            "ERROR: Không tìm thấy Page nào thuộc quyền quản lý của token này. "
            "Hãy đảm bảo bạn đã tick chọn Page khi bấm Generate Access Token (với quyền pages_show_list).",
            file=sys.stderr,
        )
        return 1

    print(f"\nTìm thấy {len(pages)} Page:")
    for idx, p in enumerate(pages, 1):
        print(f"  {idx}. {p.get('name')} (ID: {p.get('id')}, category: {p.get('category', 'N/A')})")

    selected = None
    if args.page_id:
        for p in pages:
            if p.get("id") == args.page_id:
                selected = p
                break
        if not selected:
            print(f"ERROR: Không tìm thấy Page ID {args.page_id}.", file=sys.stderr)
            return 1
    else:
        selected = pages[0]

    page_id = selected["id"]
    page_name = selected.get("name", "")
    page_token = selected["access_token"]

    # 5. Verify the resulting Page Token expiry
    debug_page = graph_get(version, "debug_token", {"input_token": page_token, "access_token": app_token}).get("data", {})
    page_scopes = debug_page.get("scopes", [])
    page_expiry = format_expiry(debug_page.get("expires_at"))

    update_env(
        ENV_PATH,
        {
            "FB_PAGE_ID": page_id,
            "FB_PAGE_NAME": page_name,
            "FB_PAGE_ACCESS_TOKEN": page_token,
        },
    )

    print(f"\nSUCCESS! Đã lưu cấu hình vào .env:")
    print(f"  Page: {page_name} (ID: {page_id})")
    print(f"  Token expiry: {page_expiry}")
    print(f"  Granted scopes ({len(page_scopes)}): {', '.join(page_scopes)}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except RuntimeError as e:
        print(str(e), file=sys.stderr)
        raise SystemExit(1)
