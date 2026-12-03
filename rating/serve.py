"""Start the rating tool. Works from any folder:  python3 path/to/rating/serve.py

Serves the repo root on http://localhost:8000 (local machine only) and opens the page.
"""
import functools
import http.server
import socketserver
import sys
import webbrowser
from pathlib import Path

root = Path(__file__).resolve().parent.parent
port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(root))
url = f"http://localhost:{port}/rating/"

with socketserver.TCPServer(("127.0.0.1", port), handler) as httpd:
    print(f"Serving {root}\nOpen {url}  (Ctrl+C to stop)")
    webbrowser.open(url)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
