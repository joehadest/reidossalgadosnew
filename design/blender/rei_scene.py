"""
Rei dos Salgados - cena 3D procedural ("Royal Noir").

Gera os renders usados no site: hero desktop/mobile, coroa e coxinha isoladas.

Uso (Blender 5.x):
  blender -b --factory-startup --python design/blender/rei_scene.py -- \
      --out design/blender/renders --shots hero_desktop,hero_mobile,crown,coxinha \
      --samples 512 [--scale 1.0] [--save-blend]

Depois rode `node design/blender/postprocess.mjs` para gerar os .webp em public/.
"""

import bpy
import bmesh
import math
import os
import random
import sys
from mathutils import Vector, noise

# --------------------------------------------------------------------------- args

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def arg(name, default=None):
    if name in argv:
        return argv[argv.index(name) + 1]
    return default


OUT = os.path.abspath(arg("--out", "design/blender/renders"))
SHOTS = arg("--shots", "hero_desktop").split(",")
SAMPLES = int(arg("--samples", "256"))
SCALE = float(arg("--scale", "1.0"))
SAVE_BLEND = "--save-blend" in argv
os.makedirs(OUT, exist_ok=True)

random.seed(7)

# --------------------------------------------------------------------------- utils

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
col = scene.collection


def link(obj):
    col.objects.link(obj)
    return obj


def mesh_obj(name, bm):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    return link(bpy.data.objects.new(name, me))


def new_mat(name):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    return m, m.node_tree.nodes, m.node_tree.links


def bsdf_of(nodes):
    return nodes["Principled BSDF"]


def look_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


# --------------------------------------------------------------------------- materials


def mat_gold():
    m, n, l = new_mat("Gold")
    b = bsdf_of(n)
    b.inputs["Base Color"].default_value = (1.0, 0.72, 0.30, 1)
    b.inputs["Metallic"].default_value = 1.0
    # micro variacao de rugosidade (ouro polido, levemente "usado")
    tc = n.new("ShaderNodeTexCoord")
    nz = n.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 180
    nz.inputs["Detail"].default_value = 6
    mr = n.new("ShaderNodeMapRange")
    mr.inputs["To Min"].default_value = 0.10
    mr.inputs["To Max"].default_value = 0.24
    l.new(tc.outputs["Object"], nz.inputs["Vector"])
    l.new(nz.outputs["Fac"], mr.inputs["Value"])
    l.new(mr.outputs["Result"], b.inputs["Roughness"])
    bump = n.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.04
    l.new(nz.outputs["Fac"], bump.inputs["Height"])
    l.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m


def mat_gem(color, ior=1.76):
    m, n, l = new_mat("Gem")
    b = bsdf_of(n)
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Transmission Weight"].default_value = 1.0
    b.inputs["Roughness"].default_value = 0.0
    b.inputs["IOR"].default_value = ior
    return m


def mat_coxinha():
    """Massa empanada frita: crosta de farinha de rosca dourada, oleosa."""
    m, n, l = new_mat("Coxinha")
    b = bsdf_of(n)
    tc = n.new("ShaderNodeTexCoord")

    # Grumos de farinha de rosca (voronoi) + ruido fino
    vor = n.new("ShaderNodeTexVoronoi")
    vor.inputs["Scale"].default_value = 70
    vor.inputs["Randomness"].default_value = 1.0
    l.new(tc.outputs["Object"], vor.inputs["Vector"])
    fine = n.new("ShaderNodeTexNoise")
    fine.inputs["Scale"].default_value = 260
    fine.inputs["Detail"].default_value = 8
    fine.inputs["Roughness"].default_value = 0.7
    l.new(tc.outputs["Object"], fine.inputs["Vector"])
    big = n.new("ShaderNodeTexNoise")
    big.inputs["Scale"].default_value = 6
    big.inputs["Detail"].default_value = 4
    l.new(tc.outputs["Object"], big.inputs["Vector"])

    # Altura combinada
    inv = n.new("ShaderNodeMath")
    inv.operation = "SUBTRACT"
    inv.inputs[0].default_value = 1.0
    l.new(vor.outputs["Distance"], inv.inputs[1])
    h = n.new("ShaderNodeMath")
    h.operation = "MULTIPLY_ADD"
    h.inputs[1].default_value = 0.35
    l.new(fine.outputs["Fac"], h.inputs[0])
    l.new(inv.outputs["Value"], h.inputs[2])

    bump = n.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.55
    bump.inputs["Distance"].default_value = 0.004
    l.new(h.outputs["Value"], bump.inputs["Height"])
    l.new(bump.outputs["Normal"], b.inputs["Normal"])

    # Cor: dourado-ambar com variacao de fritura, frestas mais escuras
    ramp = n.new("ShaderNodeValToRGB")
    cr = ramp.color_ramp
    cr.elements[0].position = 0.25
    cr.elements[0].color = (0.20, 0.05, 0.004, 1)
    cr.elements[1].position = 0.85
    cr.elements[1].color = (0.90, 0.38, 0.03, 1)
    mid = cr.elements.new(0.55)
    mid.color = (0.52, 0.15, 0.008, 1)
    mix = n.new("ShaderNodeMath")
    mix.operation = "MULTIPLY_ADD"
    mix.inputs[1].default_value = 0.55
    l.new(big.outputs["Fac"], mix.inputs[0])
    l.new(h.outputs["Value"], mix.inputs[2])
    mix2 = n.new("ShaderNodeMath")
    mix2.operation = "MULTIPLY"
    mix2.inputs[1].default_value = 0.72
    l.new(mix.outputs["Value"], mix2.inputs[0])
    l.new(mix2.outputs["Value"], ramp.inputs["Fac"])

    ao = n.new("ShaderNodeAmbientOcclusion")
    ao.inputs["Distance"].default_value = 0.02
    mulc = n.new("ShaderNodeMix")
    mulc.data_type = "RGBA"
    mulc.blend_type = "MULTIPLY"
    mulc.inputs["Factor"].default_value = 1.0
    l.new(ramp.outputs["Color"], mulc.inputs[6])
    l.new(ao.outputs["Color"], mulc.inputs[7])
    l.new(mulc.outputs[2], b.inputs["Base Color"])

    b.inputs["Roughness"].default_value = 0.55
    b.inputs["Subsurface Weight"].default_value = 0.05
    b.inputs["Subsurface Radius"].default_value = (1.0, 0.45, 0.2)
    b.inputs["Subsurface Scale"].default_value = 0.01
    # brilho de oleo
    b.inputs["Coat Weight"].default_value = 0.07
    b.inputs["Specular IOR Level"].default_value = 0.16
    b.inputs["Coat Roughness"].default_value = 0.28
    return m


def mat_marble():
    m, n, l = new_mat("BlackMarble")
    b = bsdf_of(n)
    tc = n.new("ShaderNodeTexCoord")
    nz = n.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 1.6
    nz.inputs["Detail"].default_value = 12
    nz.inputs["Roughness"].default_value = 0.62
    nz.inputs["Distortion"].default_value = 1.4
    l.new(tc.outputs["Object"], nz.inputs["Vector"])
    ramp = n.new("ShaderNodeValToRGB")
    cr = ramp.color_ramp
    cr.elements[0].position = 0.488
    cr.elements[0].color = (0, 0, 0, 1)
    cr.elements[1].position = 0.512
    cr.elements[1].color = (0, 0, 0, 1)
    v = cr.elements.new(0.5)
    v.color = (1, 1, 1, 1)
    l.new(nz.outputs["Fac"], ramp.inputs["Fac"])
    mix = n.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.inputs[6].default_value = (0.010, 0.009, 0.008, 1)
    mix.inputs[7].default_value = (0.42, 0.28, 0.10, 1)
    l.new(ramp.outputs["Color"], mix.inputs["Factor"])
    l.new(mix.outputs[2], b.inputs["Base Color"])
    rr = n.new("ShaderNodeMapRange")
    rr.inputs["To Min"].default_value = 0.16
    rr.inputs["To Max"].default_value = 0.06
    l.new(ramp.outputs["Color"], rr.inputs["Value"])
    l.new(rr.outputs["Result"], b.inputs["Roughness"])
    mt = n.new("ShaderNodeMapRange")
    mt.inputs["To Min"].default_value = 0.0
    mt.inputs["To Max"].default_value = 0.85
    l.new(ramp.outputs["Color"], mt.inputs["Value"])
    l.new(mt.outputs["Result"], b.inputs["Metallic"])
    return m


def mat_floor():
    m, n, l = new_mat("Floor")
    b = bsdf_of(n)
    b.inputs["Base Color"].default_value = (0.006, 0.0055, 0.005, 1)
    tc = n.new("ShaderNodeTexCoord")
    nz = n.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 3
    l.new(tc.outputs["Object"], nz.inputs["Vector"])
    mr = n.new("ShaderNodeMapRange")
    mr.inputs["To Min"].default_value = 0.22
    mr.inputs["To Max"].default_value = 0.42
    l.new(nz.outputs["Fac"], mr.inputs["Value"])
    l.new(mr.outputs["Result"], b.inputs["Roughness"])
    return m


def mat_backdrop():
    m, n, l = new_mat("Backdrop")
    b = bsdf_of(n)
    b.inputs["Base Color"].default_value = (0.018, 0.015, 0.012, 1)
    b.inputs["Roughness"].default_value = 0.9
    return m


def mat_fleck(emit):
    m, n, l = new_mat("Fleck")
    b = bsdf_of(n)
    b.inputs["Base Color"].default_value = (1.0, 0.75, 0.32, 1)
    b.inputs["Metallic"].default_value = 1.0
    b.inputs["Roughness"].default_value = 0.2
    if emit:
        b.inputs["Emission Color"].default_value = (1.0, 0.70, 0.30, 1)
        b.inputs["Emission Strength"].default_value = emit
    return m


GOLD = mat_gold()
RUBY = mat_gem((0.55, 0.01, 0.03))
DIAMOND = mat_gem((1, 1, 1), 2.42)
COXINHA = mat_coxinha()
MARBLE = mat_marble()

# --------------------------------------------------------------------------- coxinha

TIP_M = 1.35


def coxinha_profile(phi):
    """phi: 0 (ponta) .. pi (base). Retorna (z_norm 0..1, r_norm)."""
    r = math.sin(phi) * math.sin(phi / 2) ** TIP_M
    z = (math.cos(phi) + 1) / 2
    return z, r


_RMAX = max(coxinha_profile(i / 2000 * math.pi)[1] for i in range(2001))


def coxinha_r_at(z_target, H, W):
    """Raio da coxinha na metade superior para altura z (sem ruido)."""
    best = None
    for i in range(1, 2000):
        phi = i / 2000 * math.pi
        z, r = coxinha_profile(phi)
        z = flatten_z(z)
        if abs(z * H - z_target) < 0.002 and phi < 2.1:
            best = r / _RMAX * W
    return best


def coxinha_seat(radius, H, W):
    """Altura em que o raio (metade superior) vale `radius`."""
    for i in range(1, 2000):
        phi = i / 2000 * math.pi
        z, r = coxinha_profile(phi)
        if r / _RMAX * W >= radius:
            return flatten_z(z) * H
    return H * 0.5


FLAT = 0.08


def flatten_z(z):
    if z < FLAT:
        z = FLAT - (FLAT - z) * 0.35
    return z - FLAT * 0.65


def make_coxinha(name, H=1.0, W=0.37, lean=0.04, seed=0, segs=192, rings=160):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=1.0)
    off = Vector((seed * 13.1, seed * 7.3, seed * 3.7))
    for v in bm.verts:
        x, y, zc = v.co
        phi = math.acos(max(-1, min(1, zc)))
        th = math.atan2(y, x)
        z, r = coxinha_profile(phi)
        z = flatten_z(z)
        r = r / _RMAX * W
        p = Vector((r * math.cos(th), r * math.sin(th), z * H))
        # forma "feita a mao": ondulacao suave
        n_low = noise.noise(p * 2.2 + off) * 0.012 * min(1.0, r / (W * 0.3))
        # grumos de farinha de rosca
        n_crumb = noise.noise(p * 26 + off, noise_basis="VORONOI_F1")
        n_crumb2 = noise.noise(p * 61 + off * 2, noise_basis="VORONOI_F1")
        n_crumb = -(n_crumb) * 0.0065 - n_crumb2 * 0.0035
        n_hi = noise.noise(p * 90 + off) * 0.0018
        radial = Vector((math.cos(th), math.sin(th), 0))
        p += radial * (n_low + n_crumb + n_hi) * (1.0 if r > 1e-4 else 0)
        # ponta levemente curvada
        p.x += lean * (z ** 3)
        v.co = p
    obj = mesh_obj(name, bm)
    obj.data.materials.append(COXINHA)
    return obj


# --------------------------------------------------------------------------- coroa


def make_crown(R=0.265, hb=0.095, hs=0.11, N=8, flare=0.16, seg=480, rows=28):
    parts = []
    bm = bmesh.new()
    grid = []

    def top_h(th):
        u = (th * N / (2 * math.pi)) % 1.0
        tri = 1 - abs(u - 0.5) * 2
        small = max(0.0, 1 - abs(u - 0.0) * 8) + max(0.0, 1 - abs(u - 1.0) * 8)
        return hb + hs * tri ** 2.4 + 0.022 * small ** 2

    for i in range(seg):
        th = 2 * math.pi * i / seg
        top = top_h(th)
        c = []
        for j in range(rows + 1):
            z = top * j / rows
            r = R + flare * z
            c.append(bm.verts.new((r * math.cos(th), r * math.sin(th), z)))
        grid.append(c)
    for i in range(seg):
        a, b = grid[i], grid[(i + 1) % seg]
        for j in range(rows):
            bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    band = mesh_obj("CrownBand", bm)
    sol = band.modifiers.new("solid", "SOLIDIFY")
    sol.thickness = 0.011
    sol.offset = -1
    sub = band.modifiers.new("sub", "SUBSURF")
    sub.levels = sub.render_levels = 2
    band.data.materials.append(GOLD)
    parts.append(band)

    def r_at(z):
        return R + flare * z

    # aros
    for z, minor, name in ((0.006, 0.0105, "RimLow"), (hb * 0.78, 0.0055, "RimMid")):
        bpy.ops.mesh.primitive_torus_add(
            major_radius=r_at(z) + 0.002, minor_radius=minor,
            major_segments=256, minor_segments=24, location=(0, 0, z))
        t = bpy.context.active_object
        t.name = name
        t.data.materials.append(GOLD)
        bpy.ops.object.shade_smooth()
        parts.append(t)

    # perolas na base
    nb = 72
    for k in range(nb):
        th = 2 * math.pi * k / nb
        z = 0.026
        rr = r_at(z) + 0.004
        bpy.ops.mesh.primitive_uv_sphere_add(
            radius=0.0055, segments=16, ring_count=10,
            location=(rr * math.cos(th), rr * math.sin(th), z))
        s = bpy.context.active_object
        s.data.materials.append(GOLD)
        bpy.ops.object.shade_smooth()
        parts.append(s)

    # esferas nas pontas e pedras na faixa
    for k in range(N):
        th = 2 * math.pi * (k + 0.5) / N
        top = top_h(th)
        rr = r_at(top)
        bpy.ops.mesh.primitive_uv_sphere_add(
            radius=0.0165, segments=32, ring_count=16,
            location=(rr * math.cos(th), rr * math.sin(th), top + 0.012))
        s = bpy.context.active_object
        s.data.materials.append(GOLD)
        bpy.ops.object.shade_smooth()
        parts.append(s)

        zg = hb * 0.43
        rg = r_at(zg)
        # bezel
        bpy.ops.mesh.primitive_torus_add(
            major_radius=0.021, minor_radius=0.0042, major_segments=48, minor_segments=12,
            location=(rg * math.cos(th), rg * math.sin(th), zg),
            rotation=(0, math.pi / 2 - math.atan(flare), th))
        bz = bpy.context.active_object
        bz.scale = (1.0, 1.25, 1.0)
        bz.data.materials.append(GOLD)
        bpy.ops.object.shade_smooth()
        parts.append(bz)
        # rubi cabochao
        bpy.ops.mesh.primitive_uv_sphere_add(
            radius=0.019, segments=48, ring_count=24,
            location=(rg * math.cos(th), rg * math.sin(th), zg),
            rotation=(0, 0, th))
        g = bpy.context.active_object
        g.scale = (0.55, 0.95, 1.2)
        g.data.materials.append(RUBY)
        bpy.ops.object.shade_smooth()
        parts.append(g)

        # diamante entre as pontas
        th2 = 2 * math.pi * k / N
        rd = r_at(zg)
        bpy.ops.mesh.primitive_ico_sphere_add(
            radius=0.0095, subdivisions=1,
            location=(rd * math.cos(th2), rd * math.sin(th2), zg),
            rotation=(0, 0, th2))
        d = bpy.context.active_object
        d.scale = (0.6, 1, 1)
        d.data.materials.append(DIAMOND)
        parts.append(d)

    root = bpy.data.objects.new("Crown", None)
    link(root)
    for p in parts:
        p.parent = root
    return root


# --------------------------------------------------------------------------- cena

def build():
    # mundo quase preto, levemente quente
    world = bpy.data.worlds.new("World")
    scene.world = world
    try:
        world.use_nodes = True
    except Exception:
        pass
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.004, 0.0035, 0.003, 1)
    bg.inputs["Strength"].default_value = 1.0

    objs = {}

    # chao espelhado escuro
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0))
    floor = bpy.context.active_object
    floor.name = "Floor"
    floor.data.materials.append(mat_floor())
    objs["floor"] = floor

    # fundo
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 9, 6), rotation=(math.pi / 2, 0, 0))
    back = bpy.context.active_object
    back.name = "Backdrop"
    back.data.materials.append(mat_backdrop())
    objs["backdrop"] = back

    # pedestal de marmore negro com friso dourado
    PH = 0.14
    bpy.ops.mesh.primitive_cylinder_add(vertices=256, radius=0.78, depth=PH, location=(0, 0, PH / 2))
    ped = bpy.context.active_object
    ped.name = "Pedestal"
    bv = ped.modifiers.new("bevel", "BEVEL")
    bv.width = 0.012
    bv.segments = 4
    bv.limit_method = "ANGLE"
    ped.data.materials.append(MARBLE)
    bpy.ops.object.shade_smooth()
    objs["pedestal"] = ped
    bpy.ops.mesh.primitive_torus_add(major_radius=0.781, minor_radius=0.006, major_segments=512,
                                     minor_segments=16, location=(0, 0, PH - 0.018))
    ring = bpy.context.active_object
    ring.name = "PedestalRing"
    ring.data.materials.append(GOLD)
    bpy.ops.object.shade_smooth()
    objs["ped_ring"] = ring

    # coxinha rei
    H, W = 1.0, 0.35
    king = make_coxinha("KingCoxinha", H=H, W=W, lean=0.035, seed=1)
    king.location = (0, 0, PH - 0.004)
    king.rotation_euler = (0, 0, math.radians(20))
    objs["king"] = king

    crown = make_crown()
    seat = coxinha_seat(0.265 + 0.004, H, W)
    crown.location = (0.0 + 0.035 * (seat / H) ** 3, 0, PH + seat - 0.01)
    crown.rotation_euler = (math.radians(-9), math.radians(7), math.radians(8))
    objs["crown"] = crown

    # coxinhas da "corte" (fora de foco, atras e a direita do rei)
    court = []
    spec = [
        ("Court1", 0.86, 0.32, -0.05, 2, (0.95, 1.35, 0), (0, 0, -30)),
        ("Court2", 0.80, 0.31, 0.06, 3, (1.55, 0.55, 0.30), (-78, 0, 64)),
        ("Court3", 0.82, 0.31, 0.02, 4, (2.05, 2.7, 0), (0, 0, 10)),
        ("Court4", 0.84, 0.32, -0.03, 5, (-1.25, 2.6, 0), (0, 0, 40)),
    ]
    for name, h, w, lean, seed, loc, rot in spec:
        c = make_coxinha(name, H=h, W=w, lean=lean, seed=seed, segs=128, rings=110)
        c.location = loc
        c.rotation_euler = tuple(math.radians(a) for a in rot)
        court.append(c)
    objs["court"] = court

    # migalhas no pedestal e no chao
    crumbs = []
    crumb_mat = COXINHA
    for i in range(70):
        a = random.uniform(0, 2 * math.pi)
        on_ped = i < 26
        rr = random.uniform(0.42, 0.72) if on_ped else random.uniform(0.85, 1.5)
        z = PH if on_ped else 0.0
        if not on_ped and math.sin(a) < -0.6:
            continue
        s = random.uniform(0.006, 0.016)
        bpy.ops.mesh.primitive_ico_sphere_add(
            radius=s, subdivisions=2,
            location=(rr * math.cos(a), rr * math.sin(a), z + s * 0.5),
            rotation=(random.random() * 6, random.random() * 6, random.random() * 6))
        c = bpy.context.active_object
        c.scale = (1, random.uniform(0.5, 1), random.uniform(0.5, 0.9))
        c.data.materials.append(crumb_mat)
        crumbs.append(c)
    objs["crumbs"] = crumbs

    # particulas de ouro flutuando (bokeh)
    flecks = []
    m_dim = mat_fleck(0)
    m_glow = mat_fleck(4.0)
    m_glow_soft = mat_fleck(1.2)
    # poucas particulas: algumas perto da camera (bokeh grande) e algumas ao fundo
    for i in range(70):
        if i < 22:
            p = Vector((random.uniform(-1.6, 2.2), random.uniform(-3.6, -2.2), random.uniform(0.3, 1.8)))
        else:
            p = Vector((random.uniform(-3.0, 3.2), random.uniform(1.2, 4.5), random.uniform(0.4, 2.8)))
        s = random.uniform(0.004, 0.011)
        bpy.ops.mesh.primitive_ico_sphere_add(radius=s, subdivisions=1, location=p)
        f = bpy.context.active_object
        f.data.materials.append(random.choice([m_dim, m_glow, m_glow_soft]))
        flecks.append(f)
    objs["flecks"] = flecks

    # ---------------------------------------------------------------- luzes
    def area(name, loc, target, size, power, color, shape="RECTANGLE", size_y=None):
        ld = bpy.data.lights.new(name, "AREA")
        ld.shape = shape
        ld.size = size
        if size_y:
            ld.size_y = size_y
        ld.energy = power
        ld.color = color
        o = link(bpy.data.objects.new(name, ld))
        o.location = loc
        look_at(o, target)
        return o

    warm = (1.0, 0.80, 0.58)
    gold = (1.0, 0.68, 0.32)
    lights = [
        area("Key", (-2.4, -2.0, 3.1), (0, 0, 0.6), 1.2, 170, warm),
        area("RimL", (-1.9, 2.3, 1.9), (0, 0, 0.7), 0.5, 420, gold, "RECTANGLE", 2.4),
        area("RimR", (2.2, 2.0, 2.2), (0, 0, 0.8), 0.5, 520, gold, "RECTANGLE", 2.4),
        area("Top", (0.2, 0.3, 3.4), (0, 0, 0.9), 0.7, 110, warm, "DISK"),
        area("Fill", (2.8, -3.0, 1.2), (0, 0, 0.6), 3.0, 25, (1.0, 0.92, 0.85)),
        # cartao de rebatimento: da o que a coroa refletir de frente
        area("Card", (0.4, -6.5, 2.6), (0, 0, 0.9), 4.0, 90, warm, "RECTANGLE", 1.2),
    ]
    # halo no fundo
    sd = bpy.data.lights.new("Halo", "SPOT")
    sd.energy = 3800
    sd.spot_size = math.radians(38)
    sd.spot_blend = 1.0
    sd.color = gold
    sd.shadow_soft_size = 0.4
    halo = link(bpy.data.objects.new("Halo", sd))
    halo.location = (0.0, 1.0, 3.0)
    look_at(halo, (-0.8, 9, 1.9))
    lights.append(halo)
    # o cartao so aparece em reflexos (ouro), sem iluminar difuso
    card = [o for o in lights if o.name == "Card"][0]
    card.visible_diffuse = False
    card.visible_transmission = False
    card.visible_volume_scatter = False
    # light linking: o cartao ilumina somente a coroa
    crown_coll = bpy.data.collections.new("CrownOnly")
    for ch in objs["crown"].children:
        crown_coll.objects.link(ch)
    card.light_linking.receiver_collection = crown_coll
    objs["lights"] = lights
    objs["halo"] = halo

    # ---------------------------------------------------------------- camera
    cd = bpy.data.cameras.new("Cam")
    cam = link(bpy.data.objects.new("Cam", cd))
    scene.camera = cam
    objs["cam"] = cam
    return objs


def setup_render():
    r = scene.render
    r.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for t in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = t
            prefs.get_devices()
            for d in prefs.devices:
                d.use = d.type == t
            scene.cycles.device = "GPU"
            break
        except Exception:
            continue
    scene.cycles.samples = SAMPLES
    scene.cycles.use_denoising = True
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.max_bounces = 12
    scene.cycles.glossy_bounces = 6
    scene.cycles.transmission_bounces = 12
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False
    scene.cycles.blur_glossy = 1.0
    scene.view_settings.view_transform = "AgX"
    for look in ("AgX - Punchy", "Punchy", "AgX - Medium High Contrast"):
        try:
            scene.view_settings.look = look
            break
        except Exception:
            pass
    scene.view_settings.exposure = 0.0
    print("LOOK", scene.view_settings.look, flush=True)
    r.image_settings.file_format = "PNG"
    r.image_settings.color_depth = "16"
    r.image_settings.color_mode = "RGBA"
    r.resolution_percentage = 100


def set_visible(objs, keys_hidden):
    for k, v in objs.items():
        items = v if isinstance(v, list) else [v]
        for o in items:
            if o.type == "CAMERA":
                continue
            hide = k in keys_hidden
            o.hide_render = hide
            for ch in o.children:
                ch.hide_render = hide


def cam_setup(cam, loc, target, lens, fstop, focus_obj_dist=None, shift=(0, 0)):
    cam.location = loc
    look_at(cam, target)
    cd = cam.data
    cd.lens = lens
    cd.sensor_width = 36
    cd.shift_x, cd.shift_y = shift
    cd.dof.use_dof = fstop is not None
    if fstop:
        cd.dof.aperture_fstop = fstop
        cd.dof.aperture_blades = 7
        cd.dof.aperture_rotation = math.radians(12)
        cd.dof.focus_distance = focus_obj_dist or (Vector(target) - Vector(loc)).length


def render(path, w, h, transparent=False):
    scene.render.resolution_x = int(w * SCALE)
    scene.render.resolution_y = int(h * SCALE)
    scene.render.film_transparent = transparent
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("RENDERED", path, flush=True)


objs = build()
setup_render()
cam = objs["cam"]
FOCUS_PT = Vector((0, 0, 0.72))

for shot in SHOTS:
    if shot == "hero_desktop":
        set_visible(objs, set())
        loc = Vector((0.55, -5.4, 0.95))
        cam_setup(cam, loc, (0.0, 0, 0.66), 58, 1.6,
                  focus_obj_dist=(FOCUS_PT - loc).length - 0.25, shift=(-0.22, 0.0))
        render(os.path.join(OUT, "hero_desktop.png"), 2560, 1440)
    elif shot == "hero_mobile":
        set_visible(objs, set())
        loc = Vector((0.3, -5.2, 1.05))
        cam_setup(cam, loc, (0.0, 0, 0.66), 64, 1.8,
                  focus_obj_dist=(FOCUS_PT - loc).length - 0.25, shift=(0.0, -0.13))
        render(os.path.join(OUT, "hero_mobile.png"), 1080, 1920)
    elif shot == "crown":
        set_visible(objs, {"floor", "backdrop", "pedestal", "ped_ring", "king", "court", "crumbs", "flecks", "halo"})
        c = objs["crown"]
        saved = (c.location.copy(), c.rotation_euler.copy())
        c.location = (0, 0, 0)
        c.rotation_euler = (math.radians(-6), math.radians(4), math.radians(8))
        loc = Vector((0.0, -1.55, 0.62))
        cam_setup(cam, loc, (0, 0, 0.085), 85, None)
        render(os.path.join(OUT, "crown.png"), 1400, 1400, transparent=True)
        c.location, c.rotation_euler = saved
    elif shot == "coxinha":
        set_visible(objs, {"floor", "backdrop", "pedestal", "ped_ring", "court", "crumbs", "flecks", "halo"})
        k = objs["king"]
        saved = k.location.copy()
        dz = -k.location.z
        k.location.z = 0
        cr = objs["crown"]
        cr.location.z += dz
        loc = Vector((0.4, -3.3, 1.0))
        cam_setup(cam, loc, (0, 0, 0.6), 85, None)
        render(os.path.join(OUT, "coxinha.png"), 1200, 1500, transparent=True)
        k.location = saved
        cr.location.z -= dz
    elif shot.startswith("banner_"):
        # Banners 3:1 das paginas do painel: assunto no terco direito, esquerda escura para o texto
        set_visible(objs, set())
        crown_c = objs["crown"].location.copy() + Vector((0, 0, 0.08))
        cr = objs["crown"]
        k = objs["king"]
        saved_crown = (cr.location.copy(), cr.rotation_euler.copy())
        name = shot[len("banner_"):]
        king_pt = Vector((0, 0, 0.62))
        if name == "crown":
            loc = crown_c + Vector((0.5, -2.3, 0.25))
            cam_setup(cam, loc, crown_c, 85, 1.6, shift=(-0.2, 0.0))
        elif name == "crown34":
            loc = crown_c + Vector((-1.25, -1.85, 0.45))
            cam_setup(cam, loc, crown_c, 85, 1.6, shift=(-0.2, 0.0))
        elif name == "court":
            loc = Vector((-1.6, -3.6, 0.6))
            c1 = Vector((0.95, 1.35, 0.4))
            cam_setup(cam, loc, (0.9, 1.0, 0.45), 55, 2.0,
                      focus_obj_dist=(c1 - loc).length, shift=(-0.14, 0.0))
        elif name == "top":
            loc = Vector((0.25, -1.75, 3.0))
            cam_setup(cam, loc, (0.0, 0.0, 0.5), 45, 2.8, shift=(-0.2, 0.0))
        elif name == "pedestal":
            loc = Vector((1.6, -3.4, 0.18))
            cam_setup(cam, loc, (0.0, 0.0, 0.35), 60, 1.8, shift=(-0.2, 0.08))
        elif name == "hero2":
            loc = Vector((-1.2, -5.0, 0.75))
            cam_setup(cam, loc, king_pt, 62, 1.6,
                      focus_obj_dist=(king_pt - loc).length - 0.3, shift=(-0.22, 0.0))
        elif name == "low":
            loc = Vector((0.3, -4.2, 0.08))
            cam_setup(cam, loc, (0.0, 0.0, 0.5), 40, 2.0,
                      focus_obj_dist=(king_pt - loc).length - 0.3, shift=(-0.2, 0.1))
        elif name == "profile":
            loc = Vector((-3.6, -1.3, 0.95))
            cam_setup(cam, loc, (0.0, 0.0, 0.7), 85, 1.6, shift=(-0.2, 0.0))
        elif name == "throne":
            # a coroa sozinha sobre o pedestal
            k.hide_render = True
            cr.location = (0.0, 0.0, 0.14)
            cr.rotation_euler = (0.0, 0.0, math.radians(18))
            loc = Vector((0.35, -2.4, 0.62))
            cam_setup(cam, loc, (0.0, 0.0, 0.2), 70, 1.8, shift=(-0.24, 0.0))
        render(os.path.join(OUT, f"banner_{name}.png"), 2400, 800)
        cr.location, cr.rotation_euler = saved_crown
        k.hide_render = False

    elif shot in ("anim_intro", "anim_outro"):
        # Animacoes do video de apresentacao: camera em movimento + particulas flutuando
        set_visible(objs, set())
        scene.render.use_persistent_data = True
        frames = 150 if shot == "anim_intro" else 120
        out_dir = os.path.join(OUT, shot)
        os.makedirs(out_dir, exist_ok=True)
        flecks = objs["flecks"]
        base = [f.location.copy() for f in flecks]
        speed = [random.uniform(0.6, 1.4) for _ in flecks]
        cr = objs["crown"]
        k = objs["king"]
        saved_crown = (cr.location.copy(), cr.rotation_euler.copy())
        if shot == "anim_outro":
            k.hide_render = True
            cr.location = (0.0, 0.0, 0.14)
            cr.rotation_euler = (0.0, 0.0, math.radians(18))
        for fr in range(frames):
            t = fr / (frames - 1)
            e = t * t * (3 - 2 * t)  # smoothstep
            for f, b, sp in zip(flecks, base, speed):
                f.location = b + Vector((0.04 * math.sin(fr * 0.03 * sp + b.x), 0.0, 0.0022 * fr * sp))
            if shot == "anim_intro":
                ang = math.radians(28 - 30 * e)
                rad = 6.3 - 1.2 * e
                loc = Vector((rad * math.sin(ang), -rad * math.cos(ang), 1.35 - 0.38 * e))
                cam_setup(cam, loc, (0.0, 0, 0.66), 55, 1.8,
                          focus_obj_dist=(FOCUS_PT - loc).length - 0.25, shift=(-0.16, 0.0))
            else:
                loc = Vector((0.75 - 0.4 * e, -3.3 + 0.75 * e, 0.85 - 0.2 * e))
                cam_setup(cam, loc, (0.0, 0.0, 0.2), 60, 1.8, shift=(-0.18, 0.0))
            render(os.path.join(out_dir, f"{fr:04d}.png"), 1920, 1080)
        for f, b in zip(flecks, base):
            f.location = b
        cr.location, cr.rotation_euler = saved_crown
        k.hide_render = False

if SAVE_BLEND:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "rei_scene.blend"))
