"""Rebuild with Blender --background --factory-startup --python scripts/workshop.py."""
from pathlib import Path
from math import cos, sin, pi
from random import Random
import bpy
import bmesh
from mathutils import Matrix, Vector

root = Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
rng = Random(42)
groups = {}
paints = {}


def paint(name, color, roughness=.72, metallic=0):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    material.use_backface_culling = True
    inputs = material.node_tree.nodes.get("Principled BSDF").inputs
    inputs["Base Color"].default_value = [int(color[i:i+2], 16)**2.2 / 255**2.2 for i in (0, 2, 4)] + [1]
    inputs["Roughness"].default_value = roughness
    inputs["Metallic"].default_value = metallic
    paints[name] = material


for key, color in dict(oak='bd8153', honey='daaa76', ash='e5be8e', walnut='794933',
                       paper='fff1d9', plaster='f2e3cb', moss='649586', teal='316567',
                       deep='224448', rust='ce6544', flax='efca80', ink='263239',
                       leaf='498257', sage='87ae61', pine='275d48').items():
    paint(key, color)
paint('brass', 'dfa653', .31, .78)
paint('glaze', 'fff2dc', .22)


# Coordinates in the web scene are Y-up. Batch disconnected pieces by
# finish so bevels and small details don't each require a draw call.
def part(mat, pos, size, bevel=0, shape='box', yaw=0, tilt=0):
    if (stage, mat) not in groups:
        groups[stage, mat] = bmesh.new()
    mesh = groups[stage, mat]
    x, y, z = pos
    w, h, d = size
    transform = (Matrix.Translation((x, -z, y)) @ Matrix.Rotation(yaw, 4, 'Z')
                 @ Matrix.Rotation(tilt, 4, 'Y'))
    if shape == 'box':
        verts = bmesh.ops.create_cube(mesh, size=1)['verts']
    elif shape == 'oval':
        verts = bmesh.ops.create_uvsphere(mesh, u_segments=12, v_segments=8, radius=.5)['verts']
    else:
        verts = bmesh.ops.create_cone(mesh, cap_ends=True, segments=48, radius1=.5,
                                     radius2=.5 if shape == 'disc' else .39, depth=1)['verts']
    bmesh.ops.scale(mesh, vec=(w, d, h), verts=verts)
    bmesh.ops.transform(mesh, matrix=transform, verts=verts)
    if bevel:
        edges = {edge for v in verts for edge in v.link_edges if edge.calc_face_angle(0) > .4}
        bmesh.ops.bevel(mesh, geom=list(edges), offset=bevel, segments=3, affect='EDGES')


stage = 'Foundation'
part('deep', (0, -.19, 0), (8.57, .23, 8.57), .07)
part('brass', (0, -.085, 0), (8.54, .04, 8.54), .015)
for row in range(16):
    left = -4.24
    while left < 4.239:
        right = min(4.24, left + (1.45 + row % 3 * .72 if left < -4 else 3.14))
        part(rng.choice(['ash', 'honey', 'honey']), ((left+right)/2, -.04, (row-7.5)*.53),
             (right-left-.005, .08, .525), .008)
        left = right

stage = 'Walls'
part('plaster', (0, 1.77, -4.29), (8.76, 3.54, .18), .025)
for z, depth, y, height in [(-3.29, 2.18, 1.77, 3.54), (1.62, 5.24, 1.77, 3.54),
                             (-1.6, 1.2, .75, 1.5), (-1.6, 1.2, 3.22, .64)]:
    part('plaster', (-4.29, y, z), (.18, height, depth))
for y, h, width, mat in [(.57, 1.14, .065, 'teal'), (.09, .18, .14, 'deep'),
                         (1.14, .08, .16, 'oak'), (1.07, .035, .12, 'brass'),
                         (3.55, .1, .26, 'oak')]:
    part(mat, (0, y, -4.2 if y < 3 else -4.29), (8.64, h, width), .012)
    part(mat, (-4.2 if y < 3 else -4.29, y, 0), (width, h, 8.64), .012)
for i in range(22):
    part('teal', (i*.39-4.1, .61, -4.158), (.045, .93, .045), .009)
    part('teal', (-4.158, .61, i*.39-4.1), (.045, .93, .045), .009)
for x, z in [(-4.28, 4.24), (4.27, -4.28), (-4.19, -4.19)]:
    part('oak', (x, 1.77, z), (.23, 3.55, .23), .035)
part('oak', (-4.07, 1.49, -1.6), (.46, .09, 1.65), .025)
for z in [-2.26, -.94]:
    part('honey', (-4.17, 2.22, z), (.16, 1.5, .115), .016)
part('honey', (-4.17, 2.98, -1.6), (.16, .13, 1.47), .018)

stage = 'Textiles'
for radius, top, mat in [(2.36, .026, 'deep'), (2.29, .03, 'moss'), (2.24, .034, 'paper'),
                          (2.21, .038, 'teal'), (2.06, .042, 'moss'), (2.04, .046, 'teal')]:
    part(mat, (0, top-.012, .64), (2*radius, .024, 2*radius), .006, 'disc')
for i in range(64):
    a = i*pi/32
    part('flax', (2.135*cos(a), .039, .64-2.135*sin(a)), (.079, .006, .018), yaw=a+.45)

stage = 'Joinery'
part('oak', (.775, .992, -3.5), (3.35, .136, 1), .045)
part('oak', (-.4, .992, -2.4), (1, .136, 1.21), .045)
for x, z in [(-.4, -2.31), (2.01, -3.52)]:
    part('deep', (x, .49, z), (.75, .91, .82), .045)
    for y in [.225, .52, .805]:
        part('teal', (x, y, z+.411), (.705, .26, .055), .021)
        part('brass', (x, y+.04, z+.455), (.22, .03, .04), .012)
# Upholstered chair with a five-spoke swivel base.
part('ink', (.91, .3, -2.31), (.095, .49, .095), .01, 'disc')
for i in range(5):
    a = i*2*pi/5
    part('ink', (.91+.18*cos(a), .105, -2.31-.18*sin(a)), (.41, .06, .055), .022, yaw=a)
    part('ink', (.91+.36*cos(a), .055, -2.31-.36*sin(a)), (.105, .11, .105), shape='oval')
part('rust', (.91, .55, -2.31), (.78, .19, .68), .088)
part('rust', (.91, .97, -2.01), (.74, .84, .18), .089)
for x in [.62, 1.2]:
    part('walnut', (x, .83, -1.91), (.055, .74, .055), .02)
    part('brass', (x, 1.14, -1.875), (.04, .04, .02), shape='oval')

stage = 'Library'
part('walnut', (-4.075, 1.23, 1.52), (.08, 2.43, 2.54), .026)
for z in [.25, 2.79]:
    part('oak', (-3.8, 1.23, z), (.67, 2.46, .095), .025)
for i in range(5):
    y = .15+.57*i
    part('oak', (-3.79, y, 1.52), (.7, .087, 2.62), .018)
    if i == 4:
        break
    z = .32
    while z < 2.51:
        width = rng.uniform(.085, .174)
        height = rng.uniform(.32, .47)
        x = rng.uniform(-3.82, -3.71)
        mat = rng.choice(['rust', 'teal', 'paper', 'flax', 'moss', 'ink'])
        part(mat, (x, y+.044+height/2, z+width/2), (.38, height, width), .012)
        part('brass', (x+.19, y+.11, z+width/2), (.009, .014, width*.82))
        z += width+.009

stage = 'Botanicals'
for x, y, z, scale in [(-3.28, 0, -3.29, 1.15), (3.51, 0, -1.6, .95),
                       (-3.8, 2.48, 2.39, .39), (-3.51, 0, 3.51, .67)]:
    def plant(mat, offset, size, shape, yaw=0, tilt=0):
        dx, dy, dz = offset
        part(mat, (x+scale*dx, y+scale*dy, z+scale*dz),
             tuple(v*scale for v in size), 0, shape, yaw, tilt)
    plant('rust', (0, .29, 0), (.67, .58, .67), 'disc')
    plant('glaze', (0, .54, 0), (.71, .11, .71), 'disc')
    plant('walnut', (0, .6, 0), (.62, .025, .62), 'disc')
    for j in range(16):
        a = j*2.4
        angle = .18 + j*.071
        length = rng.uniform(.94, 1.5)
        r = sin(angle)*length*.45
        plant(['pine', 'leaf', 'sage'][j%3], (cos(a)*r, .56+cos(angle)*length*.46, -sin(a)*r),
              (.095, length, .31), 'oval', a, angle)

for (stage, mat), mesh in groups.items():
    data = bpy.data.meshes.new(stage + '_' + mat)
    mesh.normal_update()
    mesh.to_mesh(data)
    mesh.free()
    obj = bpy.data.objects.new(data.name, data)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(paints[mat])
    # Planar UVs in metres along each face's dominant axes.
    uv = data.uv_layers.new()
    for face in data.polygons:
        axis = max(range(3), key=lambda i: abs(face.normal[i]))
        for loop_index in face.loop_indices:
            v = data.vertices[data.loops[loop_index].vertex_index].co
            uv.data[loop_index].uv = tuple(v[i]/2 for i in range(3) if i != axis)

bpy.ops.export_scene.gltf(filepath=str(root/'public/resume/workshop.glb'), export_format='GLB',
                          export_yup=True, export_animations=False)
