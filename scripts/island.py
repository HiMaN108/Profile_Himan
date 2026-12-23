"""Generate the title diorama with Blender. Run from the repo root with
blender --background --factory-startup --python scripts/island.py
or python scripts/island.py using bpy 4.3. No textures or external models.
"""
import json
import math
from pathlib import Path
import random

import bpy
from mathutils import Vector

random.seed(42)
scene = bpy.data.scenes.new("Himanshu's Island")
sun = Vector((-0.6, -0.4, 1)).normalized()
materials = {}


def mesh(name, color, vertices, faces):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    if color not in materials:
        mat = bpy.data.materials.new(color)
        mat.diffuse_color = [pow(v / 255, 2.2) for v in bytes.fromhex(color)] + [1]
        materials[color] = mat
    data.materials.append(materials[color])
    scene.collection.objects.link(obj)
    return obj


def tier(name, color, x, y, z, w, d, h, sides=10, taper=1):
    points = []
    for scale, level in ((1, z), (taper, z+h)):
        for i in range(sides):
            angle = (2*i+1)*math.pi/sides
            points.append((w*scale*math.cos(angle)/2, d*scale*math.sin(angle)/2, level))
    faces = [list(reversed(range(sides))), list(range(sides, 2*sides))]
    for i in range(sides):
        j = (i+1) % sides
        faces.append((i, j, j+sides, i+sides))
    obj = mesh(name, color, points, faces)
    obj.location = (x, y, 0)
    return obj


def box(name, color, x, y, z, w, d, h, taper=1):
    return tier(name, color, x, y, z, w*math.sqrt(2), d*math.sqrt(2), h, 4, taper)


# Lagoon, surf, layered sandstone and grassy terraces.
for i, (color, width, height) in enumerate([
    ("20ccc7", 164, 1), ("68f5d7", 156, 1), ("fffcdb", 146, 1),
    ("ed9854", 141, 3), ("ffdc84", 138, 2), ("ffe49a", 132, 2),
]):
    tier("Shore", color, 0, 0, (0,1,2,3,6,8)[i], width, width*.73, height, 16, .98)


def hill(x, y, z, size, h):
    tier("Cliff", "995058", x, y, z, size, size*.8, h, 9, .82)
    tier("Ledge", "d77d54", x, y, z+h-6, size*.87, size*.7, 4, 9)
    tier("Turf", "168864", x, y, z+h-3, size*.94, size*.77, 4, 9)
    tier("Meadow", "91dc46", x, y, z+h+1, size*.94, size*.77, 2, 9, .95)


hill(1, 5, 9, 106, 9)
hill(10, 14, 19, 68, 23)
hill(15, 21, 44, 38, 12)
# A little two-stage waterfall that reaches the sea.
for y, z, height, depth in [(-12, 20, 26, 10), (-24, 10, 12, 17), (-36, 4, 7, 14)]:
    box("Falls", "32cdea", 3, y, z, 12, depth, height)
    for offset in (-5, -2, 4):
        box("Spray", "aefff8", 3+offset, y-depth/2, z, 1, 1, height)
    tier("Foam", "e6ffff", 3, y-depth/2, z, 16, 6, 2)
# Lookout with a red tiled roof and a striped flag.
box("Tower", "fff1b8", 15, 20, 59, 14, 13, 15)
box("Window", "33245c", 15, 13, 64, 6, 1, 6)
box("Eaves", "892545", 15, 20, 73, 21, 20, 2)
box("Roof", "ff4843", 15, 20, 75, 21, 20, 10, .15)
box("Mast", "583044", 15, 20, 84, 1.6, 1.6, 16)
box("Flag", "ff2842", 22, 20, 92, 13, 1, 8)
box("Emblem", "ffdb50", 21, 19, 94, 4, 1, 4)


def palm(x, y, z, scale, lean):
    for i in range(7):
        box("Trunk", ["a95839", "7a3b3a"][i%2], x+lean*i, y,
            z+i*4*scale, 4*scale, 4*scale, 5*scale)
    x += lean*6
    z += 28*scale
    for i in range(9):
        a = i * math.tau/9
        length = scale*(18 if i%2 else 14)
        def tip(r, offset, dz):
            return (x+r*length*math.cos(a)-offset*math.sin(a),
                    y+r*length*math.sin(a)+offset*math.cos(a), z+dz*scale)
        mesh("Frond", ["27c673", "6bdb3e", "119367"][i%3],
             [tip(0,0,0),tip(.48,-4,3),tip(.48,0,7),tip(.48,4,3),tip(1,0,-6+i%5)],
             [(0,1,2),(0,2,3),(1,4,2),(2,4,3)])


palm(-42, 4, 19, 1.35, -1.7)
palm(-27, -16, 20, .85, 1)
palm(48, 1, 12, 1.2, 1.5)
palm(-9, 14, 45, .86, -1)
palm(26, -15, 20, .71, 1)
for i in range(38):
    a = i * math.tau/38
    if abs(math.cos(a)) < .24:
        continue
    size = random.randrange(5, 13)
    tier("Shrub", random.choice(["0c9664","b4e53b","35c548"]), 44*math.cos(a),
         34*math.sin(a)+4, 10, size, size, size*.8, 7, .5)
for i in range(24):
    a = random.random()*math.tau
    if abs(math.cos(a)) > .23:
        tier("Pebble", "c67852", 57*math.cos(a), 42*math.sin(a), 9, 4, 3, 2, 6, .6)

# Flatten Blender transforms and bake the fixed sunlight into a compact indexed mesh.
scene.view_layers[0].update()
vertices, triangles = [], []
for obj in scene.objects:
    data = obj.data
    base = len(vertices)
    for vertex in data.vertices:
        vertices.append([round(v*10) for v in obj.matrix_world @ vertex.co])
    rgb = bytes.fromhex(data.materials[0].name)
    data.calc_loop_triangles()
    for face in data.loop_triangles:
        light = .64 + .44*max(0, sun.dot(face.normal))
        color = bytes(min(255, round(c*light)) for c in rgb)
        triangles.append([*(i+base for i in face.vertices), int.from_bytes(color, "big")])
Path("src/game/island.json").write_text(json.dumps(
    dict(vertices=vertices, triangles=triangles), separators=(",", ":"))+"\n")
