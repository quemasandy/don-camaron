"""Objetos de la cocina de Don Camarón para el motor de vista cenital."""
from __future__ import annotations

import math
import numpy as np
from scipy import ndimage

from motor import Scene, hexrgb, SS

GOLD = hexrgb('#D88A30')
GOLD_HI = hexrgb('#F6BE5C')
GOLD_LO = hexrgb('#8E4A17')
TOAST = hexrgb('#6A3010')


def _lerp(a, b, t):
    t = np.clip(t, 0, 1)[..., None]
    return a * (1 - t) + b * t


def _rot(xs, ys, cx, cy, ang):
    c, s = math.cos(ang), math.sin(ang)
    u = (xs - cx) * c + (ys - cy) * s
    v = -(xs - cx) * s + (ys - cy) * c
    return u, v


def breading(sc: Scene, shape, scale=1.0):
    """Altura y color de un empanizado crocante."""
    crumbs = sc.noise(shape, sigmas=(1.3 * scale, 3.2 * scale, 7 * scale), weights=(0.4, 0.4, 0.2))
    lumps = sc.noise(shape, sigmas=(11 * scale,), weights=(1,))
    h = crumbs * 1.6 + lumps * 1.4
    t = (crumbs * 0.45 + 0.5)
    col = _lerp(GOLD_LO, GOLD, t + 0.15)
    col = _lerp(col, GOLD_HI, np.clip(crumbs - 0.7, 0, 1) * 1.2)
    spots = sc.noise(shape, sigmas=(3 * scale,), weights=(1,))
    col = _lerp(col, TOAST, np.clip(spots - 1.3, 0, 1) * 0.9)
    spec = np.clip(0.12 + 0.35 * np.clip(crumbs - 0.9, 0, 1), 0, 0.6)
    return h, col, spec


def shrimp(sc: Scene, x, y, ang, size=60, curl=1.0, base=None, glaze=None, flip=False, crunch=1.0):
    """Camarón brosterizado visto desde arriba. size = largo aprox. del cuerpo / 4."""
    R = size * 0.62
    n = 48
    span = math.radians(175 * curl)
    rad = size * 0.72
    ts = np.linspace(0, 1, n)
    sgn = -1 if flip else 1
    th = -span / 2 + ts * span
    px = rad * np.sin(th)
    py = sgn * (rad * (1 - np.cos(th)) - rad * (1 - math.cos(span / 2)) * 0.5)
    c, s = math.cos(ang), math.sin(ang)
    sx = x + px * c - py * s
    sy = y + px * s + py * c
    rr = R * (1.0 - 0.55 * ts ** 1.6) * (1 + 0.06 * np.sin(ts * math.pi * 7))
    if base is None:
        base = sc.floor_at(x, y, size * 0.9)
    pad = R * 2.5 + size * 0.8
    g = sc.grid(sx.min() - pad, sy.min() - pad, sx.max() + pad, sy.max() + pad)
    if g is None:
        return
    win, xs, ys = g
    shape = xs.shape
    best = np.full(shape, 1e9, np.float32)
    idx = np.zeros(shape, np.int32)
    for i in range(n):
        d = (xs - sx[i]) ** 2 + (ys - sy[i]) ** 2
        m = d < best
        best[m] = d[m]
        idx[m] = i
    d = np.sqrt(best)
    r = rr[idx]
    edge = sc.noise(shape, sigmas=(1.2, 3), weights=(0.6, 0.4))
    rr_eff = r * (1 + 0.07 * edge)
    inside = d < rr_eff
    prof = np.sqrt(np.clip(1 - (d / np.maximum(rr_eff, 1e-3)) ** 2, 0, 1))
    hb, colb, specb = breading(sc, shape, scale=size / 60)
    h = base + r * 1.15 * prof ** 0.85 + hb * (1.6 * crunch * size / 60) * prof ** 0.3
    col = _lerp(colb, GOLD_LO * 0.7, np.clip(1 - prof, 0, 1) ** 1.5 * 0.85)
    spec = specb
    gloss = 18.0
    if glaze is not None:
        gcol, gspec = glaze[0], glaze[1]
        gn = sc.noise(shape, sigmas=(4 * size / 60, 10 * size / 60), weights=(0.6, 0.4))
        cover = np.clip(0.7 + gn * 0.25, 0, 1) * np.clip(prof * 1.6, 0, 1)
        amt = glaze[2] if len(glaze) > 2 else 0.8
        h = h - hb * (1.6 * crunch * size / 60) * prof ** 0.3 * cover * 0.55
        col = _lerp(col, gcol * (0.85 + 0.15 * prof)[..., None], cover * amt)
        spec = spec + gspec * cover
        gloss = 55.0
    # Cola (sin empanizar), al final de la espina
    ex, ey = sx[-1], sy[-1]
    tx, ty = sx[-1] - sx[-4], sy[-1] - sy[-4]
    tl = math.hypot(tx, ty)
    tx, ty = tx / tl, ty / tl
    u = (xs - ex) * tx + (ys - ey) * ty
    v = -(xs - ex) * ty + (ys - ey) * tx
    Lt = size * 0.75
    w = rr[-1] * 0.7 + (u / Lt) * size * 0.42
    lobe = 1 - 0.22 * np.cos(np.clip(v / np.maximum(w, 1e-3), -1, 1) * math.pi * 2.0)
    tail = (u > -rr[-1] * 0.6) & (u < Lt * lobe) & (np.abs(v) < w) & ~inside
    tt = np.clip(u / Lt, 0, 1)
    ridge = np.cos(np.clip(v / np.maximum(w, 1e-3), -1, 1) * math.pi * 1.5)
    th_h = base + rr[-1] * 0.7 * (1 - tt) ** 0.7 + 1.0 + ridge * 2.0
    tcol = _lerp(hexrgb('#F49A6A'), hexrgb('#C42A14'), tt ** 0.7)
    tcol = _lerp(tcol, hexrgb('#7E140A'), np.clip(np.abs(v) / np.maximum(w, 1e-3) - 0.75, 0, 1) * 2)
    stri = 0.5 + 0.5 * np.sin(np.arctan2(v, u + 4) * 22)
    tcol = _lerp(tcol, hexrgb('#8E1A0C'), stri * 0.25 * tt)
    H = np.where(inside, h, th_h).astype(np.float32)
    C = np.where(inside[..., None], col, tcol)
    SP = np.where(inside, spec, 0.55)
    GL = np.where(inside, gloss, 70.0)
    TR = np.where(inside, 0.0, 0.35)
    sc.put(win, H, inside | tail, C, SP, GL, TR)


def disc(sc, x, y, r):
    g = sc.grid(x - r - 2, y - r - 2, x + r + 2, y + r + 2)
    if g is None:
        return None
    win, xs, ys = g
    return win, xs, ys, np.hypot(xs - x, ys - y)


def basket(sc: Scene, x, y, R, liner='#F3EBDD', stripe='#B5221A', rim='#231614', liner_ang=0.4):
    """Canasta redonda de alambre oscuro con papel encerado."""
    g = disc(sc, x, y, R * 1.45)
    win, xs, ys, d = g
    shape = xs.shape
    wall = R * 0.07
    rim_h = R * 0.18
    floor = R * 0.05
    ang = np.arctan2(ys - y, xs - x)
    # aro y pared
    ring = (d < R) & (d > R - wall)
    weave = 0.5 + 0.5 * np.sin(ang * 140) * np.sin((d - R) * 1.5)
    rcol = _lerp(hexrgb(rim), hexrgb('#4A2E28'), weave * 0.6)
    prof = np.sqrt(np.clip(1 - ((d - (R - wall / 2)) / (wall / 2)) ** 2, 0, 1))
    hr = rim_h + prof * wall * 0.6
    sc.put(win, hr.astype(np.float32), ring, rcol, 0.5, 60.0)
    inner = d < R - wall
    # interior (pared interna inclinada, se ve poco)
    sc.put(win, np.full(shape, floor, np.float32), inner, hexrgb('#2C1C19'), 0.2, 30.0)
    # papel encerado arrugado: cubre el fondo y se dobla sobre el aro en algunas solapas
    wr = sc.noise(shape, sigmas=(14, 30, 60), weights=(0.25, 0.4, 0.35))
    flapn = sc.noise(shape, sigmas=(60,), weights=(1,))
    tri = np.abs(((ang + liner_ang) / (2 * math.pi) * 3) % 1 - 0.5) * 2  # 3 picos
    edge_r = R * (0.97 + 0.17 * np.clip(1 - tri * 2.2, 0, 1))
    paper = d < edge_r
    hp = np.where(d < R - wall, floor + 7 + np.clip(wr, -2, 3) * 1.6,
                  rim_h + wall * 0.8 + 2 - np.clip(d - R, 0, None) * 0.5 + wr * 1.5)
    hp = np.maximum(hp, 0.5)
    pcol = _lerp(hexrgb(liner), hexrgb('#DCCBAE'), np.clip(wr * 0.35 + 0.35, 0, 1))
    grease = sc.noise(shape, sigmas=(10, 25), weights=(0.6, 0.4))
    pcol = _lerp(pcol, hexrgb('#C9A878'), np.clip(grease - 1.2, 0, 1) * 0.6)
    over = paper & ((d < R - wall) | (d > R - wall * 0.3))
    sc.put(win, hp.astype(np.float32), over, pcol, 0.15, 25.0, 0.15)


def ramekin(sc: Scene, x, y, r, sauce='#F1EBD3', flecks=None, seeds=False):
    """Vasito de salsa de 2 oz visto desde arriba."""
    g = disc(sc, x, y, r * 1.15)
    win, xs, ys, d = g
    shape = xs.shape
    base = sc.floor_at(x, y, r) if sc.M[win].any() else 0
    ang = np.arctan2(ys - y, xs - x)
    pleat = 0.5 + 0.5 * np.cos(ang * 36)
    rim = (d < r) & (d > r * 0.84)
    rh = base + r * 0.62 + pleat * 1.2 + np.sqrt(np.clip(1 - ((d - r * 0.92) / (r * 0.08)) ** 2, 0, 1)) * 2
    rc = _lerp(hexrgb('#FBF7EF'), hexrgb('#E7DED0'), pleat)
    sc.put(win, rh.astype(np.float32), rim, rc, 0.25, 30.0)
    inner = d <= r * 0.84
    n = sc.noise(shape, sigmas=(3, 10), weights=(0.5, 0.5))
    sh = base + r * 0.5 + n * 0.8 - (d / r) * 2
    sc_ = _lerp(hexrgb(sauce), hexrgb(sauce) * 0.82, np.clip(n * 0.3 + 0.4, 0, 1))
    if flecks is not None:
        f = sc.noise(shape, sigmas=(0.7,), weights=(1,))
        sc_ = np.where((f > 2.1)[..., None], hexrgb(flecks), sc_)
    if seeds:
        f = sc.noise(shape, sigmas=(1.4,), weights=(1,))
        sd = f > 2.3
        sc_ = np.where(sd[..., None], hexrgb('#1E1410'), sc_)
        sh = sh + sd * 1.2
    sc.put(win, sh.astype(np.float32), inner, sc_, 0.75, 90.0, 0.25)


def fry(sc: Scene, x, y, ang, length=90, w=13, base=None, kind='papa'):
    """Bastón de papa (o de verde) frito."""
    pad = length / 2 + w
    g = sc.grid(x - pad, y - pad, x + pad, y + pad)
    if g is None:
        return
    win, xs, ys = g
    u, v = _rot(xs, ys, x, y, ang)
    half = length / 2
    inside = (np.abs(u) < half) & (np.abs(v) < w / 2)
    end = np.clip((np.abs(u) - (half - w * 0.6)) / (w * 0.6), 0, 1)
    vv = np.abs(v) / (w / 2)
    prof = np.power(np.clip(1 - vv ** 4, 0, 1), 0.25) * np.sqrt(np.clip(1 - end ** 2, 0, 1))
    if base is None:
        base = sc.floor_at(x, y, w)
    nz = sc.noise(xs.shape, sigmas=(1, 4), weights=(0.6, 0.4))
    h = base + prof * w * 0.85 + nz * 0.5
    if kind == 'papa':
        c0, c1 = hexrgb('#F2C766'), hexrgb('#B8721F')
    else:  # papa de patacón: verde frito
        c0, c1 = hexrgb('#E9C866'), hexrgb('#A9722A')
    edge = np.clip(vv ** 3 + end * 0.8 + nz * 0.15, 0, 1)
    col = _lerp(c0, c1, edge)
    salt = sc.noise(xs.shape, sigmas=(0.6,), weights=(1,)) > 2.6
    col = np.where(salt[..., None], hexrgb('#FFFDF6'), col)
    sc.put(win, h.astype(np.float32), inside & (prof > 0), col, 0.18 + salt * 0.4, 30.0)


def patacon(sc: Scene, x, y, r, base=None):
    """Patacón: verde aplastado y frito, borde irregular."""
    g = disc(sc, x, y, r * 1.25)
    win, xs, ys, d = g
    ang = np.arctan2(ys - y, xs - x)
    wob = sc.noise(xs.shape, sigmas=(14,), weights=(1,))
    rr = r * (1 + 0.08 * np.sin(ang * 3 + x) + 0.05 * wob)
    inside = d < rr
    if base is None:
        base = sc.floor_at(x, y, r * 0.7)
    t = np.clip(d / rr, 0, 1)
    cracks = sc.noise(xs.shape, sigmas=(1.5, 5), weights=(0.6, 0.4))
    radial = 0.5 + 0.5 * np.sin(ang * 13 + cracks * 1.5)
    h = base + r * 0.16 * np.sqrt(np.clip(1 - t ** 6, 0, 1)) + cracks * 1.2 + radial * 1.0
    col = _lerp(hexrgb('#EFCB6A'), hexrgb('#B87A2A'), np.clip(t ** 3 + cracks * 0.2, 0, 1))
    col = _lerp(col, hexrgb('#8A5220'), np.clip(cracks - 1.4, 0, 1))
    salt = sc.noise(xs.shape, sigmas=(0.6,), weights=(1,)) > 2.6
    col = np.where(salt[..., None], hexrgb('#FFFDF6'), col)
    sc.put(win, h.astype(np.float32), inside, col, 0.2 + salt * 0.4, 30.0)


def lime(sc: Scene, x, y, r, ang=0.0, base=None):
    """Gajo de limón visto desde arriba (sector circular)."""
    g = disc(sc, x, y, r * 1.1)
    win, xs, ys, d = g
    u, v = _rot(xs, ys, x - r * 0.5, y, ang)
    dd = np.hypot(u, v)
    a = np.arctan2(v, u)
    inside = (dd < r) & (np.abs(a) < 0.7)
    if base is None:
        base = sc.floor_at(x, y, r * 0.5)
    rind = dd > r * 0.86
    seg = 0.5 + 0.5 * np.cos(a * 18)
    col = np.where(rind[..., None], _lerp(hexrgb('#3F7A1E'), hexrgb('#2C5A12'), seg * 0.4),
                   _lerp(hexrgb('#D7E88A'), hexrgb('#A9C752'), seg * 0.6 + (dd / r) * 0.3))
    h = base + r * 0.35 * (dd / r) + seg * 0.8
    sc.put(win, h.astype(np.float32), inside, col, 0.6, 70.0, 0.4)


def cup(sc: Scene, x, y, r, liquid='#C9E265', ice=True, straw='#B5221A', garnish=None):
    """Vaso de 500 ml desde arriba: borde, líquido, hielo y sorbete."""
    g = disc(sc, x, y, r * 1.1)
    win, xs, ys, d = g
    shape = xs.shape
    rim = (d < r) & (d > r * 0.9)
    rh = r * 0.9 + np.sqrt(np.clip(1 - ((d - r * 0.95) / (r * 0.05)) ** 2, 0, 1)) * 3
    sc.put(win, rh.astype(np.float32), rim, hexrgb('#EEF1F2'), 0.9, 120.0, 0.6)
    inner = d <= r * 0.9
    n = sc.noise(shape, sigmas=(6, 20), weights=(0.5, 0.5))
    col = _lerp(hexrgb(liquid), hexrgb(liquid) * 0.75, np.clip(d / r + n * 0.15, 0, 1))
    sc.put(win, (r * 0.7 + n * 0.4).astype(np.float32), inner, col, 0.9, 140.0, 0.5)
    rng = sc.rng
    if ice:
        for i in range(4):
            a = rng.uniform(0, 2 * math.pi)
            rr = rng.uniform(r * 0.15, r * 0.55)
            cx, cy = x + rr * math.cos(a), y + rr * math.sin(a)
            s = r * rng.uniform(0.2, 0.28)
            gi = sc.grid(cx - s * 1.5, cy - s * 1.5, cx + s * 1.5, cy + s * 1.5)
            if gi is None:
                continue
            w2, xx, yy = gi
            uu, vv = _rot(xx, yy, cx, cy, rng.uniform(0, 1.6))
            sq = np.power(np.abs(uu / s) ** 4 + np.abs(vv / s) ** 4, 0.25)
            m = (sq < 1) & (np.hypot(xx - x, yy - y) < r * 0.88)
            hh = r * 0.72 + 4 + (1 - sq ** 6) * s * 0.4
            lq = hexrgb(liquid)
            ic = _lerp(np.clip(lq * 1.12 + 0.06, 0, 1), lq * 0.8, np.clip(sq, 0, 1))
            ic = _lerp(ic, hexrgb('#FFFFFF'), np.clip(sq - 0.82, 0, 1) * 3)
            sc.put(w2, hh.astype(np.float32), m, ic, 1.0, 200.0, 0.8)
    if garnish == 'lime':
        lime_slice(sc, x - r * 0.3, y + r * 0.25, r * 0.38, base=r * 0.75 + 5)
    if straw:
        a = -0.75
        x0, y0 = x + r * 0.15, y - r * 0.1
        L = r * 1.4
        gs = sc.grid(x0 - L, y0 - L, x0 + L, y0 + L)
        if gs is not None:
            w3, xx, yy = gs
            uu, vv = _rot(xx, yy, x0, y0, a)
            sw = r * 0.07
            m = (uu > 0) & (uu < L) & (np.abs(vv) < sw)
            prof = np.sqrt(np.clip(1 - (vv / sw) ** 2, 0, 1))
            hh = r * 0.8 + 8 + uu * 0.35 + prof * sw
            stripe = (np.floor((uu + vv * 0.4) / (sw * 2.2)) % 2) == 0
            sc_ = np.where(stripe[..., None], hexrgb(straw), hexrgb('#F7F0E6'))
            sc.put(w3, hh.astype(np.float32), m, sc_, 0.4, 50.0)


def lime_slice(sc, x, y, r, base=0.0):
    g = disc(sc, x, y, r)
    win, xs, ys, d = g
    a = np.arctan2(ys - y, xs - x)
    inside = d < r
    seg = 0.5 + 0.5 * np.cos(a * 10)
    pith = (d > r * 0.82) & (d < r * 0.9)
    rind = d >= r * 0.9
    col = _lerp(hexrgb('#E0EE9E'), hexrgb('#B6D25E'), seg * 0.7 + (d / r) * 0.3)
    col = np.where(pith[..., None], hexrgb('#F3F6D8'), col)
    col = np.where(rind[..., None], hexrgb('#3F7A1E'), col)
    h = base + 2 + seg * 0.6
    sc.put(win, np.full(xs.shape, 0, np.float32) + h, inside, col, 0.7, 80.0, 0.5)


def bowl(sc: Scene, x, y, r, inner='#F7F0E6', outer='#1A0F0E', depth=0.25):
    """Bol o vasito de cartón, visto desde arriba. Devuelve la altura del fondo."""
    g = disc(sc, x, y, r * 1.05)
    win, xs, ys, d = g
    rim = (d < r) & (d > r * 0.92)
    rh = r * 0.5 + np.sqrt(np.clip(1 - ((d - r * 0.96) / (r * 0.04)) ** 2, 0, 1)) * 3
    sc.put(win, rh.astype(np.float32), rim, hexrgb(outer), 0.5, 60.0)
    inside = d <= r * 0.92
    fh = r * 0.5 - r * depth * np.sqrt(np.clip(1 - (d / (r * 0.92)) ** 2, 0, 1))
    sc.put(win, fh.astype(np.float32), inside, hexrgb(inner), 0.2, 30.0)
    return r * 0.5 - r * depth


def cone(sc: Scene, ax, ay, ox, oy, W, paper='#C8261C', band='#F7F0E6'):
    """Cono de papel acostado: vértice (ax, ay), boca (ox, oy), medio ancho W."""
    L = math.hypot(ox - ax, oy - ay)
    ang = math.atan2(oy - ay, ox - ax)
    pad = W + 10
    g = sc.grid(min(ax, ox) - pad, min(ay, oy) - pad, max(ax, ox) + pad, max(ay, oy) + pad)
    win, xs, ys = g
    u, v = _rot(xs, ys, ax, ay, ang)
    w = W * np.clip(u / L, 0, 1)
    inside = (u > 0) & (u < L) & (np.abs(v) < w)
    prof = np.sqrt(np.clip(1 - (v / np.maximum(w, 1e-3)) ** 2, 0, 1))
    nz = sc.noise(xs.shape, sigmas=(2, 8), weights=(0.5, 0.5))
    h = w * 0.85 * prof + nz * 0.4
    col = _lerp(hexrgb(paper), hexrgb(paper) * 0.78, np.clip(nz * 0.2 + 0.3, 0, 1))
    b = (u > L * 0.8) & (u < L * 0.9)
    col = np.where(b[..., None], hexrgb(band), col)
    gl = (u > L * 0.905) & (u < L * 0.92)
    col = np.where(gl[..., None], hexrgb('#F2B33D'), col)
    # costura en espiral del papel
    seam = np.abs(((v / np.maximum(w, 1e-3)) * 0.5 + u / L * 1.6) % 1 - 0.5) < 0.008
    col = np.where((seam & ~b)[..., None], hexrgb(paper) * 0.6, col)
    lip = (u > L * 0.97)
    col = np.where(lip[..., None], col * 0.85, col)
    sc.put(win, h.astype(np.float32), inside, col, 0.18, 30.0)
    return w


def kraft_box(sc: Scene, x0, y0, x1, y1, wall=18, height=60, liner='#F1E6D0', dividers=()):
    """Caja de cartón kraft abierta, vista desde arriba."""
    g = sc.grid(x0 - 4, y0 - 4, x1 + 4, y1 + 4)
    win, xs, ys = g
    inside_outer = (xs > x0) & (xs < x1) & (ys > y0) & (ys < y1)
    dx = np.minimum(xs - x0, x1 - xs)
    dy = np.minimum(ys - y0, y1 - ys)
    dd = np.minimum(dx, dy)
    fib = sc.noise(xs.shape, sigmas=(0.8, 3, 20), weights=(0.4, 0.3, 0.3))
    kcol = _lerp(hexrgb('#B98A57'), hexrgb('#9C7144'), np.clip(fib * 0.3 + 0.4, 0, 1))
    wall_m = inside_outer & (dd < wall)
    prof = np.sqrt(np.clip(1 - ((dd - wall / 2) / (wall / 2)) ** 2, 0, 1))
    sc.put(win, (height + prof * 3 + fib * 0.3).astype(np.float32), wall_m, kcol, 0.1, 15.0)
    # franja roja de marca en el canto
    stripe = wall_m & (dd > wall * 0.35) & (dd < wall * 0.6)
    sc.put(win, (height + 4 + prof * 3).astype(np.float32), stripe, hexrgb('#C8261C'), 0.2, 20.0, mode='over')
    inner = inside_outer & (dd >= wall)
    wr = sc.noise(xs.shape, sigmas=(14, 30, 60), weights=(0.25, 0.4, 0.35))
    pcol = _lerp(hexrgb(liner), hexrgb('#DCCBAE'), np.clip(wr * 0.35 + 0.35, 0, 1))
    sc.put(win, (8 + wr * 1.5).astype(np.float32), inner, pcol, 0.12, 25.0)
    for (a, b2, c, d2) in dividers:
        gd = sc.grid(a, b2, c, d2)
        if gd is None:
            continue
        w2, xx, yy = gd
        m = np.ones(xx.shape, bool)
        f2 = sc.noise(xx.shape, sigmas=(0.8, 3), weights=(0.5, 0.5))
        kc = _lerp(hexrgb('#B98A57'), hexrgb('#9C7144'), np.clip(f2 * 0.3 + 0.4, 0, 1))
        sc.put(w2, np.full(xx.shape, height * 0.8, np.float32), m, kc, 0.1, 15.0)
    return 8


def bun(sc: Scene, x, y, r, ang=0.0):
    """Sánduche visto desde arriba: pan suave, lechuga y camarón asomando."""
    g = disc(sc, x, y, r * 1.35)
    win, xs, ys, d = g
    a = np.arctan2(ys - y, xs - x)
    # lechuga
    frill = r * (1.08 + 0.07 * np.sin(a * 17) + 0.04 * np.sin(a * 31))
    lm = d < frill
    nz = sc.noise(xs.shape, sigmas=(2, 6), weights=(0.5, 0.5))
    lcol = _lerp(hexrgb('#8FBF4A'), hexrgb('#4F8A2A'), np.clip(nz * 0.3 + 0.5, 0, 1))
    sc.put(win, (r * 0.35 + nz * 1.5).astype(np.float32), lm, lcol, 0.4, 50.0, 0.3)
    # pan
    u, v = _rot(xs, ys, x, y, ang)
    e = np.hypot(u / (r * 1.0), v / (r * 0.92))
    bm = e < 1
    prof = np.sqrt(np.clip(1 - e ** 2, 0, 1))
    h = r * 0.35 + prof * r * 0.55 + nz * 0.6
    col = _lerp(hexrgb('#E9B46A'), hexrgb('#A8561F'), np.clip(prof * 0.9 + nz * 0.08, 0, 1))
    col = _lerp(col, hexrgb('#F3D9A4'), np.clip(1 - e * 1.1, 0, 1) * 0.0 + np.clip(e - 0.85, 0, 1) * 2)
    sc.put(win, h.astype(np.float32), bm, col, 0.35, 40.0)


def rice_menestra(sc: Scene, x, y, r, base):
    """Mitad arroz blanco, mitad menestra de lenteja."""
    g = disc(sc, x, y, r)
    win, xs, ys, d = g
    inside = d < r
    side = (xs - x) * 0.8 + (ys - y) * 0.6 + sc.noise(xs.shape, sigmas=(8,), weights=(1,)) * r * 0.08 > 0
    grain = sc.noise(xs.shape, sigmas=(0.9, 2.2), weights=(0.7, 0.3))
    t = np.clip(1 - (d / r) ** 2, 0, 1)
    hr = base + r * 0.35 * np.sqrt(t) + np.clip(grain, 0, None) * 1.6
    rcol = _lerp(hexrgb('#FBF8F0'), hexrgb('#D8D2C4'), np.clip(-grain * 0.4 + 0.2, 0, 1))
    lent = sc.noise(xs.shape, sigmas=(1.6,), weights=(1,))
    hm = base + r * 0.3 * np.sqrt(t) + np.clip(lent, 0, None) * 1.4
    mcol = _lerp(hexrgb('#8A5A2E'), hexrgb('#4E2E16'), np.clip(-lent * 0.4 + 0.4, 0, 1))
    H = np.where(side, hm, hr)
    C = np.where(side[..., None], mcol, rcol)
    S = np.where(side, 0.6, 0.15)
    G = np.where(side, 70.0, 20.0)
    sc.put(win, H.astype(np.float32), inside, C, S, G)


def curtido(sc: Scene, x, y, r, base):
    """Curtido de cebolla morada, tomate y culantro."""
    g = disc(sc, x, y, r)
    win, xs, ys, d = g
    inside = d < r
    t = np.clip(1 - (d / r) ** 2, 0, 1)
    sc.put(win, (base + r * 0.15 * t).astype(np.float32), inside, hexrgb('#E9D9E4'), 0.5, 60.0, 0.4)
    rng = sc.rng
    for _ in range(22):
        a = rng.uniform(0, 2 * math.pi)
        rr = r * math.sqrt(rng.uniform(0, 0.75))
        cx, cy = x + rr * math.cos(a), y + rr * math.sin(a)
        R0 = r * rng.uniform(0.18, 0.32)
        gi = sc.grid(cx - R0 - 4, cy - R0 - 4, cx + R0 + 4, cy + R0 + 4)
        w2, xx, yy = gi
        dd = np.hypot(xx - cx, yy - cy)
        aa = np.arctan2(yy - cy, xx - cx) - rng.uniform(0, 6.28)
        ring = (np.abs(dd - R0) < r * 0.035) & (np.cos(aa) > -0.2)
        hh = base + r * 0.22 + rng.uniform(0, 5) + 2 * np.cos(aa)
        cc = _lerp(hexrgb('#B03A7A'), hexrgb('#F2DDEB'), np.clip(np.abs(dd - R0) / (r * 0.035), 0, 1))
        sc.put(w2, hh.astype(np.float32), ring & (np.hypot(xx - x, yy - y) < r * 0.95), cc, 0.7, 80.0, 0.5)
    for _ in range(9):
        a = rng.uniform(0, 2 * math.pi)
        rr = r * math.sqrt(rng.uniform(0, 0.7))
        cx, cy = x + rr * math.cos(a), y + rr * math.sin(a)
        s = r * 0.09
        gi = sc.grid(cx - s * 1.6, cy - s * 1.6, cx + s * 1.6, cy + s * 1.6)
        w2, xx, yy = gi
        uu, vv = _rot(xx, yy, cx, cy, rng.uniform(0, 1.6))
        sq = np.power(np.abs(uu / s) ** 4 + np.abs(vv / s) ** 4, 0.25)
        m = sq < 1
        sc.put(w2, (base + r * 0.25 + 6 + (1 - sq ** 4) * s * 0.6).astype(np.float32), m,
               _lerp(hexrgb('#E5372A'), hexrgb('#9E1A12'), np.clip(sq, 0, 1)), 0.8, 90.0, 0.4)
    f = sc.noise(xs.shape, sigmas=(0.8,), weights=(1,))
    leaf = inside & (f > 2.3)
    sc.put(win, (base + r * 0.32 + 8 + f).astype(np.float32), leaf, hexrgb('#3E8A2A'), 0.3, 40.0, mode='over')


def cocada(sc: Scene, x, y, r):
    """Cocada: dulce de coco rallado y panela."""
    g = disc(sc, x, y, r * 1.3)
    win, xs, ys, d = g
    a = np.arctan2(ys - y, xs - x)
    wob = sc.noise(xs.shape, sigmas=(10,), weights=(1,))
    rr = r * (1 + 0.1 * wob)
    inside = d < rr
    t = np.clip(1 - (d / rr) ** 2, 0, 1)
    shred = sc.noise(xs.shape, sigmas=(0.7, 1.6), weights=(0.6, 0.4))
    h = r * 0.55 * np.sqrt(t) + shred * 2.0 + wob * 2
    col = _lerp(hexrgb('#DDA45C'), hexrgb('#8C4E1E'), np.clip(-shred * 0.35 + 0.25 + (1 - t) * 0.45, 0, 1))
    col = _lerp(col, hexrgb('#F1D8AE'), np.clip(shred - 1.2, 0, 1))
    sc.put(win, h.astype(np.float32), inside, col, 0.45, 50.0)


def scoop(sc: Scene, x, y, r, base):
    """Bola de helado de coco con coco tostado."""
    g = disc(sc, x, y, r * 1.1)
    win, xs, ys, d = g
    wob = sc.noise(xs.shape, sigmas=(20,), weights=(1,))
    rr = r * (1 + 0.04 * wob)
    inside = d < rr
    t = np.clip(1 - (d / rr) ** 2, 0, 1)
    bump = sc.noise(xs.shape, sigmas=(12, 30), weights=(0.5, 0.5))
    a = np.arctan2(ys - y, xs - x)
    swirl = np.sin(a * 3 + d / r * 6) * 0.5
    h = base + r * 0.8 * np.sqrt(t) + (bump * 0.9 + swirl) * np.sqrt(t)
    col = _lerp(hexrgb('#FFFCF4'), hexrgb('#EFE5D3'), np.clip(-bump * 0.3 + 0.3, 0, 1))
    fl = sc.noise(xs.shape, sigmas=(1.8,), weights=(1,))
    flake = (fl > 2.3) & (t > 0.2)
    col = np.where(flake[..., None], _lerp(hexrgb('#D9A35E'), hexrgb('#8C5524'), np.clip(fl - 2, 0, 1)), col)
    h = h + flake * 2.5
    sc.put(win, h.astype(np.float32), inside, col, 0.35, 40.0, 0.2)


def sprinkle(sc: Scene, cx, cy, R, color, threshold=2.2, sigma=0.9, lift=2.0):
    """Esparce picadillo (perejil, ajo, ají) sobre lo que ya está pintado."""
    g = disc(sc, cx, cy, R)
    win, xs, ys, d = g
    f = sc.noise(xs.shape, sigmas=(sigma,), weights=(1,))
    m = (f > threshold) & (d < R) & sc.M[win]
    h = sc.Z[win] + lift
    sc.put(win, h.astype(np.float32), m, hexrgb(color), 0.4, 50.0, mode='over')
