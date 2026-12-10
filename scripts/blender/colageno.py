"""
Tripla hélice de colágeno (champanhe, nude e vinho) com microesferas peroladas —
ilustra como o bioestimulador estimula a produção de colágeno. Fundo transparente.

blender -b -P scripts/blender/colageno.py -- <saida.png> [amostras] [diagonal|horizontal]
"""
import bpy
import math
import os
import sys

sys.path.append(os.path.dirname(__file__))
from common import args, reset_scene, principled, area_light, camera, render  # noqa: E402

out = args()[0] if args() else os.path.abspath("colageno.png")
scene = reset_scene()
if len(args()) > 1:
    scene.cycles.samples = int(args()[1])
VARIANT = args()[2] if len(args()) > 2 else "diagonal"

MATS = [
    principled("Champanhe", "#D9B98A", rough=0.2, metallic=1.0),
    principled("Nude perolado", "#F1DDD0", rough=0.18, coat=0.7, thin_film=420.0),
    principled("Vinho", "#5E1239", rough=0.22, coat=0.8),
]

R = 0.42          # raio da hélice
TURNS = 3.2
LENGTH = 5.2
N = 420
col = bpy.data.collections.new("Helice")
scene.collection.children.link(col)
for k in range(3):
    curve = bpy.data.curves.new(f"Fita{k}", "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = 0.105
    curve.bevel_resolution = 10
    curve.resolution_u = 4
    curve.use_fill_caps = True
    spl = curve.splines.new("POLY")
    spl.points.add(N - 1)
    phase = k * 2 * math.pi / 3
    for i in range(N):
        t = i / (N - 1)
        a = phase + t * TURNS * 2 * math.pi
        # leve afinamento nas pontas
        rr = R * (0.85 + 0.15 * math.sin(math.pi * t))
        spl.points[i].co = (rr * math.cos(a), rr * math.sin(a), (t - 0.5) * LENGTH, 1)
        spl.points[i].radius = 0.35 + 0.65 * math.sin(math.pi * t) ** 0.35
    obj = bpy.data.objects.new(f"Fita{k}", curve)
    obj.data.materials.append(MATS[k])
    col.objects.link(obj)

# agrupa e inclina na diagonal
empty = bpy.data.objects.new("Pivot", None)
scene.collection.objects.link(empty)
for o in col.objects:
    o.parent = empty
if VARIANT == "horizontal":
    empty.rotation_euler = (math.radians(18), math.radians(-78), math.radians(6))
else:
    empty.rotation_euler = (math.radians(12), math.radians(-38), math.radians(8))

# microesferas
pearl = principled("Perola", "#F7ECE6", rough=0.1, coat=0.9, thin_film=360.0)
gold = bpy.data.materials["Champanhe"]
PEARLS = [
    (-1.55, -0.3, 1.25, 0.16, pearl), (1.4, 0.2, -1.1, 0.13, pearl), (1.15, -0.4, 1.45, 0.07, gold),
    (-1.25, 0.3, -1.4, 0.09, pearl), (0.35, -0.9, 1.9, 0.05, pearl), (-0.55, -0.7, -1.95, 0.06, gold),
    (1.85, -0.2, 0.35, 0.045, pearl), (-1.9, -0.4, 0.2, 0.05, pearl), (0.9, -0.6, -1.85, 0.035, pearl),
    (-0.85, -0.8, 1.85, 0.03, gold),
]
for x, y, z, r, m in PEARLS:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=r, location=(x, y, z))
    o = bpy.context.active_object
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()

area_light("Key", (-3.0, -3.5, 3.0), (55, 0, -40), 3.0, 1100, "#FFE9D6")
area_light("Rim", (3.2, 2.5, 1.5), (-70, 0, 130), 2.0, 1100, "#FFB0CC")
area_light("Fill", (2.5, -3.5, -1.5), (110, 0, 35), 4.0, 300, "#FFF4EC")

if VARIANT == "horizontal":
    for o in [o for o in scene.objects if o.type == "MESH"]:
        x, y, z = o.location
        o.location = (z * 1.25, y, x * 0.42)  # espalha as esferas no eixo horizontal
    camera((0.0, -8.6, 0.0), (0.0, 0.0, 0.0), lens=48, res=(1800, 820))
else:
    camera((0.0, -8.6, 0.0), (0.0, 0.0, 0.0), lens=62, res=(1400, 1400))
render(out)
