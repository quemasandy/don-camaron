"""Motor mínimo para fotos provisionales de producto (vista cenital).

Cada objeto aporta altura, color y brillo a un mapa de alturas; luego se
ilumina con una luz lateral cálida, sombras proyectadas y oclusión ambiental.
El resultado es un PNG/WebP con fondo transparente (recorte de producto).
"""
from __future__ import annotations

import math
import numpy as np
from scipy import ndimage
from PIL import Image

SS = 2  # supermuestreo


def srgb_to_lin(c):
    return np.power(np.clip(c, 0, 1), 2.2)


def lin_to_srgb(c):
    return np.power(np.clip(c, 0, 1), 1 / 2.2)


def hexrgb(h: str):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])


class Scene:
    def __init__(self, size=1000, seed=1):
        self.size = size
        n = size * SS
        self.n = n
        self.rng = np.random.default_rng(seed)
        self.Z = np.zeros((n, n), np.float32)
        self.M = np.zeros((n, n), bool)
        self.A = np.zeros((n, n, 3), np.float32)
        self.S = np.zeros((n, n), np.float32)  # fuerza especular
        self.G = np.full((n, n), 20.0, np.float32)  # dureza del brillo
        self.T = np.zeros((n, n), np.float32)  # translucidez (líquidos)

    # ---------- utilidades ----------
    def noise(self, shape, sigmas=(2, 5, 12), weights=(0.5, 0.35, 0.15)):
        out = np.zeros(shape, np.float32)
        for s, w in zip(sigmas, weights):
            g = ndimage.gaussian_filter(self.rng.standard_normal(shape).astype(np.float32), s * SS, mode='wrap')
            g /= g.std() + 1e-6
            out += w * g
        return out / (np.sqrt(sum(w * w for w in weights)))

    def grid(self, x0, y0, x1, y1):
        """Rejilla en píxeles de salida (no supermuestreados) para una caja."""
        n = self.n
        X0, Y0 = max(0, int(x0 * SS)), max(0, int(y0 * SS))
        X1, Y1 = min(n, int(math.ceil(x1 * SS))), min(n, int(math.ceil(y1 * SS)))
        if X1 <= X0 or Y1 <= Y0:
            return None
        ys, xs = np.mgrid[Y0:Y1, X0:X1].astype(np.float32)
        return (slice(Y0, Y1), slice(X0, X1)), xs / SS, ys / SS

    def put(self, win, h, mask, color, spec=0.1, gloss=20.0, trans=0.0, mode='ztest'):
        Zw = self.Z[win]
        if mode == 'ztest':
            w = mask & (h > Zw)
        else:  # 'over': pinta encima sin comparar alturas
            w = mask
        if not w.any():
            return
        Zw[w] = h[w]
        self.M[win][w] = True
        Aw = self.A[win]
        col = np.broadcast_to(color, h.shape + (3,)) if np.ndim(color) == 1 else color
        Aw[w] = col[w]
        for arr, v in ((self.S, spec), (self.G, gloss), (self.T, trans)):
            a = arr[win]
            a[w] = v[w] if np.ndim(v) else v

    def floor_at(self, x, y, r):
        """Altura máxima ya pintada alrededor de un punto (para apilar)."""
        g = self.grid(x - r, y - r, x + r, y + r)
        if g is None:
            return 0.0
        win, xs, ys = g
        d = (xs - x) ** 2 + (ys - y) ** 2 < r * r
        z = self.Z[win][d]
        return float(np.percentile(z, 70)) if z.size else 0.0

    # ---------- render ----------
    def render(self, out_size=760, light=(-0.55, -0.75), elev=48, shadow_len=140, ground_shadow=0.42):
        Z, M = self.Z * SS, self.M
        lx, ly = light
        ln = math.hypot(lx, ly)
        lx, ly = lx / ln, ly / ln
        el = math.radians(elev)
        L = np.array([lx * math.cos(el), ly * math.cos(el), math.sin(el)])

        # Normales a partir de la altura (en px de supermuestreo)
        Zs = ndimage.gaussian_filter(Z, 0.8)
        gy, gx = np.gradient(Zs)
        lim = 4.0
        gx = np.clip(gx, -lim, lim)
        gy = np.clip(gy, -lim, lim)
        nrm = np.stack([-gx, -gy, np.ones_like(Z)], -1)
        nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True)

        # Sombras proyectadas por trazado sobre el mapa de alturas
        shadow = np.zeros_like(Z)
        tan_e = math.tan(el)
        for jitter in (-4, 0, 4):
            e2 = math.radians(elev + jitter)
            t2 = math.tan(e2)
            occ = np.zeros(Z.shape, bool)
            steps = int(shadow_len * SS / 3)
            for i in range(1, steps):
                s = i * 3
                dx, dy = int(round(lx * s)), int(round(ly * s))
                shifted = np.roll(np.roll(Z, -dy, 0), -dx, 1)
                occ |= shifted > Z + s * t2 + 1.5
            shadow += occ
        shadow = ndimage.gaussian_filter(shadow / 3.0, 3 * SS)
        lit = 1 - shadow

        # Oclusión ambiental aproximada
        ao = np.zeros_like(Z)
        for s, w in ((6, 0.5), (18, 0.3), (45, 0.2)):
            ao += w * np.clip((ndimage.gaussian_filter(Z, s * SS) - Z) / (s * 1.2), 0, 1)
        ao = np.clip(ao, 0, 1)

        alb = srgb_to_lin(self.A)
        ndl = np.clip(nrm @ L, 0, 1)
        wrap = np.clip((nrm @ L + 0.35) / 1.35, 0, 1)  # luz envolvente suave
        key = np.array([1.0, 0.92, 0.80]) * 2.4
        fill = np.array([0.55, 0.60, 0.72]) * 0.42
        bounce = np.array([0.9, 0.55, 0.35]) * 0.12
        diff = (ndl * 0.8 + wrap * 0.2) * lit
        occl = np.clip(1 - 1.25 * ao, 0.12, 1)
        col = alb * (diff[..., None] * key * (0.55 + 0.45 * occl)[..., None] + occl[..., None] * (fill + bounce * nrm[..., 2:3]))
        # translucidez: los líquidos y la cola del camarón dejan pasar algo de luz
        col += alb * (self.T * 0.5 * (1 - ao))[..., None]
        # brillo especular Blinn-Phong
        V = np.array([0, 0, 1.0])
        Hh = (L + V) / np.linalg.norm(L + V)
        ndh = np.clip(nrm @ Hh, 0, 1)
        spec = self.S * np.power(ndh, self.G) * lit * 1.6
        col += spec[..., None] * np.array([1.0, 0.97, 0.9])
        # curva de tono suave
        col = col / (1 + col * 0.18)
        rgb = lin_to_srgb(col * 1.05)

        # Fondo transparente con sombra suave en el suelo
        ground = ~M
        gshadow = np.clip(shadow * ground_shadow + ao * 0.5, 0, 0.7)
        alpha = np.where(M, 1.0, gshadow)
        rgb = np.where(M[..., None], rgb, np.array([0.08, 0.03, 0.02]))
        # bordes del objeto suavizados
        rgba = np.concatenate([rgb, alpha[..., None]], -1)
        # premultiplicar para reducir sin halos
        pre = rgba.copy()
        pre[..., :3] *= pre[..., 3:4]
        img = Image.fromarray((np.clip(pre, 0, 1) * 255).astype(np.uint8), 'RGBA')
        img = img.resize((out_size, out_size), Image.LANCZOS)
        arr = np.asarray(img).astype(np.float32) / 255
        a = arr[..., 3:4]
        arr[..., :3] = np.where(a > 1e-3, arr[..., :3] / np.maximum(a, 1e-3), 0)
        return Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8), 'RGBA')
