"""Escenas de cada producto. `python3 escenas.py [id ...]` genera los WebP."""
from __future__ import annotations

import math
import os
import sys
from multiprocessing import Pool

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from motor import Scene  # noqa: E402
from objetos import (basket, bowl, bun, cocada, cone, cup, curtido, fry, kraft_box,  # noqa: E402
                     patacon, ramekin, rice_menestra, scoop, shrimp, sprinkle)

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'apps', 'web', 'public', 'fotos')
KRAFT_IN, KRAFT_OUT = '#C9A16E', '#A87A47'

SAUCES = {
    'tartara': dict(sauce='#F1EBD3', flecks='#3E7A2A'),
    'aji': dict(sauce='#D9381E', flecks='#6E1208'),
    'maracuya': dict(sauce='#F2B12E', seeds=True),
    'ajo': dict(sauce='#EFE6C8', flecks='#4E8A2E'),
}


def ring(sc, cx, cy, R, n, size, phase=0.0, base=None, spread=0.0):
    for i in range(n):
        a = phase + i * 2 * math.pi / n
        x, y = cx + R * math.cos(a), cy + R * math.sin(a)
        shrimp(sc, x, y, a + math.pi * 0.5 + (0.25 if i % 2 else -0.15) + spread, size=size,
               flip=(i % 2 == 0), base=base)


def fries_pile(sc, cx, cy, R, n, length=110, w=15, kind='papa', base0=0.0):
    rng = sc.rng
    for i in range(n):
        a = rng.uniform(0, 2 * math.pi)
        rr = R * math.sqrt(rng.uniform(0, 1)) * 0.85
        x, y = cx + rr * math.cos(a), cy + rr * math.sin(a)
        fry(sc, x, y, rng.uniform(0, math.pi), length=length * rng.uniform(0.75, 1.1), w=w,
            kind=kind, base=base0 + i * 0.9)


def popcorn(sc, cx, cy, R, n, size=34, base0=0.0):
    rng = sc.rng
    for i in range(n):
        a = rng.uniform(0, 2 * math.pi)
        rr = R * math.sqrt(rng.uniform(0, 1))
        shrimp(sc, cx + rr * math.cos(a), cy + rr * math.sin(a), rng.uniform(0, 6.28), size=size,
               flip=bool(i % 2), base=base0 + i * 1.2, curl=1.1)


# ---------------- escenas ----------------

def cono_playero(sc):
    cup(sc, 770, 760, 150, liquid='#F0A030')
    cone(sc, 150, 860, 560, 410, 210)
    fries_pile(sc, 640, 330, 130, 12, length=130, w=19, base0=150)
    popcorn(sc, 585, 360, 170, 22, size=44, base0=170)
    ramekin(sc, 230, 260, 80, **SAUCES['aji'])


def canasta_personal(sc):
    basket(sc, 440, 440, 320)
    fries_pile(sc, 550, 320, 120, 22, length=130, w=20, base0=20)
    for i, (x, y, a) in enumerate([(330, 380, 0.4), (330, 560, -0.5), (500, 580, 1.4), (420, 470, 2.6), (580, 470, 3.6)]):
        shrimp(sc, x, y, a, size=74, flip=i % 2 == 0, base=40 + i * 6)
    ramekin(sc, 830, 820, 95, **SAUCES['tartara'])


def canasta_duo(sc):
    basket(sc, 450, 440, 345)
    fries_pile(sc, 570, 290, 125, 20, length=130, w=23, kind='verde', base0=20)
    ring(sc, 440, 470, 200, 7, 70, phase=0.9)
    ring(sc, 430, 470, 70, 3, 70, phase=0.3, base=70)
    ramekin(sc, 860, 700, 85, **SAUCES['aji'])
    ramekin(sc, 760, 880, 85, **SAUCES['tartara'])


def canasta_familiar(sc):
    basket(sc, 430, 430, 380)
    for i, (x, y) in enumerate([(560, 230), (650, 330), (640, 450)]):
        patacon(sc, x, y, 85, base=20 + i * 6)
    ring(sc, 400, 470, 245, 9, 66, phase=1.3)
    ring(sc, 400, 470, 120, 5, 66, phase=0.4, base=60)
    shrimp(sc, 400, 470, 0.8, size=66, base=110)
    ramekin(sc, 880, 640, 72, **SAUCES['aji'])
    ramekin(sc, 860, 820, 72, **SAUCES['maracuya'])
    ramekin(sc, 690, 890, 72, **SAUCES['tartara'])


def canasta_oficina(sc):
    kraft_box(sc, 70, 110, 930, 890, wall=20, height=70,
              dividers=[(590, 120, 602, 880), (600, 500, 920, 512)])
    rng = sc.rng
    k = 0
    for row in range(5):
        for col in range(3):
            x = 170 + col * 150 + (row % 2) * 40
            y = 200 + row * 150
            shrimp(sc, x, y, rng.uniform(0, 6.28), size=58, flip=bool(k % 2), base=20 + rng.uniform(0, 30))
            k += 1
    fries_pile(sc, 760, 300, 140, 34, length=140, w=20, base0=15)
    for i, (x, y) in enumerate([(700, 610), (820, 640), (700, 760), (830, 790)]):
        patacon(sc, x, y, 70, base=12 + i * 5)
    for i, (x, y) in enumerate([(150, 950), (330, 950), (510, 950), (690, 950)]):
        pass


def combo_almuerzo(sc):
    basket(sc, 330, 340, 250)
    ring(sc, 330, 350, 130, 6, 58, phase=0.5)
    shrimp(sc, 330, 350, 1.2, size=58, base=60)
    fb = bowl(sc, 720, 300, 175, inner='#F7F0E6', outer='#1A0F0E')
    rice_menestra(sc, 720, 300, 150, fb + 6)
    cb = bowl(sc, 330, 760, 150, inner='#F7F0E6', outer='#1A0F0E')
    curtido(sc, 330, 760, 130, cb + 4)
    cup(sc, 740, 740, 140, liquid='#D4E57A', garnish='lime')


def combo_sanduche(sc):
    bun(sc, 400, 420, 240, ang=0.3)
    for i, (x, y, a) in enumerate([(170, 420, 3.0), (620, 330, -0.4), (520, 640, 1.2)]):
        shrimp(sc, x, y, a, size=55, base=60)
    bun(sc, 400, 420, 240, ang=0.3)
    fries_pile(sc, 790, 270, 130, 26, length=140, w=21, base0=10)
    cup(sc, 760, 760, 140, liquid='#3A1A0E')
    ramekin(sc, 280, 820, 85, **SAUCES['tartara'])


def combo_ejecutivo(sc):
    kraft_box(sc, 60, 60, 940, 940, wall=18, height=65,
              dividers=[(494, 70, 506, 930), (70, 494, 930, 506)])
    for qx, qy in [(280, 280), (720, 280), (280, 720), (720, 720)]:
        sc_rice = rice_menestra(sc, qx + 70, qy + 60, 110, 10)
        for i, (dx, dy, a) in enumerate([(-110, -90, 0.3), (-20, -120, 2.0), (-120, 20, -1.2), (-40, -20, 3.4)]):
            shrimp(sc, qx + dx, qy + dy, a, size=50, flip=i % 2 == 0, base=30 + i * 4)


def papas(sc):
    fb = bowl(sc, 480, 480, 330, inner=KRAFT_IN, outer=KRAFT_OUT, depth=0.2)
    fries_pile(sc, 480, 480, 285, 95, length=175, w=27, base0=fb + 4)


def papas_patacon(sc):
    fb = bowl(sc, 480, 480, 330, inner=KRAFT_IN, outer=KRAFT_OUT, depth=0.2)
    fries_pile(sc, 480, 480, 285, 85, length=165, w=31, kind='verde', base0=fb + 4)


def patacon_scene(sc):
    for i, (x, y) in enumerate([(330, 330), (620, 320), (330, 620), (620, 610)]):
        patacon(sc, x, y, 190, base=4 + i * 8)
    ramekin(sc, 790, 820, 90, **SAUCES['aji'])


def curtido_scene(sc):
    b = bowl(sc, 480, 480, 340, inner='#F7F0E6', outer='#F7F0E6', depth=0.2)
    curtido(sc, 480, 480, 300, b + 4)


def arroz(sc):
    b = bowl(sc, 480, 480, 340, inner='#F7F0E6', outer='#1A0F0E', depth=0.2)
    rice_menestra(sc, 480, 480, 300, b + 6)


def make_sauce(key):
    def f(sc):
        ramekin(sc, 480, 480, 330, **SAUCES[key])
    return f


def make_drink(liquid, garnish=None, straw='#B5221A'):
    def f(sc):
        cup(sc, 480, 480, 330, liquid=liquid, garnish=garnish, straw=straw)
    return f


def cocada_scene(sc):
    for (x, y, r) in [(330, 360, 170), (640, 380, 160), (480, 650, 175)]:
        cocada(sc, x, y, r)


def helado(sc):
    b = bowl(sc, 480, 480, 330, inner='#F7F0E6', outer=KRAFT_OUT, depth=0.15)
    scoop(sc, 470, 470, 240, b)


def make_style(glaze=None, crunch=1.0, toppings=()):
    def f(sc):
        pos = [(320, 340, 0.5), (640, 320, 2.6), (480, 510, -0.8), (310, 660, 1.6), (660, 650, 3.4)]
        for i, (x, y, a) in enumerate(pos):
            shrimp(sc, x, y, a, size=104, flip=i % 2 == 0, base=10 + i * 8, glaze=glaze, crunch=crunch)
        for color, thr, sig in toppings:
            sprinkle(sc, 480, 490, 360, color, threshold=thr, sigma=sig)
    return f


SCENES = {
    'estilo-banado-aji': make_style(glaze=(np.array([0.80, 0.14, 0.06]), 0.8, 0.85), toppings=(('#5E0F07', 2.6, 0.8),)),
    'estilo-ajillo': make_style(glaze=(np.array([0.95, 0.74, 0.40]), 0.5, 0.35), toppings=(('#2F6E1E', 1.6, 1.1), ('#F6EBCB', 2.3, 1.3))),
    'estilo-maracuya-glaseado': make_style(glaze=(np.array([0.95, 0.60, 0.08]), 0.9, 0.85), toppings=(('#24160F', 2.7, 1.0),)),
    'estilo-doble-crocante': make_style(crunch=1.45),
    'cono-playero': cono_playero,
    'canasta-personal': canasta_personal,
    'canasta-duo': canasta_duo,
    'canasta-familiar': canasta_familiar,
    'canasta-oficina': canasta_oficina,
    'combo-almuerzo': combo_almuerzo,
    'combo-sanduche': combo_sanduche,
    'combo-ejecutivo': combo_ejecutivo,
    'papas': papas,
    'patacon': patacon_scene,
    'papas-patacon': papas_patacon,
    'curtido': curtido_scene,
    'arroz': arroz,
    'salsa-tartara': make_sauce('tartara'),
    'salsa-aji': make_sauce('aji'),
    'salsa-maracuya': make_sauce('maracuya'),
    'salsa-ajo': make_sauce('ajo'),
    'limonada': make_drink('#D4E57A', garnish='lime'),
    'naranjilla': make_drink('#F0A030'),
    'cola': make_drink('#3A1A0E'),
    'agua': make_drink('#D6ECF3', straw=None),
    'cocada': cocada_scene,
    'helado-coco': helado,
}


def build(name):
    seed = abs(hash(name)) % 10_000
    sc = Scene(1000, seed=sum(map(ord, name)))
    SCENES[name](sc)
    im = sc.render(out_size=760)
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, f'{name}.webp')
    im.save(path, 'WEBP', quality=82, method=6)
    return name, os.path.getsize(path)


if __name__ == '__main__':
    names = sys.argv[1:] or list(SCENES)
    with Pool(4) as p:
        for n, size in p.imap_unordered(build, names):
            print(f'{n}: {size // 1024} KB')
