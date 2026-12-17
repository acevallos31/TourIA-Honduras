"""Build offline, north-up terrain models from Copernicus GLO-30 GeoTIFFs.
Usage: python scripts/relieves.py CACHE_DIR (numpy, tifffile, imagecodecs, trimesh).
"""
from pathlib import Path
from functools import lru_cache
from urllib.request import urlretrieve
import sys
import numpy as np
import tifffile
import trimesh

CACHE = Path(sys.argv[1])
CACHE.mkdir(exist_ok=True, parents=True)
OUT = Path(__file__).resolve().parents[1] / 'public/ar/terrain'
OUT.mkdir(exist_ok=True, parents=True)
CREDIT = ('Contains modified Copernicus DEM data produced using Copernicus WorldDEM-30 '
          '© DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 '
          'provided under COPERNICUS by the European Union and ESA; all rights reserved.')
# Center latitude, longitude, width (km), vertical multiplier, water level (m).
SITES = {
    'roatan': (16.328, -86.535, 15, 14, 0),
    'yojoa': (14.875, -87.985, 21, 3, 634),
    'omoa': (15.766, -88.035, 9, 2.5, 0),
    'pico': (15.675, -86.857, 19, 2.4, None),
    'comayagua': (14.462, -87.637, 23, 3, None),
    'tela': (15.783, -87.467, 16, 4, 0),
    'lempira': (14.59, -88.635, 21, 2.5, None),
}


@lru_cache(maxsize=3)
def tile(lat, lon):
    key = f'{lat}_00_W{abs(lon):03}'
    name = f'Copernicus_DSM_COG_10_N{key}_00_DEM'
    path = CACHE / (key + '.tif')
    if not path.exists():
        urlretrieve(f'https://copernicus-dem-30m.s3.amazonaws.com/{name}/{name}.tif', path)
    return tifffile.imread(path)


def build(site, lat, lon, km, factor, water):
    n = 129
    z, x = np.mgrid[-.5:.5:129j, -.5:.5:129j]
    north = np.rint((lat - z * km / 111.32) * 3600).astype(int)
    east = np.rint((lon + x * km / (111.32 * np.cos(np.radians(lat)))) * 3600).astype(int)
    h = np.zeros_like(x)
    for y in np.unique(north // 3600):
        for w in np.unique(east // 3600):
            mask = (north // 3600 == y) & (east // 3600 == w)
            h[mask] = tile(y, w)[(-north[mask]) % 3600, east[mask] % 3600]
    assert np.isfinite(h).all() and h.min() > -50
    wet = np.zeros_like(h, dtype=bool) if water is None else np.abs(h - water) < .01
    floor = h[~wet].min()
    level = np.clip((h - floor) / (h.max() - floor), 0, 1)
    palette = [(106,165,104),(48,130,90),(36,99,78),(123,145,87),(190,161,106),(238,218,178)]
    rgb = np.stack([np.interp(level, [0,.08,.28,.55,.78,1], band) for band in zip(*palette)], axis=-1)
    height = (h - h.min()) * factor / (1000 * km) + .045
    dz, dx = np.gradient(height * (n-1))
    light = np.clip((dx + dz + 1.5) / np.sqrt(2.25+dx**2+dz**2), .42, 1.2)
    rgb *= (.36 + .64 * light[...,None])
    rgb[wet] = [32,145,178]
    vertices = np.stack([x, height, z], axis=-1).reshape(-1,3)
    idx = np.arange(n*n).reshape(n,n)
    a = idx[:-1,:-1].flatten()
    faces = np.vstack([np.c_[a,a+n,a+1],np.c_[a+1,a+n,a+n+1]])
    rim = np.r_[idx[0,:-1],idx[:-1,-1],idx[-1,:0:-1],idx[:0:-1,0]]
    bottom = vertices[rim].copy()
    bottom[:,1] = 0
    b = n*n + np.arange(len(rim))
    c, d = np.roll(rim,-1), np.roll(b,-1)
    faces = np.vstack([faces,np.c_[rim,c,b],np.c_[b,c,d],np.c_[b,d,np.full_like(b,n*n+len(b))]])
    colors = np.vstack([rgb.reshape(-1,3),np.tile([26,66,63],(len(b)+1,1))])
    mesh = trimesh.Trimesh(np.vstack([vertices,bottom,[0,0,0]])*1.45,faces,
                           vertex_colors=(255 * (np.clip(colors,0,255)/255)**2.2).astype('uint8'),process=False)
    assert mesh.is_volume
    mesh.metadata.update(copyright=CREDIT,center=[lat,lon],width_km=km,vertical_scale=factor)
    mesh.export(OUT / (site+'.glb'))
    print(site,round(h.min()),round(h.max()),wet.sum())


for key, params in SITES.items():
    build(key,*params)

