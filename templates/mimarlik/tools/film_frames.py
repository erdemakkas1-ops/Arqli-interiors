#!/usr/bin/env python3
"""Bake the in-between frames of the scroll film from the four keyframes in img/film/.

  plan -> doku     : colour wipes in left to right behind a warm line
  doku -> gunduz   : the furniture appears object by object, from the floor up
  gunduz -> aksam  : the LEDs and ring light switch on first, the room darkens after

Output: img/film/seq/{d|m}-NN.webp and img/film/seq/manifest.json (frame list + the film second of each frame).
Usage: python3 tools/film_frames.py   (needs numpy, pillow, scipy, opencv-python-headless)
"""
import json, os
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FILM = os.path.join(ROOT, 'img', 'film')
OUT = os.path.join(FILM, 'seq')
N_WIPE, N_FURN, N_LIGHT = 18, 30, 22

def load(n): return np.asarray(Image.open(os.path.join(FILM, n + '.webp')).convert('RGB'), np.float32)
def smooth(a, b, v):
    x = np.clip((v - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
def mix(a, b, w): return a * (1 - w[..., None]) + b * w[..., None]

def align(a, b):
    """shift b onto a (sub-pixel) so the blend does not shimmer"""
    g = lambda x: cv2.cvtColor(x.astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
    (dx, dy), _ = cv2.phaseCorrelate(g(a), g(b))
    M = np.float32([[1, 0, -dx], [0, 1, -dy]])
    return cv2.warpAffine(b, M, (b.shape[1], b.shape[0]), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)

def align_ecc(ref, b):
    """the 9:16 frames were generated one by one, so they differ by a small scale and shift: fit an affine map"""
    def g(x):  # edges, so the change of light does not matter
        y = cv2.GaussianBlur(cv2.cvtColor(x.astype(np.uint8), cv2.COLOR_RGB2GRAY), (0, 0), 1.2).astype(np.float32)
        return np.hypot(cv2.Sobel(y, cv2.CV_32F, 1, 0), cv2.Sobel(y, cv2.CV_32F, 0, 1))
    warp = np.eye(2, 3, dtype=np.float32)
    for sigma in (6, 3, 1.2):  # coarse to fine
        _, warp = cv2.findTransformECC(cv2.GaussianBlur(g(ref), (0, 0), sigma), cv2.GaussianBlur(g(b), (0, 0), sigma), warp, cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 400, 1e-7), None, 5)
    return cv2.warpAffine(b, warp, (b.shape[1], b.shape[0]), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)

def wipe_frames(a, b, n):
    """the sketch develops into the render: a very wide soft front moves left to right, no line, the whole picture breathes with it"""
    h, w = a.shape[:2]; xs = np.linspace(0, 1, w)[None, :].repeat(h, 0).astype(np.float32)
    soft = .38
    out = []
    for i in range(1, n + 1):
        p = smooth(0, 1, i / n)
        edge = -soft + p * (1 + 2 * soft)
        m = 1 - smooth(edge - soft, edge + soft, xs)
        m = np.maximum(m * .85, smooth(.15, 1.0, np.float32(p)) * .6 + m * .4)
        m = np.clip(m, 0, 1) * smooth(0, .08, np.float32(p) + 1e-3) if False else np.clip(m, 0, 1)
        out.append(mix(a, b, m))
    return out

def furniture_time_map(a, b):
    """per pixel: the progress at which the pixel switches from a to b. Objects appear one after the other, floor first."""
    d = cv2.GaussianBlur(np.abs(b - a).mean(2), (0, 0), 2)
    m = d > 38
    m = ndi.binary_closing(m, iterations=3); m = ndi.binary_opening(m, iterations=2)
    lab, n = ndi.label(m)
    sizes = ndi.sum(m, lab, range(1, n + 1))
    keep = [i + 1 for i, s in enumerate(sizes) if s > 600]
    cy = {k: ndi.center_of_mass(m, lab, k)[0] for k in keep}
    order = sorted(keep, key=lambda k: -cy[k])             # lowest in the picture first
    start = {k: .22 * i / max(1, len(order) - 1) for i, k in enumerate(order)}
    dist, (iy, ix) = ndi.distance_transform_edt(~np.isin(lab, keep), return_indices=True)
    nearest = lab[iy, ix]
    tau = np.zeros(a.shape[:2], np.float32)
    for k in keep: tau[nearest == k] = start[k]
    return cv2.GaussianBlur(tau, (0, 0), 2.5), .70

def furniture_frames(a, b, n):
    tau, dur = furniture_time_map(a, b)
    d = cv2.GaussianBlur(np.abs(b - a).mean(2), (0, 0), 2)
    out = []
    for i in range(1, n + 1):
        p = i / n
        w = smooth(tau, tau + dur, np.float32(p))
        w = w * w * (3 - 2 * w)
        # places that barely differ do not care; places that differ follow their object's time
        out.append(mix(a, b, w))
    return out

def light_frames(a, b, n):
    """lights first (where the evening frame is much brighter), the ambient darkening after"""
    la = a.mean(2); lb = b.mean(2)
    glow = cv2.GaussianBlur(np.clip(lb - la, 0, None), (0, 0), 6); glow = glow / (glow.max() + 1e-6)
    tau = (1 - np.clip(glow * 2.2, 0, 1)) * .45                # lit areas switch early
    out = []
    for i in range(1, n + 1):
        p = i / n
        lights = smooth(tau, tau + .35, np.float32(p))
        amb = smooth(.25, 1.0, p)
        w = np.maximum(lights * .9, amb) * 1.0
        out.append(mix(a, b, np.clip(w, 0, 1)))
    return out

def build(prefix, names):
    plan, doku, gun, aks = [load(n + suffix) for n, suffix in names]
    if prefix == 'd':
        doku, gun, aks = align(plan, doku), align(plan, gun), align(plan, aks)
    else:
        doku, aks = align_ecc(gun, doku), align_ecc(gun, aks)
    seq = [('hold', plan)] + [('wipe', f) for f in wipe_frames(plan, doku, N_WIPE)] + \
          [('furn', f) for f in furniture_frames(doku, gun, N_FURN)] + [('light', f) for f in light_frames(gun, aks, N_LIGHT)]
    return seq

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    manifest = {}
    for prefix, suf in (('d', ''), ('m', '-m')):
        seq = build(prefix, [(n, suf) for n in ('1-plan', '2-doku', '3-gunduz', '4-aksam')])
        names = []
        for i, (kind, f) in enumerate(seq):
            name = f'{prefix}-{i:02d}.webp'
            Image.fromarray(f.astype(np.uint8)).save(os.path.join(OUT, name), quality=72, method=6)
            names.append(name)
        manifest[prefix] = names
    json.dump(manifest, open(os.path.join(OUT, 'manifest.json'), 'w'))
    print({k: len(v) for k, v in manifest.items()})
