# wildbg ağlarını (contact.onnx, race.onnx) sütun sıralı 16 bit tek dosyaya çevirir: python agirlik.py KLASOR
import sys, onnx, numpy as np
from onnx import numpy_helper as nh
out = b''
for f in ('contact', 'race'):
    t = {i.name.replace('base_model.', ''): nh.to_array(i) for i in onnx.load(f'{sys.argv[1]}/{f}.onnx').graph.initializer}
    for l in ('hidden1', 'hidden2', 'hidden3', 'output'):
        w, b = t[l + '.weight'].T.ravel(), t[l + '.bias']      # girdi başına bir sütun
        for a in (w, b):
            s = np.abs(a).max() / 32767
            out += np.float32(s).tobytes() + np.round(a / s).astype('<i2').tobytes()
            if len(out) % 4: out += b'\0\0'
open('agirlik.bin', 'wb').write(out); print(len(out))
