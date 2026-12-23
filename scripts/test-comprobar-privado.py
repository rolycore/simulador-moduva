#!/usr/bin/env python3
"""Prueba scripts/comprobar-paquete-privado.sh contra un servidor local que responde los códigos pedidos.

Uso: python3 scripts/test-comprobar-privado.py
(En Windows, BASH_EXE="C:/Program Files/Git/bin/bash.exe": "bash" suele ser el de WSL.)
"""
import os
import subprocess
import sys
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
codigos = {"token": 200, "manifiesto": 200}


class Manejador(BaseHTTPRequestHandler):
    def do_GET(self):
        es_token = self.path.startswith("/token")
        codigo = codigos["token" if es_token else "manifiesto"]
        cuerpo = b'{"token":"anonimo"}' if es_token else b"{}"
        self.send_response(codigo)
        self.send_header("Content-Length", str(len(cuerpo)))
        self.end_headers()
        self.wfile.write(cuerpo)

    def log_message(self, *args):
        pass


servidor = HTTPServer(("127.0.0.1", 0), Manejador)
puerto = servidor.server_address[1]
threading.Thread(target=servidor.serve_forever, daemon=True).start()


def ejecutar(url):
    env = dict(os.environ, GHCR_URL=url)
    return subprocess.run(
        [os.environ.get("BASH_EXE", "bash"), "scripts/comprobar-paquete-privado.sh", "rolycore/simulador-moduva", "prueba"],
        cwd=RAIZ, env=env, capture_output=True, timeout=60,
    ).returncode


fallos = 0


def caso(esperado, token, manifiesto):
    global fallos
    codigos["token"], codigos["manifiesto"] = token, manifiesto
    obtenido = "pasa" if ejecutar(f"http://127.0.0.1:{puerto}") == 0 else "falla"
    if obtenido != esperado:
        print(f"FALLA: token={token} manifiesto={manifiesto} esperaba '{esperado}' y salió '{obtenido}'")
        fallos += 1


# Token: 401 o 403 = privado (pasa); 200 = sigue con el manifiesto; cualquier otro = falla.
caso("pasa", 401, 200)
caso("pasa", 403, 200)
for otro in (404, 429, 500, 302, 204):
    caso("falla", otro, 401)
# Manifiesto (con token 200): 401, 403 o 404 = privado (pasa); 200 = público (falla); cualquier otro = falla.
for privado in (401, 403, 404):
    caso("pasa", 200, privado)
caso("falla", 200, 200)
for otro in (500, 429, 302, 204, 400):
    caso("falla", 200, otro)

# Sin servidor: no se pudo comprobar, es una falla.
if ejecutar("http://127.0.0.1:1") == 0:
    print("FALLA: sin servidor debería fallar")
    fallos += 1

servidor.shutdown()
if fallos:
    print(f"{fallos} casos con falla")
    sys.exit(1)
print("OK: todos los casos")
