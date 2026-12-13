#!/usr/bin/env python3
"""Fabrique les paquets CrazyGames du Tycoon (dossier autonome, chemins relatifs, SDK v3).

  python3 tycoon/build-crazygames.py            → dist/crazygames-basic.zip (sans pub, pour le Basic Launch)
                                                   dist/crazygames-full.zip  (pubs SDK, pour le Full Launch)
"""
import os, re, shutil, zipfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, 'dist')
SDK = '<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>'

def build(variant, ads):
    out = os.path.join(DIST, f'crazygames-{variant}')
    shutil.rmtree(out, ignore_errors=True); os.makedirs(os.path.join(out, 'js')); os.makedirs(os.path.join(out, 'fonts'))
    rd = lambda p: open(os.path.join(ROOT, p), encoding='utf-8').read()
    wr = lambda p, s: open(os.path.join(out, p), 'w', encoding='utf-8').write(s)
    html = rd('tycoon/index.html')
    html = re.sub(r'\s*<script>\s*// Les chemins relatifs.*?</script>', '', html, flags=re.S)
    html = re.sub(r'\s*<meta property="og:[^>]*>', '', html)
    html = html.replace("window.GAME_CONFIG = { ads: 'demo' };", f"window.GAME_CONFIG = {{ ads: '{ads}' }};")
    html = html.replace('<script>window.GAME_CONFIG', SDK + '\n  <script>window.GAME_CONFIG')
    html = html.replace('../favicon.svg', 'favicon.svg').replace('../fonts/', 'fonts/')
    html = html.replace('<title>Chatastrophe Studio Tycoon — Dirige une agence de chats influenceurs</title>', '<title>Catastrophe Studio Tycoon</title>')
    wr('index.html', html)
    wr('style.css', rd('tycoon/style.css').replace('../fonts/', 'fonts/'))
    wr('game.js', rd('tycoon/game.js').replace("'../js/", "'./js/"))
    for f in ['platform.js', 'video.js', 'scripts.js']:
        wr(f, rd(f'tycoon/{f}').replace("'../js/", "'./js/"))
    for f in ['cat.js', 'scenes.js', 'audio.js', 'data.js', 'render.js', 'story.js']:
        wr(f'js/{f}', rd(f'js/{f}'))
    for f in os.listdir(os.path.join(ROOT, 'fonts')):
        shutil.copy(os.path.join(ROOT, 'fonts', f), os.path.join(out, 'fonts', f))
    shutil.copy(os.path.join(ROOT, 'favicon.svg'), os.path.join(out, 'favicon.svg'))
    # Vérifie qu'aucun chemin absolu ou parent ne subsiste
    for dp, _, fs in os.walk(out):
        for f in fs:
            if f.endswith(('.html', '.js', '.css')):
                t = open(os.path.join(dp, f), encoding='utf-8').read()
                assert "'../" not in t and '"../' not in t and "url('../" not in t, f'chemin parent dans {f}'
    z = out + '.zip'
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as zf:
        for dp, _, fs in os.walk(out):
            for f in fs:
                p = os.path.join(dp, f); zf.write(p, os.path.relpath(p, out))
    print(z, round(os.path.getsize(z) / 1024), 'Ko')

build('basic', 'none')
build('full', 'sdk')
