"""4x upscale with Real-ESRGAN x4plus on the CPU (ncnn), in tiles.

  pip install ncnn numpy pillow
  ESRGAN_MODEL=<path without extension> python3 tools/upscale.py in.png out.png

The model (realesrgan-x4plus.param / .bin) ships inside the realesrgan-ncnn-py wheel on PyPI
(realesrgan_ncnn_py/models/). The project photos were upscaled this way from the Instagram grid crops.
"""
import os, sys, time
import numpy as np
import ncnn
from PIL import Image

M = os.environ.get('ESRGAN_MODEL', 'realesrgan_ncnn_py/models/realesrgan-x4plus')
net = ncnn.Net()
net.opt.use_vulkan_compute = False
net.opt.num_threads = 4
assert net.load_param(M + '.param') == 0 and net.load_model(M + '.bin') == 0
names_in, names_out = net.input_names(), net.output_names()

def run(tile):  # tile: uint8 HxWx3 -> float32 (4H)x(4W)x3 in 0..1
    h, w, _ = tile.shape
    m = ncnn.Mat.from_pixels(np.ascontiguousarray(tile), ncnn.Mat.PixelType.PIXEL_RGB, w, h)
    m.substract_mean_normalize([], [1 / 255.0] * 3)
    ex = net.create_extractor()
    ex.input(names_in[0], m)
    _, out = ex.extract(names_out[0])
    # read channel by channel: a 3-D ncnn Mat pads each channel, so a plain np.array() can be misaligned
    return np.stack([np.array(out.channel(c)) for c in range(3)], -1)

img = np.asarray(Image.open(sys.argv[1]).convert('RGB'))
H, W, _ = img.shape
S, T, P = 4, 128, 32
out = np.zeros((H * S, W * S, 3), np.float32)
t0 = time.time()
for y in range(0, H, T):
    for x in range(0, W, T):
        y0, x0, y1, x1 = max(0, y - P), max(0, x - P), min(H, y + T + P), min(W, x + T + P)
        r = run(img[y0:y1, x0:x1])
        ty, tx = (y - y0) * S, (x - x0) * S
        h, w = (min(y + T, H) - y) * S, (min(x + T, W) - x) * S
        out[y * S:y * S + h, x * S:x * S + w] = r[ty:ty + h, tx:tx + w]
Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype(np.uint8)).save(sys.argv[2])
print(sys.argv[1], (W, H), '->', (W * S, H * S), f'{time.time() - t0:.0f}s')
