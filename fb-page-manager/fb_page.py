#!/usr/bin/env python3
"""Facebook Page Manager CLI powered by Meta Graph API (stdlib only)."""

import argparse
import json
import mimetypes
import sys
import urllib.error
import urllib.parse
import urllib.request
import uuid
from datetime import datetime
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


class GraphClient:
    def __init__(self, version: str, page_id: str, page_token: str) -> None:
        self.version = version
        self.page_id = page_id
        self.page_token = page_token
        self.base = f"https://graph.facebook.com/{version}"

    def _handle_response(self, req: urllib.request.Request) -> dict:
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            body = exc.read().decode("utf-8", errors="replace")
            try:
                err = json.loads(body).get("error", {})
                msg = f"{err.get('message', body)} (code={err.get('code')}, subcode={err.get('error_subcode')})"
            except json.JSONDecodeError:
                msg = body
            raise RuntimeError(f"Graph API error: {msg}") from exc

    def get(self, endpoint: str, params: dict[str, str] | None = None) -> dict:
        q = dict(params or {})
        q["access_token"] = self.page_token
        url = f"{self.base}/{endpoint.lstrip('/')}?{urllib.parse.urlencode(q)}"
        return self._handle_response(urllib.request.Request(url, method="GET"))

    def post_form(self, endpoint: str, fields: dict[str, str]) -> dict:
        data = dict(fields)
        data["access_token"] = self.page_token
        encoded = urllib.parse.urlencode(data).encode("utf-8")
        req = urllib.request.Request(
            f"{self.base}/{endpoint.lstrip('/')}",
            data=encoded,
            method="POST",
            headers={"Content-Type": "application/x-www-form-urlencoded"},
        )
        return self._handle_response(req)

    def post_json(self, endpoint: str, payload: dict) -> dict:
        url = f"{self.base}/{endpoint.lstrip('/')}?{urllib.parse.urlencode({'access_token': self.page_token})}"
        body = json.dumps(payload).encode("utf-8")
        req = urllib.request.Request(
            url,
            data=body,
            method="POST",
            headers={"Content-Type": "application/json"},
        )
        return self._handle_response(req)

    def post_multipart(self, endpoint: str, fields: dict[str, str], file_field: str, file_path: Path) -> dict:
        boundary = f"----FBPageManager{uuid.uuid4().hex}"
        chunks: list[bytes] = []

        all_fields = dict(fields)
        all_fields["access_token"] = self.page_token
        for key, value in all_fields.items():
            chunks.append(f"--{boundary}\r\n".encode("utf-8"))
            chunks.append(f'Content-Disposition: form-data; name="{key}"\r\n\r\n'.encode("utf-8"))
            chunks.append(f"{value}\r\n".encode("utf-8"))

        mime = mimetypes.guess_type(str(file_path))[0] or "application/octet-stream"
        file_bytes = file_path.read_bytes()
        chunks.append(f"--{boundary}\r\n".encode("utf-8"))
        chunks.append(
            f'Content-Disposition: form-data; name="{file_field}"; filename="{file_path.name}"\r\n'.encode("utf-8")
        )
        chunks.append(f"Content-Type: {mime}\r\n\r\n".encode("utf-8"))
        chunks.append(file_bytes)
        chunks.append(b"\r\n")
        chunks.append(f"--{boundary}--\r\n".encode("utf-8"))

        body = b"".join(chunks)
        req = urllib.request.Request(
            f"{self.base}/{endpoint.lstrip('/')}",
            data=body,
            method="POST",
            headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
        )
        return self._handle_response(req)

    def delete(self, endpoint: str) -> dict:
        url = f"{self.base}/{endpoint.lstrip('/')}?{urllib.parse.urlencode({'access_token': self.page_token})}"
        return self._handle_response(urllib.request.Request(url, method="DELETE"))


def parse_schedule_time(raw: str) -> int:
    if raw.isdigit():
        return int(raw)
    dt = datetime.fromisoformat(raw)
    return int(dt.timestamp())


def get_client() -> GraphClient:
    env = load_env(ENV_PATH)
    version = env.get("FB_GRAPH_VERSION") or "v27.0"
    page_id = env.get("FB_PAGE_ID", "")
    page_token = env.get("FB_PAGE_ACCESS_TOKEN", "")
    if not page_id or not page_token:
        raise RuntimeError("Chưa có FB_PAGE_ID hoặc FB_PAGE_ACCESS_TOKEN trong .env. Hãy chạy setup_token.py trước.")
    return GraphClient(version, page_id, page_token)


def cmd_info(client: GraphClient, _args: argparse.Namespace) -> None:
    data = client.get(
        client.page_id,
        {"fields": "id,name,category,fan_count,followers_count,about,link,username"},
    )
    print(json.dumps(data, ensure_ascii=False, indent=2))


def cmd_posts(client: GraphClient, args: argparse.Namespace) -> None:
    data = client.get(
        f"{client.page_id}/posts",
        {
            "fields": "id,message,created_time,permalink_url,shares,reactions.summary(true),comments.summary(true)",
            "limit": str(args.limit),
        },
    )
    print(json.dumps(data, ensure_ascii=False, indent=2))


def cmd_post(client: GraphClient, args: argparse.Namespace) -> None:
    if not args.message and not args.photo and not args.photos and not args.link:
        raise RuntimeError("Cần ít nhất --message, --link, --photo hoặc --photos.")

    schedule_ts = parse_schedule_time(args.schedule) if args.schedule else None

    if args.dry_run:
        preview = {
            "dry_run": True,
            "page_id": client.page_id,
            "message": args.message,
            "link": args.link,
            "photo": args.photo,
            "photos": args.photos,
            "scheduled_publish_time": schedule_ts,
        }
        print(json.dumps(preview, ensure_ascii=False, indent=2))
        return

    # Multiple local photos -> upload unpublished first, then create feed post
    if args.photos:
        paths = [Path(p.strip()).expanduser().resolve() for p in args.photos.split(",") if p.strip()]
        for p in paths:
            if not p.exists():
                raise RuntimeError(f"Không tìm thấy file ảnh: {p}")
        media_ids: list[str] = []
        for p in paths:
            up = client.post_multipart(f"{client.page_id}/photos", {"published": "false"}, "source", p)
            media_ids.append(up["id"])
        fields: dict[str, str] = {}
        if args.message:
            fields["message"] = args.message
        for idx, mid in enumerate(media_ids):
            fields[f"attached_media[{idx}]"] = json.dumps({"media_fbid": mid})
        if schedule_ts:
            fields["published"] = "false"
            fields["scheduled_publish_time"] = str(schedule_ts)
        result = client.post_form(f"{client.page_id}/feed", fields)
        print(json.dumps(result, ensure_ascii=False, indent=2))
        return

    # Single photo (local file or URL)
    if args.photo:
        fields = {}
        if args.message:
            fields["caption"] = args.message
        if schedule_ts:
            fields["published"] = "false"
            fields["scheduled_publish_time"] = str(schedule_ts)
        if args.photo.startswith(("http://", "https://")):
            fields["url"] = args.photo
            result = client.post_form(f"{client.page_id}/photos", fields)
        else:
            p = Path(args.photo).expanduser().resolve()
            if not p.exists():
                raise RuntimeError(f"Không tìm thấy file ảnh: {p}")
            result = client.post_multipart(f"{client.page_id}/photos", fields, "source", p)
        print(json.dumps(result, ensure_ascii=False, indent=2))
        return

    # Text / link post
    fields = {}
    if args.message:
        fields["message"] = args.message
    if args.link:
        fields["link"] = args.link
    if schedule_ts:
        fields["published"] = "false"
        fields["scheduled_publish_time"] = str(schedule_ts)
    result = client.post_form(f"{client.page_id}/feed", fields)
    print(json.dumps(result, ensure_ascii=False, indent=2))


def cmd_delete_post(client: GraphClient, args: argparse.Namespace) -> None:
    print(json.dumps(client.delete(args.post_id), ensure_ascii=False, indent=2))


def cmd_comments(client: GraphClient, args: argparse.Namespace) -> None:
    data = client.get(
        f"{args.post_id}/comments",
        {
            "fields": "id,from,message,created_time,is_hidden,like_count,comment_count",
            "limit": str(args.limit),
        },
    )
    print(json.dumps(data, ensure_ascii=False, indent=2))


def cmd_reply_comment(client: GraphClient, args: argparse.Namespace) -> None:
    res = client.post_form(f"{args.comment_id}/comments", {"message": args.message})
    print(json.dumps(res, ensure_ascii=False, indent=2))


def cmd_hide_comment(client: GraphClient, args: argparse.Namespace) -> None:
    is_hidden = "false" if args.unhide else "true"
    res = client.post_form(args.comment_id, {"is_hidden": is_hidden})
    print(json.dumps(res, ensure_ascii=False, indent=2))


def cmd_delete_comment(client: GraphClient, args: argparse.Namespace) -> None:
    print(json.dumps(client.delete(args.comment_id), ensure_ascii=False, indent=2))


def cmd_insights(client: GraphClient, args: argparse.Namespace) -> None:
    metrics = args.metrics or "page_post_engagements,page_impressions_unique,page_views_total,page_follows"
    data = client.get(f"{client.page_id}/insights", {"metric": metrics, "period": args.period})
    print(json.dumps(data, ensure_ascii=False, indent=2))


def cmd_inbox(client: GraphClient, args: argparse.Namespace) -> None:
    data = client.get(
        f"{client.page_id}/conversations",
        {
            "fields": "id,updated_time,participants,messages.limit(5){id,from,message,created_time}",
            "limit": str(args.limit),
        },
    )
    print(json.dumps(data, ensure_ascii=False, indent=2))


def cmd_send_message(client: GraphClient, args: argparse.Namespace) -> None:
    payload = {
        "recipient": {"id": args.psid},
        "messaging_type": "RESPONSE",
        "message": {"text": args.message},
    }
    res = client.post_json(f"{client.page_id}/messages", payload)
    print(json.dumps(res, ensure_ascii=False, indent=2))


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description="Facebook Page Manager CLI")
    sub = p.add_subparsers(dest="command", required=True)

    sub.add_parser("info", help="Xem thông tin Page").set_defaults(func=cmd_info)

    sp = sub.add_parser("posts", help="Lấy danh sách bài đăng gần đây")
    sp.add_argument("--limit", type=int, default=10)
    sp.set_defaults(func=cmd_posts)

    sp = sub.add_parser("post", help="Đăng bài mới (text/link/ảnh/lên lịch)")
    sp.add_argument("--message", "-m", default="")
    sp.add_argument("--link", default="")
    sp.add_argument("--photo", default="", help="Đường dẫn ảnh trên máy hoặc URL ảnh")
    sp.add_argument("--photos", default="", help="Nhiều ảnh cục bộ, phân tách bằng dấu phẩy")
    sp.add_argument("--schedule", default="", help="Thời gian hẹn đăng (ISO 8601 như 2026-12-27T19:00:00+07:00 hoặc Unix timestamp)")
    sp.add_argument("--dry-run", action="store_true", help="Xem trước, chưa đăng thật")
    sp.set_defaults(func=cmd_post)

    sp = sub.add_parser("delete-post", help="Xóa bài đăng")
    sp.add_argument("--post-id", required=True)
    sp.set_defaults(func=cmd_delete_post)

    sp = sub.add_parser("comments", help="Đọc comment của một bài đăng")
    sp.add_argument("--post-id", required=True)
    sp.add_argument("--limit", type=int, default=25)
    sp.set_defaults(func=cmd_comments)

    sp = sub.add_parser("reply-comment", help="Trả lời một comment")
    sp.add_argument("--comment-id", required=True)
    sp.add_argument("--message", "-m", required=True)
    sp.set_defaults(func=cmd_reply_comment)

    sp = sub.add_parser("hide-comment", help="Ẩn hoặc hiện lại một comment")
    sp.add_argument("--comment-id", required=True)
    sp.add_argument("--unhide", action="store_true")
    sp.set_defaults(func=cmd_hide_comment)

    sp = sub.add_parser("delete-comment", help="Xóa một comment")
    sp.add_argument("--comment-id", required=True)
    sp.set_defaults(func=cmd_delete_comment)

    sp = sub.add_parser("insights", help="Xem thống kê Page Insights")
    sp.add_argument("--period", default="day", choices=["day", "week", "days_28"])
    sp.add_argument("--metrics", default="")
    sp.set_defaults(func=cmd_insights)

    sp = sub.add_parser("inbox", help="Đọc danh sách hội thoại Messenger gần đây")
    sp.add_argument("--limit", type=int, default=10)
    sp.set_defaults(func=cmd_inbox)

    sp = sub.add_parser("send-message", help="Gửi tin nhắn Messenger trả lời khách (trong cửa sổ 24h)")
    sp.add_argument("--psid", required=True)
    sp.add_argument("--message", "-m", required=True)
    sp.set_defaults(func=cmd_send_message)

    return p


def main() -> int:
    args = build_parser().parse_args()
    client = get_client()
    args.func(client, args)
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except RuntimeError as e:
        print(f"ERROR: {e}", file=sys.stderr)
        raise SystemExit(1)
