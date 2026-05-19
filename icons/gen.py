"""Generate heart-shaped PNG icons for PWA — pure Python, no dependencies."""
import struct
import zlib
import math

def create_png(width, height, pixels):
    """Create PNG bytes from RGB pixel data (list of rows, each row is list of (r,g,b))."""
    sig = b'\x89PNG\r\n\x1a\n'

    ihdr = struct.pack('>IIBBBBB', width, height, 8, 2, 0, 0, 0)
    ihdr = struct.pack('>I', 13) + b'IHDR' + ihdr + struct.pack('>I', zlib.crc32(b'IHDR' + ihdr[4:]))

    raw = b''
    for row in pixels:
        raw += b'\x00' + bytes(row)

    compressed = zlib.compress(raw)
    idat = struct.pack('>I', len(compressed)) + b'IDAT' + compressed + struct.pack('>I', zlib.crc32(b'IDAT' + compressed))

    iend = struct.pack('>I', 0) + b'IEND' + struct.pack('>I', zlib.crc32(b'IEND'))

    return sig + ihdr + idat + iend


def heart_icon(size):
    """Generate a heart-shaped icon on soft pink background."""
    pixels = []
    cx, cy = size / 2, size / 2

    for y in range(size):
        row = []
        for x in range(size):
            # Normalize to center coordinates
            nx = (x - cx) / (size * 0.48)
            ny = (y - cy) / (size * 0.48)

            # Heart equation: (x² + y² - 1)³ - x²y³ <= 0
            val = (nx * nx + ny * ny - 1) ** 3 - nx * nx * ny * ny * ny

            if val <= 0:
                # Inside heart — gradient pink
                dist = math.sqrt(nx * nx + ny * ny)
                t = min(dist / 1.2, 1.0)
                r = int(255 - t * 60)
                g = int(154 - t * 80)
                b = int(162 - t * 60)
                row.extend([r, g, b])
            else:
                # Background — soft pink-white
                row.extend([255, 245, 245])
        pixels.append(row)

    return create_png(size, size, pixels)


for size in [192, 512]:
    data = heart_icon(size)
    path = f'icon-{size}.png'
    with open(path, 'wb') as f:
        f.write(data)
    print(f'Created {path} ({len(data)} bytes)')
