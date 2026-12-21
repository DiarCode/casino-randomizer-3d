#!/usr/bin/env python3
"""
Serve the built question machine over HTTP.

Only index.html (and /healthz) are exposed — the source tree, workbook and
Assignment.docx are never served. The file is self-contained, so no assets
need to be requested.

Usage:
    python3 scripts/serve.py [port] [--host 0.0.0.0]
"""
from __future__ import annotations

import argparse
import socket
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INDEX = ROOT / "index.html"


def lan_ip() -> str | None:
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        sock.connect(("8.8.8.8", 80))
        return sock.getsockname()[0]
    except OSError:
        return None
    finally:
        sock.close()


class Handler(BaseHTTPRequestHandler):
    server_version = "RequirementsDraw/1.0"

    def send_body(self, body: bytes, status: int = 200, content_type: str = "text/html; charset=utf-8") -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store, max-age=0")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def do_GET(self) -> None:
        if self.path in ("/", "/index.html"):
            try:
                body = INDEX.read_bytes()
            except OSError:
                self.send_body(b"index.html is missing. Run: npm run build\n", 500, "text/plain; charset=utf-8")
                return
            self.send_body(body)
        elif self.path == "/healthz":
            self.send_body(b"ok\n", 200, "text/plain; charset=utf-8")
        else:
            self.send_body(b"Not found\n", 404, "text/plain; charset=utf-8")

    def do_HEAD(self) -> None:
        self.do_GET()

    def log_message(self, fmt: str, *args) -> None:
        # Keep the server quiet in classroom/demo use.
        pass


def main() -> None:
    parser = argparse.ArgumentParser(description="Serve The Requirements Draw over HTTP.")
    parser.add_argument("port", nargs="?", type=int, default=8080)
    parser.add_argument("--host", default="0.0.0.0", help="Bind address (default: 0.0.0.0)")
    args = parser.parse_args()

    if not INDEX.exists():
        raise SystemExit("index.html is missing. Run: npm run build")

    try:
        server = ThreadingHTTPServer((args.host, args.port), Handler)
    except OSError as error:
        raise SystemExit(f"Could not listen on {args.host}:{args.port} — {error}") from error

    local = f"http://localhost:{args.port}/"
    address = lan_ip()
    print("The Requirements Draw — serving index.html only")
    print("  Local: " + local)
    if address:
        print("  LAN:   http://" + address + ":" + str(args.port) + "/")
    print("  Stop:  Ctrl+C")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
