#!/usr/bin/env python3
"""Serves this game folder on this machine, on its own network.

This file sits next to index.html, so the game runs from this folder alone
with no other computer and no internet:

    python3 serve.py              open http://localhost:8080/ in Chrome
    python3 serve.py --port 9000   another port

It is what the Chromebook's Linux terminal can run too, without Node.
Serves only the folder this file is in. Standard library only.
"""
import argparse
import functools
import os
import posixpath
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


class GameHandler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, **EXTRA_TYPES}
    protocol_version = 'HTTP/1.1'

    def __init__(self, *args, **kwargs):
        # Relative paths are resolved against this folder, wherever it is run from.
        super().__init__(*args, directory=HERE, **kwargs)

    def translate_path(self, path):
        # SimpleHTTPRequestHandler already handles quoting and traversal;
        # only make an unknown extensionless path load the page.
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
        name = posixpath.basename(path)
        if name == 'index.html' or not path.startswith('/assets/'):
            # The page and the game files keep their names between builds.
            self.send_header('Cache-Control', 'no-cache')
        else:
            # The build names its assets by their content.
            self.send_header('Cache-Control', 'public, max-age=31536000, immutable')
        super().end_headers()

    def log_message(self, format, *args):
        # Only say what went wrong; a listing per file is noise on a Chromebook.
        if args and str(args[1]).startswith(('4', '5')):
            sys.stderr.write('%s - %s\n' % (self.address_string(), format % args))


def lan_address():
    """This machine's address on the local network (e.g. a Mac for a Chromebook)."""
    try:
        probe = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        try:
            # No packet is sent; this only asks which interface would be used.
            probe.connect(('10.255.255.255', 1))
            return probe.getsockname()[0]
        finally:
            probe.close()
    except OSError:
        return None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=int(os.environ.get('PORT') or 8080))
    parser.add_argument('--host', default='127.0.0.1')
    args = parser.parse_args()

    if not os.path.isfile(os.path.join(HERE, 'index.html')):
        sys.exit('serve.py must sit in a game folder next to its index.html')

    try:
        server = ThreadingHTTPServer((args.host, args.port), GameHandler)
    except OSError as error:
        sys.exit(f'Could not open port {args.port}: {error}')

    print(f'This game: http://localhost:{args.port}/')
    if args.host in ('127.0.0.1', 'localhost'):
        address = lan_address()
        if address:
            print(f'On the same Wi-Fi (run with --host 0.0.0.0): http://{address}:{args.port}/')
    print('Press Ctrl+C to stop.')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print()
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
