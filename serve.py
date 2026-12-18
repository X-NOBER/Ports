#!/usr/bin/env python3
"""Serves all the Half-Life game folders here, on this machine, on its own.

Copy this single file next to the game folders (the folder that holds
half-life-day-one/, half-life-deathmatch/ and half-life-uplink/), then:

    python3 serve.py              open http://localhost:8080/ in Chrome
    python3 serve.py --port 9000   another port
    python3 serve.py --host 0.0.0.0   to reach it from a Chromebook on the same Wi-Fi

The root page links the games; each game opens straight into itself and needs
nothing else. It also works pasted alone into one game's folder: that folder is
then served as the single game. No other computer, no Node, no internet.
Standard library only.
"""
import argparse
import os
import posixpath
import shutil
import socket
import sys
import urllib.parse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))

# What the browser should call each kind of file. The built-in table does not
# know .wasm (it must be application/wasm for WebAssembly to load it), the
# game data, or the audio.
EXTRA_TYPES = {
    '.wasm': 'application/wasm',
    '.so': 'application/octet-stream',
    '.pk3': 'application/zip',
    '.zip': 'application/zip',
    '.bsp': 'application/octet-stream',
    '.wad': 'application/octet-stream',
    '.mdl': 'application/octet-stream',
    '.spr': 'application/octet-stream',
    '.dem': 'application/octet-stream',
    '.dll': 'application/octet-stream',
    '.cfg': 'text/plain; charset=utf-8',
    '.lst': 'text/plain; charset=utf-8',
    '.rc': 'text/plain; charset=utf-8',
    '.scr': 'text/plain; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
    '.md': 'text/plain; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.map': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.ico': 'image/x-icon',
    '.wav': 'audio/wav',
    '.mp3': 'audio/mpeg',
    '.ogg': 'audio/ogg',
    '.bz2': 'application/x-bzip2',
    '.gz': 'application/gzip',
    '.br': 'application/octet-stream',
    '.part1': 'application/octet-stream',
    '.part2': 'application/octet-stream',
    '.part3': 'application/octet-stream',
    '.part4': 'application/octet-stream',
}


def is_game_folder(path):
    """A game folder holds its own page and its game files next to each other."""
    return os.path.isfile(os.path.join(path, 'index.html')) and os.path.isdir(
        os.path.join(path, 'games')
    )


def find_games():
    """Every game folder beside this file, with the title its page gives."""
    games = []
    try:
        names = sorted(os.listdir(HERE))
    except OSError:
        return games
    for name in names:
        path = os.path.join(HERE, name)
        if name.startswith('.') or not os.path.isdir(path):
            continue
        if not is_game_folder(path):
            continue
        title = name.replace('-', ' ').title()
        try:
            with open(os.path.join(path, 'index.html'), encoding='utf-8') as page:
                start = page.read(4096)
            title_part = start.split('<title>', 1)[1].split('</title>', 1)[0]
            if title_part.strip():
                title = title_part.strip()
        except (OSError, IndexError):
            pass
        games.append((name, title))
    return games


def hub_page(games):
    """The root page: one link per game folder, nothing else."""
    links = '\n'.join(
        '      <a href="./%s/">%s</a>'
        % (urllib.parse.quote(name), title.replace('&', '&amp;').replace('<', '&lt;'))
        for name, title in games
    )
    return (
        '<!doctype html>\n<html lang="en">\n  <head>\n'
        '    <meta charset="UTF-8" />\n'
        '    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n'
        '    <title>Half-Life</title>\n'
        '    <style>\n'
        '      body { background: #000; color: #c8c8c8; font-family: Tahoma, Verdana, sans-serif; display: grid; place-items: center; min-height: 100vh; margin: 0; }\n'
        '      nav { display: flex; flex-direction: column; gap: 1rem; text-align: center; }\n'
        '      a { color: #f0b43f; font-size: 1.4rem; text-decoration: none; padding: 0.75rem 2rem; border: 1px solid #323232; background: #212121; }\n'
        '      a:hover { color: #e3e41f; background: #181818; }\n'
        '    </style>\n  </head>\n  <body>\n    <nav>\n'
        + links
        + '\n    </nav>\n  </body>\n</html>\n'
    ).encode('utf-8')


class GameHandler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, **EXTRA_TYPES}
    protocol_version = 'HTTP/1.1'
    hub = None

    def __init__(self, *args, **kwargs):
        # Relative paths are resolved against this folder, wherever it is run from.
        super().__init__(*args, directory=HERE, **kwargs)

    def _is_hub(self, path):
        """The root page stands in for a root index.html when there is none."""
        if self.hub is None:
            return False
        wanted = posixpath.normpath(urllib.parse.unquote(path))
        if wanted in ('.', '/', 'index.html'):
            return not os.path.isfile(os.path.join(HERE, 'index.html'))
        return False

    def _split_parts(self, path):
        """A file split into .part1, .part2, ... beside it, in order."""
        target = self.translate_path(path)
        if os.path.isfile(target):
            return None
        parts = []
        while os.path.isfile('%s.part%d' % (target, len(parts) + 1)):
            parts.append('%s.part%d' % (target, len(parts) + 1))
        return parts or None

    def _send_split_head(self, path, parts):
        ext = posixpath.splitext(path)[1].lower()
        size = sum(os.path.getsize(part) for part in parts)
        self.send_response(200)
        self.send_header(
            'Content-Type', EXTRA_TYPES.get(ext, 'application/octet-stream')
        )
        self.send_header('Content-Length', str(size))
        self.end_headers()

    def do_GET(self):
        path = urllib.parse.urlsplit(self.path).path
        if self._is_hub(path):
            body = self.hub
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        # A file over 20 MB is split into parts in the repository; put it
        # back together as the game asks for it.
        parts = self._split_parts(path)
        if parts:
            self._send_split_head(path, parts)
            for part in parts:
                with open(part, 'rb') as source:
                    shutil.copyfileobj(source, self.wfile)
            return
        super().do_GET()

    def do_HEAD(self):
        path = urllib.parse.urlsplit(self.path).path
        if self._is_hub(path):
            body = self.hub
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            return
        parts = self._split_parts(path)
        if parts:
            self._send_split_head(path, parts)
            return
        super().do_HEAD()

    def translate_path(self, path):
        # SimpleHTTPRequestHandler already handles quoting and traversal;
        # only make an unknown extensionless path load the root page.
        translated = super().translate_path(path)
        if not os.path.exists(translated):
            wanted = urllib.parse.urlsplit(path).path
            if posixpath.splitext(posixpath.normpath(wanted))[1] == '':
                index = os.path.join(HERE, 'index.html')
                if os.path.isfile(index):
                    return index
        return translated

    def end_headers(self):
        # Xash3D's WebAssembly wants shared memory, which needs these two.
        self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
        self.send_header('Cross-Origin-Embedder-Policy', 'require-corp')
        self.send_header('Cross-Origin-Resource-Policy', 'same-origin')
        self.send_header('X-Content-Type-Options', 'nosniff')

        path = urllib.parse.urlsplit(self.path).path
        parts = posixpath.normpath(urllib.parse.unquote(path)).split('/')
        if 'assets' in parts:
            # The build names its assets by their content.
            self.send_header('Cache-Control', 'public, max-age=31536000, immutable')
        else:
            # The pages and the game files keep their names between builds.
            self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def log_message(self, format, *args):
        # Only say what went wrong; a listing per file is noise on a Chromebook.
        if args and str(args[1]).startswith(('4', '5')):
            sys.stderr.write('%s - %s\n' % (self.address_string(), format % args))


def lan_addresses():
    """This machine's addresses on the local network (e.g. for a Chromebook)."""
    addresses = []
    probe = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        # No packet is sent; this only asks which interface would be used.
        probe.connect(('10.255.255.255', 1))
        addresses.append(probe.getsockname()[0])
    except OSError:
        pass
    finally:
        probe.close()
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            address = info[4][0]
            if not address.startswith('127.') and address not in addresses:
                addresses.append(address)
    except OSError:
        pass
    return addresses


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=int(os.environ.get('PORT') or 8080))
    parser.add_argument('--host', default='127.0.0.1')
    args = parser.parse_args()

    games = find_games()
    if not os.path.isfile(os.path.join(HERE, 'index.html')) and not games:
        sys.exit('No index.html or Half-Life game folders next to serve.py')

    if len(games) > 1:
        GameHandler.hub = hub_page(games)

    try:
        server = ThreadingHTTPServer((args.host, args.port), GameHandler)
    except OSError as error:
        sys.exit(f'Could not open port {args.port}: {error}')

    print(f'On this machine: http://localhost:{args.port}/')
    if args.host in ('127.0.0.1', 'localhost'):
        for address in lan_addresses():
            print(f'On the same Wi-Fi (run with --host 0.0.0.0): http://{address}:{args.port}/')
    for name, title in games:
        print(f'  {title}: http://localhost:{args.port}/{name}/')
    print('Press Ctrl+C to stop.')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print()
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
