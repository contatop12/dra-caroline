"""Utilidades compartilhadas pelos scripts de render (Blender 4.2+ / 5.x)."""
import bpy
import math
import sys


def args():
    """Argumentos depois de `--` na linha de comando do Blender."""
    a = sys.argv
    return a[a.index("--") + 1:] if "--" in a else []


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 160
    scene.cycles.use_denoising = True
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "8"
    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Medium High Contrast"
    except TypeError:
        pass
    use_gpu(scene)
    world = bpy.data.worlds.new("World")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.09, 0.05, 0.06, 1)
    bg.inputs["Strength"].default_value = 0.35
    return scene


def use_gpu(scene):
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for kind in ("OPTIX", "CUDA"):
            try:
                prefs.compute_device_type = kind
                prefs.get_devices()
                devs = [d for d in prefs.devices if d.type == kind]
                if devs:
                    for d in prefs.devices:
                        d.use = d.type == kind
                    scene.cycles.device = "GPU"
                    print("Render device:", kind, [d.name for d in devs])
                    return
            except TypeError:
                continue
    except Exception as e:  # noqa: BLE001
        print("GPU indisponível, usando CPU:", e)
    scene.cycles.device = "CPU"


def hex_rgb(h: str, a: float = 1.0):
    h = h.lstrip("#")
    srgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb]
    return (*lin, a)


def principled(name, color, rough=0.4, metallic=0.0, coat=0.0, subsurface=0.0, sheen=0.0, thin_film=0.0, transmission=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = hex_rgb(color)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metallic
    sets = {
        "Coat Weight": coat,
        "Subsurface Weight": subsurface,
        "Sheen Weight": sheen,
        "Transmission Weight": transmission,
        "Thin Film Thickness": thin_film,
    }
    for k, v in sets.items():
        if k in p.inputs and v:
            p.inputs[k].default_value = v
    if subsurface and "Subsurface Radius" in p.inputs:
        p.inputs["Subsurface Radius"].default_value = (0.9, 0.45, 0.35)
    if coat and "Coat Roughness" in p.inputs:
        p.inputs["Coat Roughness"].default_value = 0.08
    return m


def area_light(name, loc, rot_deg, size, power, color="#FFFFFF"):
    data = bpy.data.lights.new(name, "AREA")
    data.size = size
    data.energy = power
    data.color = hex_rgb(color)[:3]
    obj = bpy.data.objects.new(name, data)
    obj.location = loc
    obj.rotation_euler = [math.radians(r) for r in rot_deg]
    bpy.context.scene.collection.objects.link(obj)
    return obj


def look_at(obj, target):
    from mathutils import Vector
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def camera(loc, target, lens=70, res=(1200, 1500)):
    cam_data = bpy.data.cameras.new("Camera")
    cam_data.lens = lens
    cam = bpy.data.objects.new("Camera", cam_data)
    bpy.context.scene.collection.objects.link(cam)
    cam.location = loc
    look_at(cam, target)
    scene = bpy.context.scene
    scene.camera = cam
    scene.render.resolution_x, scene.render.resolution_y = res
    scene.render.resolution_percentage = 100
    return cam


def render(path):
    scene = bpy.context.scene
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("Render salvo em", path)
