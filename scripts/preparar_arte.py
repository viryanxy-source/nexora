#!/usr/bin/env python3
"""Prepara a arte do Nexora: redimensiona, converte e sobe para o storage.

Uso:
    python3 scripts/preparar_arte.py <arquivo-ou-pasta> [--bucket arte] [--prefixo]

Para cada imagem gera 3 larguras (1600/1200/900) em AVIF e WebP, sobe para o
bucket publico do Supabase Storage e imprime um manifesto JSON com as URLs.

Env:
    SUPABASE_URL    (padrao: o do js/config.js)
    SUPABASE_KEY    (padrao: a sb_secret_ do cofre de segredos)

Os originais nunca sobem: so as versoes otimizadas.
"""
import argparse
import json
import os
import pathlib
import re
import sys
import urllib.request
import urllib.error

from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parent.parent
KEY = os.environ.get("SUPABASE_KEY", "").strip()


def url_padrao():
    cfg = (RAIZ / 'js' / 'config.js').read_text(encoding='utf-8')
    m = re.search(r'url:\s*"([^"]+)"', cfg)
    return m.group(1) if m else ""


BASE = os.environ.get("SUPABASE_URL", "").strip() or url_padrao()
TMP = RAIZ / '.tmp-arte'
TMP.mkdir(exist_ok=True)
LARGURAS = (1600, 1200, 900)


def slug(nome):
    s = pathlib.Path(nome).stem.lower()
    s = re.sub(r'[^a-z0-9]+', '-', s).strip('-')
    return s or 'arte'


def post_ou_put(url, headers, dados):
    req = urllib.request.Request(url, data=json.dumps(dados).encode(), method='POST')
    for k, v in headers.items():
        req.add_header(k, v)
    req.add_header('Content-Type', 'application/json')
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return r.status, r.read().decode('utf-8', 'replace')
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode('utf-8', 'replace')


def enviar_arquivo(url, caminho, tipo, headers):
    req = urllib.request.Request(url, data=pathlib.Path(caminho).read_bytes(), method='POST')
    for k, v in headers.items():
        req.add_header(k, v)
    req.add_header('Content-Type', tipo)
    req.add_header('x-upsert', 'true')
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return r.status, r.read().decode('utf-8', 'replace')
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode('utf-8', 'replace')


def garantir_bucket(bucket, headers):
    st, _ = post_ou_put(BASE + '/storage/v1/bucket', headers, {'id': bucket, 'name': bucket, 'public': True})
    if st in (200, 201):
        print('bucket', bucket, 'criado/publicado')
        return
    print('bucket ja existe (ok)')


def processar(arquivo, bucket, prefixo, headers):
    im = Image.open(arquivo).convert('RGB')
    w, h = im.size
    nome = slug(arquivo.name)
    saida = []
    for largura in LARGURAS:
        if largura >= w and largura != LARGURAS[0]:
            continue
        alvo = round(h * largura / w)
        r = im.resize((largura, alvo), Image.LANCZOS)
        for ext, fmt, q in (('avif', 'AVIF', 55), ('webp', 'WEBP', 72)):
            tmp = TMP / ('_arte.' + ext)
            r.save(tmp, fmt, quality=q)
            caminho = (prefixo + nome + '-' + str(largura) + '.' + ext).lstrip('/')
            tipo = 'image/avif' if ext == 'avif' else 'image/webp'
            st, corpo = enviar_arquivo(BASE + '/storage/v1/object/' + bucket + '/' + caminho, tmp, tipo, headers)
            if st not in (200, 201):
                raise SystemExit('falha ao subir ' + caminho + ': ' + str(st) + ' ' + corpo[:160])
            publico = BASE + '/storage/v1/object/public/' + bucket + '/' + caminho
            saida.append({'largura': largura, 'formato': ext, 'url': publico,
                          'bytes': tmp.stat().st_size})
            print('   ', caminho, '->', round(tmp.stat().st_size / 1024), 'KB')
    return {'id': nome, 'origem': pathlib.Path(arquivo).name, 'largura_original': w,
            'altura_original': h, 'variantes': saida}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('entrada')
    ap.add_argument('--bucket', default='arte')
    ap.add_argument('--prefixo', default='')
    args = ap.parse_args()
    if not KEY:
        raise SystemExit('SUPABASE_KEY nao definido')
    if not BASE:
        raise SystemExit('SUPABASE_URL nao encontrado')
    headers = {'apikey': KEY, 'Authorization': 'Bearer ' + KEY}
    garantir_bucket(args.bucket, headers)
    alvo = pathlib.Path(args.entrada)
    arquivos = sorted([alvo]) if alvo.is_file() else sorted([
        p for p in alvo.rglob('*') if p.suffix.lower() in ('.png', '.jpg', '.jpeg', '.webp')])
    if not arquivos:
        raise SystemExit('nenhuma imagem encontrada em ' + args.entrada)
    manifesto = []
    for a in arquivos:
        print('->', a.name)
        manifesto.append(processar(a, args.bucket, args.prefixo, headers))
    print()
    print(json.dumps(manifesto, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
