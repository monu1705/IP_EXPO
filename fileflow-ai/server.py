#!/usr/bin/env python3
"""
FileFlow AI — Local Development Server
Run: python server.py
Then open: http://localhost:8080
"""

import http.server
import socketserver
import webbrowser
import os
import sys
from pathlib import Path

PORT = 8080
DIRECTORY = Path(__file__).parent

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIRECTORY), **kwargs)

    def log_message(self, format, *args):
        # Colorized output
        code = args[1] if len(args) > 1 else '...'
        print(f"  [{code}] {args[0]}")

    def end_headers(self):
        # Enable CORS for local dev
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        super().end_headers()

def main():
    os.chdir(DIRECTORY)
    url = f"http://localhost:{PORT}"

    print("\n" + "="*50)
    print("  🗂  FileFlow AI — Local Server")
    print("="*50)
    print(f"  URL:     {url}")
    print(f"  Root:    {DIRECTORY}")
    print(f"  Press Ctrl+C to stop")
    print("="*50 + "\n")

    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        # Open browser automatically
        print(f"  Opening {url} in your browser…\n")
        try:
            webbrowser.open(url)
        except Exception:
            pass

        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n\n  Server stopped. Goodbye! 👋\n")
            sys.exit(0)

if __name__ == "__main__":
    main()
