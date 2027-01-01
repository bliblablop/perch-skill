"""Serves the test pages and writes down what they report. After GET /switch-off the pages in /offline/ get no answer any more.
offline/sw.js and iphone-check.js are taken out of the skill's own text, so the test always runs what people get."""
import http.server, json, os, pathlib, re, sys

here = pathlib.Path(__file__).parent
skill = (here.parent / "skills/iphone-web-app/references/offline-and-icon.md").read_text("utf-8")
worker = next(code for code in re.findall(r"```js\n(.*?)```", skill, re.S) if code.startswith("const CACHE"))
results = pathlib.Path(sys.argv[1]).resolve()
off = False
os.chdir(here / "pages")


class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        global off
        if self.path == "/switch-off":
            off = True
        if off and self.path.startswith("/offline"):
            self.close_connection = True
            return
        if self.path == "/offline/sw.js":
            return self.answer(worker.encode(), "text/javascript")
        if self.path == "/iphone-check.js":
            return self.answer((here.parent / "skills/iphone-web-app/scripts/iphone-check.js").read_bytes(), "text/javascript")
        if self.path in ("/switch-off", "/offline-page-server-check"):
            return self.answer(b"ok", "text/plain")
        super().do_GET()

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        with results.open("a", encoding="utf-8") as file:
            file.write(json.dumps(body) + "\n")
        self.answer(b"ok", "text/plain")

    def answer(self, data, kind):
        self.send_response(200)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


http.server.ThreadingHTTPServer(("127.0.0.1", 8123), Handler).serve_forever()
