"""Original local observatory establishing shots. Run inside Blender 4.2.
Blender -b --factory-startup -t 4 -P tools/stem/institute-shots.py --
    satellite OUTPUT --frames 1,48,96
A frame range is 1-96. Rendered images and blend files are production inputs
outside the game directory. Rendering to a non-empty folder is disallowed.
"""
import argparse
import math as M
from pathlib import Path
import random
import sys
import bpy
from mathutils import Vector as V, Matrix

parser = argparse.ArgumentParser()
parser.add_argument('shot', choices=['satellite', 'binary', 'fringes'])
parser.add_argument('output', type=Path)
parser.add_argument('--frames', default='all')
parser.add_argument('--samples', type=int, default=12)
parser.add_argument('--scale', type=int, default=100)
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
folder = args.output.resolve()
folder.mkdir(exist_ok=True, parents=True)
if list(folder.iterdir()):
    raise RuntimeError('Output folder must be empty')
R = random.Random(52025)
S = bpy.data.scenes.new('Genesis / '+args.shot)
bpy.context.window.scene = S
S.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
if sys.platform == 'darwin':
    prefs.compute_device_type = 'METAL'
    prefs.refresh_devices()
    if any(d.type == 'METAL' for d in prefs.devices):
        S.cycles.device = 'GPU'
        for d in prefs.devices:
            d.use = (d.type == 'METAL')
S.cycles.samples = args.samples
S.cycles.use_denoising = True
S.cycles.use_adaptive_sampling = True
S.cycles.adaptive_threshold = .06
S.cycles.max_bounces = 4
S.cycles.transparent_max_bounces = 3
S.cycles.sample_clamp_indirect = 3
S.cycles.seed = 57
S.cycles.use_animated_seed = False
S.render.use_persistent_data = True
S.render.image_settings.file_format = 'PNG'
S.render.resolution_x = 1280
S.render.resolution_y = 720
S.render.resolution_percentage = args.scale
S.render.fps = 24
S.render.use_overwrite = False
S.frame_start, S.frame_end = 1, 96
S.view_settings.view_transform = 'AgX'
S.view_settings.look = 'AgX - Medium High Contrast'
S.world = bpy.data.worlds.new('Night')
S.world.color = (.002, .005, .016)
O = V((0, 0, 0))
X, Y, Z = (V(v) for v in ((1,0,0),(0,1,0),(0,0,1)))
pi = M.pi
def aim(obj, delta):
    obj.rotation_euler = V(delta).to_track_quat('-Z','Y').to_euler()
def node(mat, kind):
    return mat.node_tree.nodes.new('ShaderNode'+kind)
def link(mat, out, inp):
    mat.node_tree.links.new(out, inp)
def surface(mat):
    return mat.node_tree.nodes['Principled BSDF']
def metal(name, rgb, amount=.8, rough=.29, scale=0, relief=.02, glow=0):
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    bs=surface(mat)
    bs.inputs['Base Color'].default_value=(*rgb,1)
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Metallic'].default_value=amount
    if glow:
        bs.inputs['Emission Color'].default_value=(*rgb,1)
        bs.inputs['Emission Strength'].default_value=glow
    if scale:
        tex=node(mat,'TexNoise')
        tex.inputs['Scale'].default_value=scale
        tex.inputs['Roughness'].default_value=.54
        bump=node(mat,'Bump')
        bump.inputs['Strength'].default_value=.68
        bump.inputs['Distance'].default_value=relief
        link(mat,tex.outputs['Fac'],bump.inputs['Height'])
        link(mat,bump.outputs[0],bs.inputs['Normal'])
    return mat
def piece(obj,mat,bevel=0):
    obj.data.materials.append(mat)
    if bevel:
        m=obj.modifiers.new('Rolled edge','BEVEL')
        m.width=bevel
        m.segments=3
        m.harden_normals=True
        m.limit_method='ANGLE'
        obj.modifiers.new('Weighted panel normals','WEIGHTED_NORMAL').keep_sharp=True
    return obj
def box(p, dims, mat, bevel=0, tilt=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p)
    obj=bpy.context.object
    obj.data.transform(Matrix.Diagonal((*dims,1)))
    obj.rotation_euler[2]=tilt
    return piece(obj,mat,bevel)
def rod(a,b,r,mat,n=36,bevel=0):
    a,b=V(a),V(b)
    axis=b-a
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=axis.length,location=(a+b)/2)
    obj=bpy.context.object
    obj.rotation_euler=axis.to_track_quat('Z','Y').to_euler()
    for f in obj.data.polygons:
        f.use_smooth=len(f.vertices)==4
    return piece(obj,mat,bevel)
def sphere(p,r,mat,n=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=max(6,n//2),radius=r,location=p)
    obj=bpy.context.object
    for f in obj.data.polygons:
        f.use_smooth=True
    return piece(obj,mat)
def ring(c,axis,r,t,mat):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=88,minor_segments=12,location=c)
    obj=bpy.context.object
    obj.rotation_euler=V(axis).to_track_quat('Z','Y').to_euler()
    for f in obj.data.polygons:
        f.use_smooth=True
    return piece(obj,mat)
def light(p,target,power,col,size,kind='AREA'):
    lamp=bpy.data.lights.new('Key',kind)
    lamp.energy=power
    lamp.color=col
    if kind=='AREA':
        lamp.shape='DISK'
        lamp.size=size
    else:
        lamp.angle=size
    obj=bpy.data.objects.new('Source',lamp)
    S.collection.objects.link(obj)
    obj.location=p
    aim(obj,V(target)-V(p))
    return obj
cam_data=bpy.data.cameras.new('Institute')
cam=bpy.data.objects.new('Survey camera',cam_data)
S.collection.objects.link(cam)
S.camera=cam
cam_data.clip_end=500
def frame(t,p,target,focus=None):
    cam.location=p
    aim(cam,V(target)-V(p))
    for key in ('location','rotation_euler'):
        cam.keyframe_insert(data_path=key,frame=t)
    if focus is not None:
        cam_data.dof.use_dof=True
        cam_data.dof.focus_distance=(V(focus)-V(p)).length
        cam_data.dof.keyframe_insert(data_path='focus_distance',frame=t)
def stars(xlim,ylim,zlim,num):
    shades=[metal('Starlight',v,0,.5,glow=g) for v,g in [((.48,.74,1),6),((1,.84,.6),3),((.45,.6,1),2)]]
    for j in range(num):
        sphere((R.uniform(*xlim),R.uniform(*ylim),R.uniform(*zlim)),R.uniform(.005,.019),R.choice(shades),8)
alloy=metal('Turned aluminum',(.51,.59,.66),.88,.26,110,.0006)
steel=metal('Steel',(.195,.229,.266),.92,.37)
brass=metal('Machined brass',(.82,.43,.12),.88,.235)
carbon=metal('Black hard anodize',(.029,.037,.051),.73,.37,82,.0008)
ceramic=metal('Porcelain',(.62,.7,.78),.12,.31)
rubber=metal('Non-reflecting baffle',(.009,.011,.015),.06,.59)
def orbit():
    foil=metal('Blanket',(.83,.425,.088),.88,.33,10,.064)
    pv=[metal('PV',(.012,.034+i*.005,.117+i*.014),.54,.29,88,.001) for i in range(3)]
    grid=metal('Grid traces',(.44,.49,.59),.87,.33)
    box(O,(1.94,1.48,1.48),foil,.057)
    box(.82*Z,(1.84,1.39,.19),alloy,.035)
    box(-.82*Z,(1.72,1.30,.17),carbon,.03)
    tape=metal('Thermal tape',(.61,.266,.044),.81,.38,110,.0007)
    for u in (-.71,.71):
        box((u,-.745,0),(.034,.012,1.454),tape,.003)
        for h in (-.68,-.37,0,.37,.68):
            rod((u,-.758,h),(u,-.749,h),.022,steel,12)
    for h in (-.69,.69):
        box((0,-.745,h),(1.88,.012,.038),tape,.003)
    for side in (-1,1):
        for depth in (-1,1):
            p=side*.94*X+depth*.735*Y
            rod(p-.77*Z,p+.78*Z,.024,brass)
        rod((side*.82,0,0),(side*1.55,0,0),.071,steel)
        rod((side*1.08,0,0),(side*1.27,0,0),.138,alloy,32,.018)
        for iz in (-1,1):
            rod((side*1.27,0,0),(side*1.65,0,iz*.52),.032,alloy)
        for leaf in range(2):
            cx=side*(2.53+1.85*leaf)
            box((cx,.02,0),(1.83,.057,1.43),alloy,.014)
            box((cx,-.016,0),(1.785,.018,1.378),carbon,.005)
            for j in range(8):
                px=cx+(j-3.5)*.219
                for k in range(6):
                    box((px,-.03,(k-2.5)*.219),(.211,.011,.21),R.choice(pv),.002)
                rod((px,-.038,-.661),(px,-.038,.661),.0033,grid,6)
            for iz in (-1,1):
                box((cx,-.012,iz*.69),(1.81,.043,.021),steel,.002)
    for i in range(5):
        box((-.57+i*.28,-.55,.993),(.23,.16,.16),ceramic,.018)
        rod((-.57+i*.28,-.645,.993),(-.57+i*.28,-.663,.993),.049,brass)
    for u in (-.54,.54):
        c=V((u,.07,-.89))
        for h,r,ma in [(0,.24,alloy),(.11,.225,brass),(.17,.19,ceramic)]:
            rod(c-h*Z,c-(h+.11)*Z,r,ma,48,.012)
    for u in (-.72,.72):
        rod((u,.35,.93),(u,.35,1.72),.016,alloy)
        sphere((u,.35,1.72),.032,brass)
    box((0,.17,1.094),(1.13,.68,.34),steel,.045)
    for j in range(9):
        box((-.51+j*.128,.14,1.278),(.042,.55,.096),alloy,.006)
    rod((0,-.27,1.11),(0,-.12,1.11),.184,alloy,48,.018)
    rod((0,-.28,1.11),(0,-.26,1.11),.15,rubber)
    planet=metal('Ocean and weather',(.06,.18,.36),.04,.68)
    bs=surface(planet)
    tex=node(planet,'TexNoise')
    tex.inputs['Scale'].default_value=84
    tex.inputs['Detail'].default_value=9
    tex.inputs['Distortion'].default_value=.39
    colors=node(planet,'ValToRGB')
    ramp=colors.color_ramp
    ramp.elements[0].position=.35
    ramp.elements[0].color=(.012,.056,.149,1)
    ramp.elements[1].position=.67
    ramp.elements[1].color=(.93,.97,1,1)
    ramp.elements.new(.49).color=(.024,.085,.24,1)
    ramp.elements.new(.57).color=(.27,.45,.65,1)
    link(planet,tex.outputs[0],colors.inputs[0])
    link(planet,colors.outputs[0],bs.inputs['Base Color'])
    rim=node(planet,'LayerWeight')
    edge=node(planet,'ValToRGB')
    ramp=edge.color_ramp
    ramp.elements[0].position=.54
    ramp.elements[0].color=(0,0,0,1)
    ramp.elements[1].position=.94
    ramp.elements[1].color=(.16,.54,1,1)
    link(planet,rim.outputs['Facing'],edge.inputs[0])
    link(planet,edge.outputs[0],bs.inputs['Emission Color'])
    bs.inputs['Emission Strength'].default_value=2.3
    body=sphere((0,26,-51.1),42,planet,192)
    atmosphere=bpy.data.materials.new("Blue limb")
    atmosphere.use_nodes=True
    t=node(atmosphere,'BsdfTransparent')
    em=node(atmosphere,'Emission')
    em.inputs['Color'].default_value=(.093,.34,.92,1)
    em.inputs['Strength'].default_value=1.8
    layer=node(atmosphere,'LayerWeight')
    fall=node(atmosphere,'ValToRGB')
    fall.color_ramp.elements[0].position=.895
    fall.color_ramp.elements[1].position=.996
    fall.color_ramp.elements[1].color=(.86,.86,.86,1)
    blend=node(atmosphere,'MixShader')
    link(atmosphere,layer.outputs['Facing'],fall.inputs[0])
    link(atmosphere,fall.outputs[0],blend.inputs[0])
    link(atmosphere,t.outputs[0],blend.inputs[1])
    link(atmosphere,em.outputs[0],blend.inputs[2])
    link(atmosphere,blend.outputs[0],atmosphere.node_tree.nodes['Material Output'].inputs[0])
    globe=sphere((0,26,-51.1),42.11,atmosphere,192)
    globe.visible_shadow=False
    body.rotation_euler.z=.03
    body.keyframe_insert(data_path='rotation_euler',frame=1)
    body.rotation_euler.z=.052
    body.keyframe_insert(data_path='rotation_euler',frame=96)
    light((-10,-7,9),O,6.8,(1,.903,.77),.015,'SUN')
    light((5,-3,-5),O,720,(.51,.72,1),5.5)
    light((-2,-7,3),O,400,(1,.86,.65),4)
    stars((-34,34),(36,55),(-17,13),180)
    cam_data.lens=43
    frame(1,(4.9,-14.7,2.5),(.09,0,-.46))
    frame(96,(3.5,-15.55,2.2),(.28,0,-.25))

def finish():
    S.render.filepath=str(folder/'shot-')
    if args.frames=='all':
        bpy.ops.render.render(animation=True,scene=S.name)
    else:
        for i in map(int,args.frames.split(',')):
            S.frame_set(i)
            S.render.filepath=str(folder/('shot-%04d.png'%i))
            bpy.ops.render.render(write_still=True,scene=S.name)
    print('OUTPUT',folder)
if args.shot=='satellite':
    orbit()
    finish()

def bloom(threshold=1.6):
    S.use_nodes=True
    tree=S.node_tree
    gl=tree.nodes.new('CompositorNodeGlare')
    gl.glare_type='FOG_GLOW'
    gl.quality='HIGH'
    gl.size=7
    gl.threshold=threshold
    gl.mix=0
    tree.links.new(tree.nodes.get('Render Layers').outputs['Image'],gl.inputs['Image'])
    tree.links.new(gl.outputs['Image'],tree.nodes.get('Composite').inputs['Image'])

def optical_dome():
    S.world.color=(.008,.015,.035)
    blue=metal('Dome ribs',(.065,.112,.184),.65,.42)
    pale=metal('Pearl white telescope enamel',(.58,.65,.73),.41,.24,160,.0005)
    glass=metal('Optical coating',(.031,.099,.11),.92,.065)
    glow=metal('Guide lamp',(.12,.82,1),0,.3,glow=6)
    center=V((-1.84,-.06,1.68))
    star=V((8.17,39,4.31))
    axis=(star-center).normalized()
    h=axis.cross(Z).normalized()
    v=h.cross(axis).normalized()
    def r(t,radius,angle):
        return center+axis*t+radius*(h*M.cos(angle)+v*M.sin(angle))
    def barrel(t,length,radius,material,bevel=.02):
        return rod(center+axis*t,center+axis*(t+length),radius,material,96,bevel)
    box((-1.8,.2,-.28),(1.09,.99,2.22),blue,.12)
    rod((-1.8,.2,.42),(-1.8,.2,.76),.72,steel,72,.05)
    rod((-1.8,.2,.76),(-1.8,.2,.89),.745,alloy,72,.024)
    for side in (-1,1):
        base=center+side*h*1.03+axis*.32
        rod(base-Z*1.05,base,.192,steel,36,.03)
        rod(base-h*.26,base+h*.26,.396,blue,72,.025)
        rod(base-h*.29,base+h*.29,.308,alloy,72,.012)
        rod(base-h*.31,base+h*.31,.258,carbon,72,.02)
    barrel(-.52,1.43,.83,pale)
    for pos in (-.53,-.15,.76,.93):
        barrel(pos,.12,.872,carbon,.014)
        barrel(pos+.012,.018,.88,alloy,.004)
    barrel(-.565,.057,.775,steel)
    barrel(-.605,.045,.735,carbon)
    barrel(-.73,.13,.373,alloy)
    barrel(-.98,.26,.32,carbon)
    barrel(-1.04,.075,.334,brass)
    barrel(-1.15,.114,.279,steel)
    barrel(-1.16,.024,.195,glass)
    for j in range(18):
        a=2*pi*j/18
        rod(r(-.648,.659,a),r(-.61,.659,a),.035,alloy,6,.006)
        if j%6==0:
            rod(r(-.85,.52,a),r(-.62,.52,a),.065,alloy,18,.01)
            rod(r(-.88,.52,a),r(-.83,.52,a),.08,brass,24,.01)
    for j in range(12):
        a=2*pi*j/12
        rod(r(.92,.806,a),r(3.26,.815,a+(1 if j%2 else -1)*pi/6),.034,carbon)
        rod(r(.88,.806,a),r(1.15,.808,a+(1 if j%2 else -1)*pi/20),.048,alloy)
        rod(r(3.186,.817,a),r(3.56,.817,a),.035,steel)
    for t in (3.21,3.26,3.5,3.56):
        ring(center+axis*t,axis,.817,.044,carbon if t<3.54 else alloy)
    for a in (0,2*pi/3,4*pi/3):
        rod(r(3.31,.82,a),center+3.31*axis,.015,steel)
    barrel(3.2,.19,.19,carbon)
    for z in (.97,1.04):
        rod(center+v*z-.24*axis,center+v*z+.23*axis,.091,steel)
    for start,end,rad,mat in [(-.48,1.13,.099,carbon),(-.37,.61,.128,pale),(-.55,-.46,.11,alloy),(.78,1.26,.15,carbon)]:
        rod(center+v*1.108+axis*start,center+v*1.108+axis*end,rad,mat,42,.006)
    rod(r(.38,.81,.33),r(.38,1.15,.33),.155,steel)
    rod(r(.38,1.15,.33),r(.38,1.24,.33),.17,brass)
    rod(r(.38,1.24,.33),r(.38,1.3,.33),.124,carbon)
    sphere(r(.38,1.31,.33),.025,glow)
    stars((-10,22),(33,45),(-8,14),390)
    for point,size,c in [(star,.092,(.67,.85,1)),(star+V((.71,0,.44)),.055,(1,.77,.44))]:
        lamp=metal('Binary',c,0,.5,glow=22)
        sphere(point,size,lamp)
        for u in (X,Z):
            rod(point-.29*u,point+.29*u,.006,lamp,6)
    # Two sides of a curved, slotted dome, with separated ribs and tracks.
    for sign in (-1,1):
        for j in range(8):
            angle=.105*j
            x=2.16+sign*(3.55+7*M.sin(angle))
            y=7.56-7*(1-M.cos(angle))
            box((x,y,3.25),(.81,.37,10.3),blue,.019,-sign*angle)
            box((x-sign*.367,y-.245,3.25),(.083,.13,10.2),steel,.009,-sign*angle)
    for x in (-1.36,5.68):
        rod((x,7.2,-2),(x,7.2,8.8),.055,alloy)
    box((3,7.8,-1.35),(6,.4,1.91),blue,.025)
    light((2,-3,6),center,335,(.46,.72,1),3)
    light((-3,-4,1.2),center,96,(1,.69,.38),2)
    light((2.8,5,5),center,1100,(.32,.56,1),4)
    light((0,-3,0),center,40,(.17,.38,.65),2)
    cam_data.lens=39
    frame(1,(.64,-7.68,3.18),(0,2,2.21))
    frame(96,(.96,-6.94,3.15),(.025,2,2.24))
    bloom()

if args.shot=='binary':
    optical_dome()
    finish()

def interference():
    S.world.color=(.017,.024,.038)
    finish=metal('Vacuum deposited front surface',(.67,.76,.8),1,.071)
    plate=metal('Breadboard steel',(.13,.149,.165),.73,.385,204,.00049)
    box((0,1,-.09),(11,7,.18),plate,.038)
    # Linked pockets with an inset dark core. Populate the visible table only.
    for x in range(-11,12):
        for y in range(-6,13):
            p=V((x*.31,y*.31,.0002))
            if y== -6 and x==-11:
                pocket=rod(p,p+Z*.001,.036,rubber,12)
            else:
                obj=pocket.copy()
                obj.location=p+Z*.0005
                S.collection.objects.link(obj)
    for side in (-1,1):
        p=V((side*1.34,0,0))
        a=side*.34
        axis=V((-M.sin(a),M.cos(a),0))
        across=V((M.cos(a),M.sin(a),0))
        center=p+Z*1.1
        box(p+Z*.052,(1.05,.817,.105),carbon,.026,a)
        for i in (-1,1):
            for j in (-1,1):
                foot=p+across*.39*i+axis*.3*j+Z*.105
                rod(foot,foot+.032*Z,.065,steel,32,.006)
                rod(foot+.032*Z,foot+.034*Z,.028,rubber,6)
        rod(p+.1*Z,p+.39*Z,.177,steel,48,.008)
        rod(p+.34*Z,p+.58*Z,.111,alloy,48,.009)
        box(p+.528*Z,(.448,.265,.159),carbon,.033,a)
        ring(center,axis,.535,.084,carbon)
        rod(center-axis*.063,center+.064*axis,.515,steel,96,.012)
        rod(center-axis*.078,center-.064*axis,.471,finish,96,.006)
        ring(center-axis*.076,axis,.487,.018,alloy)
        for arm in (Z,-side*across,side*across*.82-Z*.57):
            screw=center+arm*.59
            rod(screw-.067*arm,screw+.035*arm,.078,carbon,32,.004)
            rod(screw+.008*arm,screw+.189*arm,.041,alloy,24,.004)
            rod(screw+.121*arm,screw+.229*arm,.083,brass,40,.008)
            basis=arm.cross(axis)
            for i in range(18):
                phi=2*pi*i/18
                edge=screw+(M.cos(phi)*axis+M.sin(phi)*basis)*.082
                rod(edge+.132*arm,edge+.22*arm,.0055,steel,6)
    # Preview screen for crossing, phase-stable, equal-wavelength beams.
    # Intensity varies continuously as 1 + V cos(k x + phase).
    standing=metal('Screen',(.1,.053,.049),.05,.74)
    tc=node(standing,'TexCoord')
    coord=node(standing,'SeparateXYZ')
    link(standing,tc.outputs['Generated'],coord.inputs[0])
    def op(fun,src,b):
        n=node(standing,'Math')
        n.operation=fun
        link(standing,src,n.inputs[0])
        n.inputs[1].default_value=b
        return n.outputs[0]
    phase=op('MULTIPLY',coord.outputs['X'],2*pi*13)
    signal=op('ADD',op('MULTIPLY',op('COSINE',phase,0),.45),.5)
    shade=node(standing,'ValToRGB')
    ramp=shade.color_ramp
    ramp.elements[0].color=(.002,.0003,.0003,1)
    ramp.elements[1].color=(1,.028,.006,1)
    link(standing,signal,shade.inputs[0])
    link(standing,shade.outputs['Color'],surface(standing).inputs['Emission Color'])
    surface(standing).inputs['Emission Strength'].default_value=1.6
    box((0,2.45,1.25),(2.19,.09,1.32),steel,.018)
    box((0,2.39,1.25),(2.07,.048,1.21),standing,.013)
    box((0,2.55,.06),(1.33,.74,.12),steel,.026)
    rod((0,2.55,.11),(0,2.55,1.08),.068,alloy,32,.01)
    box((0,5.55,2.7),(14,.17,6),carbon)
    for i in range(9):
        box((i*.99-4,5.4,2.5),(.034,.1,5),steel)
    for sign in (-1,1):
        # Practical lighting flags reflected in the mirror coatings.
        box((sign*4,-4.8,2.2),(1.2,.08,4.52),blueflag,.02,sign*.42)
    light((-3.8,-2,3),(-1,0,.83),230,(.56,.77,1),2.8)
    light((2,1.4,4.8),(1,0,1.2),380,(1,.78,.53),2.25)
    light((0,2.5,.69),(0,-.2,1),18,(1,.045,.006),1.93)
    light((-1,-5.5,1.8),O,119,(.84,.92,1),2.35)
    cam_data.lens=49
    cam_data.dof.aperture_fstop=.65
    cam_data.dof.aperture_blades=9
    frame(1,(-.52,-6.81,2.33),(0,.28,1.02),(-1.34,0,1.11))
    frame(32,(-.35,-6.44,2.18),(0,.36,1.04),(-1.34,0,1.11))
    frame(75,(.03,-5.77,1.87),(0,.83,1.12),(0,2.4,1.26))
    frame(96,(.15,-5.62,1.78),(0,.94,1.14),(0,2.4,1.26))
    bloom(1.7)
if args.shot=='fringes':
    blueflag=metal('Cool reflection',(.18,.32,.46),.1,.4,glow=.69)
    interference()
    finish()
