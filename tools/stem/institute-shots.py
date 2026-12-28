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
parser.add_argument('shot', choices=['satellite', 'binary', 'fringes', 'diluent', 'twins', 'crystal', 'colorimeter', 'equilibrium', 'bilayer',
    'cell', 'shells', 'planes', 'islands', 'marine', 'corridor',
    'veins', 'canopy', 'flora', 'visits', 'reserve',
    'rover', 'dispatch', 'dashboard', 'drum', 'airwatch', 'archives', 'transfer', 'index', 'planner', 'solver',
    'nightshift', 'survey', 'junction', 'rims', 'library', 'relay',
    'retina', 'dendrites', 'focus', 'tuning',
    'transit', 'twoclusters', 'starlanes', 'ruler',
    'parcel', 'weatherbox', 'crossing', 'earthwatch', 'sorter', 'pointer',
    'outcrop', 'isobars', 'upwelling', 'weir'])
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

# Chemistry films. All concepts are schematic. The player manipulates the
# separate numerical diagrams and never has to measure a rendered frame.
def lab():
    S.world.color=(.008,.022,.038)
    box((0,0,-.082),(19,17,.16),metal('Ink enamel',(.045,.079,.102),.52,.216,223,.00016),.019)
    wall=metal('Slate',(.032,.06,.097),.2,.48)
    panel=metal('Diffuse backlight',(.65,.91,1),.02,.32,glow=2.2)
    led=metal('Signal lamps',(.11,.71,.92),.18,.27,glow=5)
    orange=metal('Status',(.97,.48,.092),.11,.25,glow=3)
    box((0,5,2.95),(21,.18,7),wall)
    for j in range(6):
        cx=3.4*(j-2.5)
        box((cx,4.86,2.92),(3.23,.14,5.46),carbon,.034)
        box((cx,4.76,3.25),(3.14,.09,3.91),wall,.025)
        box((cx,4.706,3.25),(2.93,.04,3.65),panel if j in (1,3) else steel,.018)
        box((cx,4.682,2.14),(3.2,.08,.105),steel,.009)
        for i in range(7):
            box((cx-1.33+i*.28,4.735,.84),(.17,.12,.051),led if i<4 else orange,.012)
    for k in [-1,1]:
        box((k*5.01,.05,2.56),(1.55,.05,5.1),panel,.024,k*1.11)
    light((-4.1,-1.5,4.2),O,280,(.37,.79,1),2.8)
    light((3.6,2.1,3.2),(0,0,1.28),297,(1,.76,.46),2.4)
    light((.7,-5.3,2),(0,0,1.28),130,(.74,.87,1),2.7)
    cam_data.dof.aperture_blades=8
    cam_data.dof.aperture_fstop=.56
    return led, orange

def samples():
    lab()
    S.cycles.max_bounces=9
    S.cycles.transmission_bounces=8
    glass=metal('Borosilicate',(.94,.98,1),0,.067)
    surface(glass).inputs['Transmission Weight'].default_value=.992
    # Thin-wall proxy for the sub-pixel liquid–glass interface.
    surface(glass).inputs['IOR'].default_value=1.045
    mark=metal('Baked enamel',(.89,.95,1),.1,.4,glow=.12)
    for i,(cx,cy,z,col) in enumerate([(-1.8,.88,1.075,(.017,.07,.57)),(0,0,1.95,(.01,.27,.74)),(1.84,.67,1.075,(.01,.27,.74))]):
        ax=V((cx,cy,0))
        ink=metal('Blue tracer',col,.045,.145,glow=.32)
        surface(ink).inputs['Transmission Weight'].default_value=.68
        surface(ink).inputs['IOR'].default_value=1.333
        rod(ax,ax+.078*Z,.824,steel,80,.034)
        rod(ax+.067*Z,ax+.106*Z,.762,carbon,80,.015)
        rod(ax+.1*Z,ax+.141*Z,.62,ceramic,80,.01)
        rod(ax+.14*Z,ax+.199*Z,.59,glass,96,.021)
        border=ring(ax+2.61*Z,Z,.578,.032,glass)
        mesh=bpy.data.meshes.new('Vial wall')
        points=[(cx+r*M.sin(n*2*pi/92),cy+r*M.cos(n*2*pi/92),h)
              for r,h in ((.592,.165),(.592,2.611),(.562,2.611),(.562,.165)) for n in range(92)]
        faces=[(j*92+n,((j+1)%4)*92+n,((j+1)%4)*92+(n+1)%92,j*92+(n+1)%92) for j in range(4) for n in range(92)]
        mesh.from_pydata(points,[],faces)
        mesh.update()
        for p in mesh.polygons:
            p.use_smooth=p.index//92 in (0,2)
        obj=bpy.data.objects.new('Specimen',mesh)
        S.collection.objects.link(obj)
        piece(obj,glass)
        rod(ax+.2*Z,ax+z*Z,.558,ink,96)
        ring(ax+z*Z,Z,.538,.019,ink)
        # Painted marks follow the curvature of each cylinder.
        for m in range(26):
            a=.46
            span=.5 if not m%5 else .24
            h=.2+m*.0875
            for k in range(4):
                u=a+span*(k/4-.5)
                v=u+span/4
                rod(ax+V((.598*M.sin(u),-.598*M.cos(u),h)),ax+V((.598*M.sin(v),-.598*M.cos(v),h)),.011 if m%5==0 else .007,mark,8)
    cam_data.lens=56
    frame(1,(-2.31,-7.74,3.75),(-.44,.28,1.39),(-1.8,.46,1.28))
    frame(43,(-.98,-8.41,3.45),(-.14,.27,1.31),(0,-.56,1.81))
    frame(96,(1.23,-9.18,3.11),(.07,.21,1.27),(0,-.42,1.55))
    bloom(2.7)
if args.shot=='diluent':
    samples()
    finish()

def enantiomers():
    led,orange=lab()
    dark=metal('Carbon',(.065,.099,.158),.53,.235)
    water=metal('Hydrogen',(.91,.94,.96),.29,.245)
    oxygen=metal('Oxygen',(.69,.016,.025),.16,.225)
    bridge=metal('Bonds',(.57,.73,.79),.82,.21)
    mats={'C':(dark,.194),'O':(oxygen,.177),'H':(water,.122)}
    # A tetrahedron about the stereocenter, then staggered terminal groups.
    # Every atom is mirrored, including each C-H and the O-H.
    tetra=[V(c).normalized() for c in [(1,-1,1),(-1,1,1),(-1,-1,-1),(1,1,-1)]]
    atoms=[('C',O)]
    bonds=[]
    def add(parent,element,axis,length):
        target=atoms[parent][1]+axis.normalized()*length
        bonds.append((atoms[parent][1],target))
        atoms.append((element,target))
        return len(atoms)-1
    def around(unit,guide):
        u=unit.normalized()
        v=(guide-u*guide.dot(u)).normalized()
        w=u.cross(v)
        return [u/3+(v*M.cos(2*pi*j/3)+w*M.sin(2*pi*j/3))*M.sqrt(8)/3 for j in range(3)]
    hydroxyl=add(0,'O',tetra[0],.65)
    add(hydroxyl,'H',around(tetra[0],-tetra[2])[0],.443)
    methyl=add(0,'C',tetra[1],.705)
    for a in around(tetra[1],-tetra[3]):
        add(methyl,'H',a,.50)
    ethyl=add(0,'C',tetra[2],.705)
    t,a,b=around(tetra[2],-tetra[0])
    add(ethyl,'H',a,.50)
    add(ethyl,'H',b,.50)
    end=add(ethyl,'C',t,.705)
    for direction in around(t,-a):
        add(end,'H',direction,.50)
    add(0,'H',tetra[3],.50)
    assert [e for e,_ in atoms].count('H')==10 and len(atoms)==15
    for side in [-1,1]:
        anchor=V((1.91*side,0,1.87))
        base=V((anchor.x,0,0))
        rod(base,base+.123*Z,1.61,carbon,84,.03)
        ring(base+.107*Z,Z,1.594,.016,led if side<0 else orange)
        rod(base+.122*Z,base+.168*Z,1.47,steel,84,.014)
        group=bpy.data.objects.new('Molecular mount',None)
        S.collection.objects.link(group)
        group.location=anchor
        def mirror(p):
            return V((-p.x*side,p.y,p.z))
        for symbol,pos in atoms:
            mat,r=mats[symbol]
            obj=sphere(mirror(pos),r,mat,36)
            obj.parent=group
        for p,q in bonds:
            rod(mirror(p),mirror(q),.043,bridge,16).parent=group
        for t,angle in [(1,-.48),(96,.91)]:
            group.rotation_euler=(-.11,.22*side,angle*side)
            group.keyframe_insert(data_path='rotation_euler',frame=t)
    cam_data.lens=51
    cam_data.dof.aperture_fstop=1.1
    frame(1,(.17,-10.47,3.72),(0,0,1.53),(0,-.25,1.86))
    frame(96,(-.15,-9.16,2.14),(0,0,1.72),(0,-.27,1.81))
    light((0,.86,4.17),(0,0,1.37),169,(.68,.83,1),3.2)
    bloom(2.3)
if args.shot=='twins':
    enantiomers()
    finish()

def lattice():
    # One conventional face-centered cell, its shared neighbors and the
    # central octahedral void. Lines denote equal nearest-neighbor distances.
    S.world.color=(.005,.014,.018)
    pearl=metal('Surface nodes',(.065,.53,.72),.43,.225,glow=.16)
    gold=metal('Selected coordination shell',(1,.45,.11),.51,.21,glow=.24)
    linkmat=metal('Lattice connections',(.18,.35,.45),.65,.245)
    highlight=metal('Octahedron',(.74,.32,.09),.41,.24,glow=.51)
    lineglow=metal('White strip',(.29,.66,.89),.09,.13,glow=3)
    origin=V((0,0,0))
    from itertools import product,combinations
    group=bpy.data.objects.new('FCC',None)
    S.collection.objects.link(group)
    cores=[p for p in product(range(-2,3),repeat=3) if sum(p)%2]
    inner=lambda p:sum(k*k for k in p)==1
    for p in cores:
        on=inner(p)
        ball=sphere(V(p)*.84,.235 if on else .162,gold if on else pearl,32)
        ball.parent=group
    for p,q in combinations(cores,2):
        if (V(q)-V(p)).length_squared!=2:continue
        h=inner(p) and inner(q)
        rod(.84*V(p),.84*V(q),.029 if h else .016,highlight if h else linkmat,12).parent=group
    for t,yaw in [(1,-.53),(96,.54)]:
        group.rotation_euler=(.09+(.25*t/96),.05,yaw)
        group.keyframe_insert(data_path='rotation_euler',frame=t)
    box((0,4,0),(18,.3,12),rubber)
    for k in range(15):
        box(((k-7)*.95,3.82,0),(.72,.12,12),steel if k%6 else carbon,.051)
        if k in (2,3,11,12):
            box(((k-7)*.95,3.74,0),(.06,.04,11),lineglow,.016)
    light((1,-3,5),O,350,(.74,.89,1),3.3)
    light((-4,-3,1),O,175,(.65,.92,1),1.61)
    light((3,2.5,.7),O,435,(.38,.69,1),2.1)
    light((0,-2,-3),O,80,(1,.42,.26),2)
    lamp=bpy.data.lights.new('Shell','POINT')
    lamp.energy=45
    lamp.color=(1,.52,.14)
    lamp.shadow_soft_size=.52
    S.collection.objects.link(bpy.data.objects.new('Shell',lamp))
    cam_data.lens=55
    cam_data.dof.aperture_fstop=.38
    cam_data.dof.aperture_blades=8
    frame(1,(-.75,-13.8,1.63),O,(0,-1.4,0))
    frame(49,(-.25,-11.1,.57),O,(0,-.46,0))
    frame(96,(.48,-8.61,-.46),O,(0,-.41,0))
    bloom(1.42)
if args.shot=='crystal':
    lattice()
    finish()

def calibration():
    led,orange=lab()
    # Optical test bench. The exaggerated colored beam illustrates the light
    # path. The standards and numerical response are in the interactive plot.
    sea=metal('Teal powder coat',(.031,.154,.178),.54,.32,117,.0007)
    filtermat=metal('Bandpass',(.018,.059,.051),.85,.103)
    beam=metal('Illustrated light',(.87,.36,.034),.02,.3,glow=2.42)
    lid=metal('Sample lid',(.09,.125,.17),.51,.4,124,.0031)
    framegray=metal('Cuvette wall',(.33,.45,.51),.32,.157)
    colors=[metal('Standard',(.006,.37-.078*j,.59-.113*j),.29,.18,glow=.47) for j in range(5)]
    plate=metal('Polished base',(.094,.115,.179),.78,.31,146,.0005)
    box((0,0,.143),(6.75,3.33,.286),carbon,.087)
    box((0,0,.29),(6.56,3.19,.054),alloy,.026)
    box((0,0,.36),(6.47,3.11,.119),plate,.046)
    for j in range(4):
        p=V(((j%2-.5)*6.05,(int(j/2)-.5)*2.73,.416))
        rod(p,p+.013*Z,.079,steel,32)
        rod(p+.012*Z,p+.017*Z,.042,carbon,6)
    def chamber(a,i):
        box(a+.129*Z,(.679,.738,.254),steel,.042)
        box(a+.279*Z,(.55,.583,.114),carbon,.029)
        box(a+.905*Z,(.503,.504,1.18),colors[i],.047)
        for j in (-1,1):
            for k in (-1,1):
                v=a+V((j*.251,k*.251,0))
                rod(v+.32*Z,v+1.51*Z,.016,framegray,18)
        box(a+1.53*Z,(.548,.551,.132),lid,.026)
        for j in range(5):
            box(a+V((-.168+.081*j,-.276,1.54)),(.028,.033,.114),steel,.009)
        box(a+1.609*Z,(.479,.479,.044),ceramic,.018)
        for j in range(i+1):
            box(a+V((.063*(j-.5*i),0,1.635)),(.035,.153,.016),carbon,.006)
    for j in range(5):
        chamber(V(((j-2)*.719,-1.02,.421)),j)
    chamber(V((0,.38,.421)),2)
    for k in [-1,1]:
        box((2.41*k,.38,1.091),(1.317,1.68,1.342),sea,.103)
        box((2.41*k,.37,1.76),(1.289,1.648,.102),carbon,.047)
        for j in range(8):
            box((k*2.41,.21+.104*j,1.813),(.835,.059,.018),steel,.008)
        box((k*2.41,-.472,1.22),(.894,.072,.34),carbon,.034)
        for j in range(6):
            box((k*2.41+(j-2.5)*.115,-.512,1.224),(.076,.026,.123),led if j<4 else orange,.009)
        base=V((0,.38,1.391))
        rod(base+k*1.462*X,base+k*1.84*X,.393,carbon,52,.022)
        rod(base+k*1.304*X,base+k*1.49*X,.352,alloy,52,.017)
        rod(base+k*1.22*X,base+k*1.348*X,.314,filtermat,52,.018)
        ring(base+k*1.22*X,X,.291,.023,brass)
        rod(base+k*.249*X,base+k*1.249*X,.045 if k<0 else .021,beam,20)
    cam_data.lens=62
    cam_data.dof.aperture_fstop=.54
    frame(1,(-2.21,-8.7,4.53),(-.38,-.53,1.29),(-.76,-1.05,1.64))
    frame(44,(-1.5,-10.29,5.58),(-.16,-.31,1.19),(0,-.84,1.74))
    frame(96,(-.19,-9.16,9.99),(0,-.08,1.19),(0,.38,1.42))
    bloom(1.94)
if args.shot=='colorimeter':
    calibration()
    finish()

def phase_diagram():
    # A two-color schematic with mobile liquid and ballistic vapor markers.
    # Two matched crossings illustrate dynamic exchange at constant inventory.
    # The actual pressure curve is computed independently in the lesson.
    S.world.color=(.012,.019,.043)
    liquid=metal('Liquid surroundings',(.028,.137,.276),.17,.22)
    vapor=metal('Headspace',(.024,.04,.123),.18,.33,glow=.28)
    a=metal('Component A',(.043,.45,.84),.47,.224,glow=.14)
    b=metal('Component B',(.965,.327,.064),.36,.218,glow=.11)
    interface=metal('Interface',(.186,.74,.88),.45,.11,glow=.57)
    edge=metal('Silhouette',(.026,.074,.121),.66,.18)
    box((0,2.05,-1.61),(12,.13,3.25),liquid,.014)
    box((0,2.05,1.625),(12,.13,3.245),vapor,.016)
    box((0,1.971,0),(10,.068,.056),interface,.014)
    for j in range(-4,5):
        box((j*1.11,1.966,0),(.011,.038,5.8),edge)
    for side in (-1,1):
        cx=side*3.37
        box((cx,.24,.09),(.164,3.43,4.78),edge,.06)
        box((cx,-1.53,.09),(.096,.049,4.82),steel,.022)
        box((side*3.294,.29,0),(.036,3.01,.052),interface,.011)
    def linear(obj):
        if obj.animation_data and obj.animation_data.action:
            for f in obj.animation_data.action.fcurves:
                for pt in f.keyframe_points:
                    pt.interpolation='LINEAR'
    def keyed(obj,t,v):
        obj.location=v
        obj.keyframe_insert(data_path='location',frame=t)
    # Relax an initial staggered fill before the first camera frame. The
    # liquid markers collide in a confined slab, rather than vibrating at sites.
    mobile=[]
    for layer in range(3):
        for row in range(5):
            for j in range(17):
                mat=R.choice((a,b))
                x=(j-8)*.368+.087*(1 if row%2 else -1)
                z=-.244-row*.349
                y=-.19+layer*.599
                if layer==0 and row==0 and j in (4,12):
                    p=sphere(O,.147,a,28)
                    q=sphere(O,.147,a,28)
                    for t in (1,26,52,78,96):
                        dz={1:0,26:.05,52:.74,78:1.34,96:1.64}[t]
                        keyed(p,t,(x,-.48,z+dz))
                        keyed(q,t,(x,-.86,z+1.64-dz))
                else:
                    p=sphere(O,.145,mat,20)
                    p0=V((x,y+.12,z))
                    mobile.append((p0,V(tuple(R.uniform(-.34,.34) for _ in range(3))),p))
    from itertools import product
    around=list(product((-1,0,1),repeat=3))
    bounds=((-3.11,3.11),(-.11,1.36),(-1.74,-.157))
    for t in range(-72,97):
        known={}
        for p,v,g in mobile:
            p+=v/24
            for ax,(lo,hi) in enumerate(bounds):
                if p[ax]<lo or p[ax]>hi:
                    p[ax]=min(hi,max(lo,p[ax]))
                    v[ax]*=-1
            i,j,k=(M.floor(r/.30) for r in p)
            for dx,dy,dz in around:
                for q,w in known.get((i+dx,j+dy,k+dz),()):
                    if (p-q).length_squared>=.29**2:continue
                    axis=(q-p).normalized()
                    dv=(v-w).dot(axis)
                    if dv>0:
                        v-=dv*axis
                        w+=dv*axis
                    mid=.5*(p+q)
                    p[:]=mid-.145*axis
                    q[:]=mid+.145*axis
            known.setdefault((i,j,k),[]).append((p,v))
        if t>0 and (t%3==1 or t==96):
            for p,v,g in mobile:
                keyed(g,t,p)
    for p,v,g in mobile:linear(g)
    vapor_bounds=((-3.12,3.12),(.20,1.77),(.2,1.73))
    particles=[]
    for j in range(13):
        while True:
            p=V(tuple(R.uniform(lo,hi) for lo,hi in vapor_bounds))
            if all((p-q).length>.3 for q,v,g in particles): break
        velocity=V(tuple(R.uniform(-1.75,1.75) for _ in range(3)))
        particles.append((p,velocity,sphere(O,.118,b if j%4==0 else a,24)))
    from itertools import combinations
    e0=sum(v.length_squared for p,v,g in particles)
    for t in range(1,97):
        for p,v,g in particles:
            keyed(g,t,p)
        for substep in range(5):
            for p,v,g in particles:
                p+=v/120
                for k,(low,high) in enumerate(vapor_bounds):
                    if p[k]<low or p[k]>high:
                        p[k]=2*(low if p[k]<low else high)-p[k]
                        v[k]*=-1
            for (p,v,g),(q,w,h) in combinations(particles,2):
                if (q-p).length_squared>=.236**2: continue
                axis=(q-p).normalized()
                approach=(v-w).dot(axis)
                if approach<=0: continue
                impulse=axis*approach
                v-=impulse
                w+=impulse
                overlap=(.236-(q-p).length)/2
                p-=axis*overlap
                q+=axis*overlap
    assert abs(sum(v.length_squared for p,v,g in particles)-e0)<.0001
    for p,v,g in particles:
        linear(g)
    light((-3,-3,3.8),O,330,(.5,.77,1),3.6)
    light((1.92,-.85,3.55),O,238,(1,.83,.52),2.4)
    light((0,-3.05,-2),O,162,(.2,.55,1),3.3)
    cam_data.lens=52
    cam_data.dof.aperture_fstop=.86
    frame(1,(-1.65,-9.14,1.73),(-.23,0,-.011),(0,.12,-.11))
    frame(96,(.81,-10.39,.38),(0,.355,.035),(0,.25,.11))
    bloom(1.74)
if args.shot=='equilibrium':
    phase_diagram()
    finish()

def membrane():
    # Stylized hydration shells and a cutaway of a fluid boundary. The colored
    # heads and paired tails indicate orientation, with no molecular scale.
    S.world.color=(.012,.033,.071)
    face=metal('Polar head',(.115,.46,.61),.15,.24,glow=.085)
    surface(face).inputs['Coat Weight'].default_value=.65
    face2=metal('Polar head violet',(.246,.221,.52),.15,.24,glow=.08)
    tail=metal('Paired chains',(.934,.476,.097),.2,.33,glow=.16)
    tail2=metal('Paired chains amber',(.894,.286,.093),.16,.24,glow=.16)
    other=metal('Macromolecule',(.514,.074,.252),.1,.41,glow=.094)
    sky=metal('Solvent',(.009,.045,.096),.09,.65,glow=.39)
    haze=metal('Distant particles',(.095,.536,.922),0,.3,glow=1.3)
    box((0,6.7,0),(20,.39,13),sky,.02)
    for i in range(88):
        sphere((R.uniform(-7,7),R.uniform(4,6),R.uniform(-3.6,3.6)),R.uniform(.018,.059),haze,8)
    def chain(points,mat):
        data=bpy.data.curves.new('Tail','CURVE')
        data.dimensions='3D'
        data.resolution_u=3
        data.bevel_depth=.044
        data.bevel_resolution=2
        data.use_fill_caps=True
        curve=data.splines.new('BEZIER')
        curve.bezier_points.add(len(points)-1)
        for control,p in zip(curve.bezier_points,points):
            control.co=p
            control.handle_left_type=control.handle_right_type='AUTO'
        obj=bpy.data.objects.new('Tail',data)
        S.collection.objects.link(obj)
        return piece(obj,mat)
    for j in range(6):
        for i in range(-13,14):
            # Keep one neighboring membrane protein visible along an edge.
            x=(i+.33*(j%2))*.348
            y=j*.345
            if (x-1.67)**2+(y-.67)**2<.668**2:continue
            for sign in [-1,1]:
                section=bpy.data.objects.new('Fluid boundary',None)
                S.collection.objects.link(section)
                phi=R.uniform(0,2*pi)
                wave=.12*M.sin(.88*x+.85*y)
                obj=sphere(O,.163,face2 if R.random()<.17 else face,20)
                obj.parent=section
                for k in [-1,1]:
                    o=.066*k
                    pts=[V((o,.006,-sign*.08)),V((o+.008,.014,-sign*.24)),
                         V((o-.024,.042,-sign*.383)),V((o+.025,.013,-sign*.528)),
                         V((o+.015,.012,-sign*.749))]
                    strand=chain(pts,tail if k==1 else tail2)
                    strand.parent=section
                for t in (1,24,48,72,96):
                    drift=.018*M.cos(phi+t*.172)
                    section.location=(x+drift,y+.024*M.sin(phi+t*.142),wave+sign*(.776+drift)+.04*M.sin(t*.063+x))
                    section.rotation_euler=(.064*M.cos(phi+t*.11),.027*M.sin(phi+t*.11),R.uniform(-.21,.21))
                    for prop in ('location','rotation_euler'):
                        section.keyframe_insert(data_path=prop,frame=t)
    for j in range(6):
        for k in range(9):
            phase=k*2*pi/9+j*.263
            p=V((1.67+.346*M.cos(phase),.67+.36*M.sin(phase),-.86+j*.35))
            sphere(p,R.uniform(.215,.291),other,22)
    for j in range(34):
        p=V((R.uniform(-5,5),R.uniform(-1.2,3.8),R.choice([-1,1])*R.uniform(1.27,2.4)))
        obj=sphere(p,R.uniform(.042,.094),haze,14)
        for t in (1,48,96):
            obj.location=p+V((t*.005,.19*M.sin(j+2*t/45),.073*M.cos(j+t*.047)))
            obj.keyframe_insert(data_path='location',frame=t)
    light((-1,-3,4),O,259,(.78,.9,1),2.6)
    light((-2,-1,-3),O,207,(.65,.57,1),3.1)
    light((2.7,1,2.2),O,161,(1,.38,.18),1.43)
    light((0,-4.6,.43),O,65,(.95,.85,.75),3.1)
    cam_data.lens=53
    cam_data.dof.aperture_fstop=.36
    cam_data.dof.aperture_blades=8
    frame(1,(-1.42,-6.79,1.85),(-.96,.42,.04),(-1,0,.76))
    frame(44,(-.42,-7.67,1.12),(.08,.28,.09),(.41,0,.026))
    frame(96,(1.05,-9.08,.75),(.44,.54,.05),(1.36,.15,.34))
    bloom(1.8)
if args.shot=='bilayer':
    membrane()
    finish()

def model_cell():
    # An illustrative synthetic cell. Edge-lit surface, a translucent envelope,
    # and linked polyhedra in clustered compartments. No physical scale implied.
    layer=metal('Membrane',(.028,.44,.49),.36,.24,23,.07,.28)
    bs=surface(layer)
    facing=node(layer,'LayerWeight')
    edge=node(layer,'MapRange')
    edge.inputs['To Min'].default_value=.12
    edge.inputs['To Max'].default_value=1
    link(layer,facing.outputs['Facing'],edge.inputs[0])
    link(layer,edge.outputs[0],bs.inputs['Alpha'])
    nuc=metal('Nucleus',(.092,.056,.32),.28,.38,12,.13,.44)
    surface(nuc).inputs['Alpha'].default_value=.79
    core=metal('Nucleolus',(.39,.12,.42),.16,.3,23,.12,.35)
    gran=[metal('Granules',color,.1,.28,11,.1,1.15) for color in [(.97,.35,.038),(.33,.84,.85),(.3,.27,.93)]]
    proto=[]
    for j,mat in enumerate(gran):
        proto.append(sphere((99,99,99),1,mat,14))
    def speck(p,r,j):
        blob=proto[j].copy()
        S.collection.objects.link(blob)
        blob.location=p
        blob.scale=(r,r,r)
        return blob
    for idx,(origin,r) in enumerate([((0,0,0),1.92),((-4,2.55,1.95),1.84),((4.2,3.1,-1.25),1.76),((2,6.2,3),1.53),((-2,3.5,-2.88),1.33)]):
        c=V(origin)
        outer=sphere(c,r,layer,96)
        for v in outer.data.vertices:
            x,y,z=v.co
            v.co*=1+.032*M.sin(4*x+z)*M.cos(4*y-z)+.051*M.sin(x+2*z)
        center=c+V((-.12,0,.07))*r
        sphere(center,.44*r,nuc,60)
        sphere(center+V((.093,-.298,.045))*r,.109*r,core,36)
        for j in range(159):
            d=V([R.gauss(0,1) for _ in range(3)]).normalized()*R.uniform(.61,.92)*r
            p=c+d
            k=R.choice([0,1,1,2])
            b=speck(p,r*R.uniform(.007,.035),k)
            if k==0:
                b.scale.z*=1.9
                b.rotation_euler=d.cross(Z).to_track_quat('Z','Y').to_euler()
    for j in range(380):
        p=V((R.uniform(-7,7),R.uniform(-5,6),R.uniform(-5,5)))
        if p.length>2:
            speck(p,R.uniform(.004,.024),R.choice([1,1,2,0]))
    light((1,4,4),O,960,(.1,.8,1),5)
    light((-4,-4,1),O,345,(.2,.5,1),4)
    light((4,-2,-2),O,250,(1,.38,.24),3)
    cam_data.lens=47
    cam_data.dof.aperture_fstop=.31
    frame(1,(-2.5,-11.7,.86),(-.23,0,.07),(-.3,-1,.1))
    frame(96,(1.33,-10.4,.34),(.11,0,0),(-.1,-1,.1))
    bloom(1.25)

if args.shot=='cell':
    model_cell()
    finish()

def sculpt(name,verts,faces,materials,indices=(),smooth=True):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    for m in materials:mesh.materials.append(m)
    for i,f in enumerate(mesh.polygons):
        f.use_smooth=smooth
        if indices:f.material_index=indices[i]
    obj=bpy.data.objects.new(name,mesh)
    S.collection.objects.link(obj)
    return obj

def conch_collection():
    cream=metal('Lustre',(.97,.69,.39),.13,.31,82,.003)
    dark=metal('Chestnut pigment',(.36,.064,.022),.07,.32,82,.005)
    wedge=metal('Inner nacre',(.88,.42,.21),.25,.22,36,.004)
    base=metal('Ocean slate',(.009,.043,.05),.19,.46,210,.06)
    box((0,0,-.39),(28,24,.78),base,.15)
    # Sample a flared logarithmic sweep in the local cross-section frame.
    for x,y,h,a,band in [(-1.68,-.29,1.06,-.61,True),(1.74,-.69,.91,-.32,False),(.28,2.9,.74,-.43,True),(-4,3,.77,.8,False),(4.6,2.1,.74,-.2,True)]:
        verts=[];faces=[];slots=[]
        n,m=456,100
        for j in range(n+1):
            theta=(j/n-1)*pi*7.3
            k=M.exp(.151*theta)*h
            phi=theta+a
            for i in range(m):
                t=i*2*pi/m
                ridge=.012*M.cos(theta*52+t*.6)
                radial=k*(1+(.524+ridge)*M.cos(t))
                z=k*((.524+ridge)*M.sin(t)-.48)
                verts.append((radial*M.cos(phi),radial*M.sin(phi),z+radial*M.cos(theta)*.134))
                if j==n:continue
                q=j*m+i;v=j*m+(i+1)%m
                faces.append((q,q+m,v+m,v))
                stripe=band and (i in range(8,13) or i in range(18,20) or i in range(27,31))
                slots.append(int(stripe))
        shell=sculpt('Fictional whorl',verts,faces,[cream,dark,wedge],slots)
        shell.location=(x,y,-min(f[2] for f in verts)+.004)
        wall=shell.modifiers.new('Aperture','SOLIDIFY')
        wall.thickness=.009*h
        wall.material_offset=2
        wall.material_offset_rim=2
    light((-3,2,4),O,550,(1,.67,.4),3.2)
    light((4,-3,5),O,490,(.52,.75,1),5)
    light((1,6,2),O,580,(.28,.77,.91),3)
    cam_data.lens=50
    cam_data.dof.aperture_fstop=.39
    frame(1,(-1.95,-8.05,6.42),(-.37,0,.58),(-1.6,-.14,.7))
    frame(96,(1.97,-7.72,5.6),(.26,-.4,.52),(1.2,-.46,.51))

if args.shot=='shells':
    conch_collection()
    finish()

# Underwater, archipelago and overpass use the visual direction of three
# original Flow studies. All geometry, surfaces and motion are generated here.
def sky_panel(tints,y=11,width=61,h=35,depth=0,skew=0):
    verts=[(-width,y,-h),(width,y,-h),(width,y,h),(-width,y,h)]
    mat=bpy.data.materials.new('Distance')
    mat.use_nodes=True
    emit=node(mat,'Emission')
    tex=node(mat,'TexCoord')
    initial=node(mat,'SeparateXYZ')
    link(mat,tex.outputs['Generated'],initial.inputs[0])
    add=node(mat,'Math');add.operation='MULTIPLY_ADD'
    link(mat,initial.outputs['X'],add.inputs[0]);add.inputs[1].default_value=skew
    link(mat,initial.outputs['Z'],add.inputs[2])
    ramp=node(mat,'ValToRGB')
    grad=ramp.color_ramp
    grad.interpolation='EASE'
    for j,(pt,c) in enumerate(tints):
        k=grad.elements[j] if j<2 else grad.elements.new(pt)
        k.position=pt;k.color=(*c,1)
    link(mat,add.outputs[0],ramp.inputs[0])
    link(mat,ramp.outputs[0],emit.inputs['Color'])
    link(mat,emit.outputs[0],mat.node_tree.nodes['Material Output'].inputs[0])
    backdrop=sculpt('Distance',verts,[(0,1,2,3)],[mat])
    backdrop.visible_shadow=False
    backdrop.visible_diffuse=False
    backdrop.location.z=depth

def sinking():
    sky_panel([(.16,(.0006,.003,.005)),(.445,(.001,.067,.094)),(.68,(.042,.22,.25)),(.81,(.31,.58,.54))],10,13,8,skew=-.21)
    mats=[metal('Mineral flake',c,.08,.58,9,.063,.21) for c in [(.87,.88,.64),(.58,.88,.86),(.36,.55,.54),(.057,.15,.17)]]
    # Group by settling speed. Vertices vary within each loose irregular floc.
    for k in range(7):
        verts=[];faces=[];ids=[]
        for j in range(127):
            origin=V((R.uniform(-6.7,6.7),R.uniform(-3.6,6),R.uniform(-3.7,4.2)))
            size=R.uniform(.005,.014)
            group=j<36
            if group:size*=R.uniform(1.65,3.7)
            hue=R.choice([0,1,1,2,3] if group else [1,2,2,3,3])
            p=origin
            for _ in range(15 if group else 1):
                loc=len(verts)
                for u in (X,Y,Z,-X,-Y,-Z):verts.append(p+u*size*R.uniform(.34,1.28))
                for a,b,c in [(0,1,2),(1,3,2),(3,4,2),(4,0,2),(0,5,1),(1,5,3),(3,5,4),(4,5,0)]:
                    faces.append((loc+a,loc+b,loc+c));ids.append(hue)
                p=p+V((R.gauss(0,.72),R.gauss(0,.6),R.gauss(-.15,.72)))*size
        cloud=sculpt('Slow settling flocs',verts,faces,mats,ids)
        for i in range(1,97):
            t=(i-1)/95
            cloud.location=(.065*M.sin(k+t*3)-.012*t,.035*M.cos(k/5+t*2),-(.24+.144*k)*t)
            cloud.keyframe_insert(data_path='location',frame=i)
    light((-4,.5,5),O,550,(.52,.92,1),5)
    light((2,-2,4),O,144,(.38,.68,.77),3)
    light((-3,-4,3),O,366,(.5,.73,.84),2)
    cam_data.lens=43
    cam_data.dof.aperture_fstop=.37
    frame(1,(-.2,-8,0),O,(0,-.5,0))
    frame(96,(.15,-7.4,0),O,(0,.45,0))

if args.shot=='marine':
    sinking()
    finish()

def archipelago():
    from mathutils import noise
    from math import sin,cos,exp
    # Sky, foreshore and an open gap between two islands, across an ocean swell.
    sky_panel([(.18,(.35,.43,.46)),(.47,(1.61,1.05,.72)),(.49,(.84,.63,.47)),(.546,(.22,.38,.49))],230,290,210,depth=2)
    water=metal('Blue passage',(.025,.104,.157),.16,.23,575,.13)
    surface(water).inputs['Coat Weight'].default_value=.35
    box((0,52,-.14),(390,345,.28),water)
    light((89,-44,41),O,5.4,(1,.7,.39),.13,'SUN')
    light((-5,-6,38),O,13700,(.63,.82,.96),50)
    light((0,4,74),O,4500,(.8,.84,.98),47)
    sand=metal('Dune',(.67,.52,.25),.02,.95,124,.072)
    cliff=metal('Weathered lava',(.076,.052,.032),.05,.9,126,.14)
    foam=metal('Spume',(.59,.82,.81),.08,.3,38,.4,.33)
    forest=metal('Canopy',(.035,.092,.029),.02,.73,56,.13)
    pines=[metal('Forest',v,.02,.7) for v in [(.057,.131,.023),(.142,.195,.042),(.188,.245,.062),(.018,.087,.028)]]
    def island(cx,cy,scale,h,seed,detail=True):
        n=152 if detail else 77
        vv=[];ff=[];indices=[];trees=[];canopy=[];colors=[]
        def g(x,y):
            return noise.fractal(V((x*2.6+seed,y*3.2,.4)),.88,2.17,5,noise_basis='PERLIN_ORIGINAL')
        def height(x,y):
            u=x/scale;v=y/scale
            hills=(1.-(u*u+v*v*1.43)**.5)+.211*g(u,v)+.068*sin(5*u+2*v)
            return h*(hills-.114)
        haze=metal('Distant coast',(.081,.116,.154),0,1,glow=max(0,cy-12)*.023)
        s=2.54*scale/n
        for j in range(n+1):
            for i in range(n+1):
                x,y=s*(i-n/2),s*(j-n/2)
                z=height(x,y)
                vv.append((cx+x,cy+y,z))
                if j==n or i==n:continue
                p=j*(n+1)+i
                ff.append((p,p+1,p+n+2,p+n+1))
                pitch=abs(z-height(x+s,y))+abs(z-height(x,y+s))
                rocky=pitch>2.1*s
                indices.append((0 if z<.055 and pitch<.052 else 1 if rocky else 3) if detail else 4)
                if not detail or z<.102 or rocky or R.random()<.065:continue
                k=len(trees)
                r=s*R.uniform(.82,1.54)
                center=V((cx+x+R.uniform(-.3,.3)*s,cy+y+R.uniform(-.3,.3)*s,z+r*.32))
                color=R.randrange(4)
                for vec in [X,Y,-X,-Y,Z,-Z]:trees.append(center+vec*r*R.uniform(.78,1.43))
                for m in range(4):
                    a=k+m;b=k+(m+1)%4
                    canopy.extend([(a,b,k+4),(b,a,k+5)]);colors.extend([color,color])
        sculpt('Island',vv,ff,[sand,cliff,foam,forest,haze],indices)
        if canopy:sculpt('Coastal forest',trees,canopy,pines,colors)
    island(-6.4,17,7.4,4.66,11)
    island(8,21,6.8,4.89,9)
    island(-9,-11.9,7.7,5.7,6)
    for k in range(7):island(-51+k*18,74+12*(k%3),17,5+2*(k%3),14+k/3,False)
    cam_data.lens=33
    frame(1,(-2,-19,9.3),(0,14,1.16))
    frame(96,(.3,-15.6,9.55),(0,14,1.25))

if args.shot=='islands':
    archipelago()
    finish()

def anatomy():
    # Sectioned museum bust. The plane lifts to show the cut face.
    porcelain=metal('Ceramic',(.75,.81,.69),.09,.32,68,.005)
    rim=metal('Brass',(.78,.46,.11),.78,.21)
    blue=metal('Left plane',(.039,.26,.31),.28,.27,34,.009)
    sky=metal('Highlight',(.08,.54,.51),.3,.45,glow=.11)
    coral=metal('Landmark',(.87,.14,.074),.24,.34,12,.014)
    slate=metal('Base',(.014,.029,.05),.54,.36,47,.015)
    box((0,0,-.21),(40,40,.42),slate,.055)
    rod((0,0,0),(0,0,.27),2.09,slate,128,.06)
    ring((0,0,.25),Z,2.04,.023,rim)
    rod((0,0,.26),(0,0,1.43),.073,rim)
    # Facing the viewer, so the model's left lies toward screen right.
    bands=[(.71,.82,.41),(.92,1.06,.52),(1.31,1.03,.55),(1.76,.92,.56),(2.22,1.0,.63),(2.66,1.13,.68),(3.22,1.19,.67),(3.65,1.36,.58),(3.92,1.31,.56),(4.06,1.12,.49),(4.17,.63,.44),(4.34,.41,.41),(4.72,.39,.38)]
    def half(a,b,material):
        v=[];f=[];n=80
        for j in range(a,b+1):
            h,x,y=bands[j]
            for k in range(n):
                ang=2*pi*k/n
                v.append((x*cos(ang),y*sin(ang),h))
                if j<b:
                    t=(j-a)*n+k;u=(j-a)*n+(k+1)%n
                    f.append((t,u,u+n,t+n))
        f.extend([tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
        obj=sculpt('Torso section',v,f,[material])
        for face in list(obj.data.polygons)[-2:]:face.use_smooth=False
        mod=obj.modifiers.new('Fine rim','BEVEL')
        mod.width=.036;mod.segments=3;mod.limit_method='ANGLE'
        return obj
    from math import cos,sin
    half(0,5,porcelain)
    top=half(5,len(bands)-1,blue)
    pieces=[top]
    for side in (-1,1):
        lung=sphere((side*.62,.048,2.675),1,sky,56)
        lung.scale=(.40,.422,.023)
        cap=sphere((side*.64,-.48,3.3),1,sky,48)
        cap.scale=(.38,.15,.59);cap.rotation_euler.y=-side*.21
        pieces.append(cap)
    heart=sphere((.123,-.298,2.675),1,coral,56)
    heart.scale=(.205,.183,.024)
    symbol=sphere((.206,-.60,2.99),1,coral,48);symbol.scale=(.22,.16,.285)
    pieces.append(symbol)
    border=ring((0,0,2.67),Z,1.11,.029,rim)
    border.scale.y=.606
    rod((0,.38,2.65),(0,.38,2.695),.107,porcelain)
    for obj in pieces:
        obj.keyframe_insert(data_path='location',frame=1)
        obj.location+=V((0,.48,1.27))
        obj.keyframe_insert(data_path='location',frame=83)
    light((3,-4,7),Z*3,630,(1,.84,.64),4)
    light((-4,-4,3),Z*3,388,(.45,.64,1),3)
    light((-1,4,5),Z*3,431,(.44,.95,1),3)
    cam_data.lens=51
    cam_data.dof.aperture_fstop=.62
    frame(1,(-3,-12.35,5.76),(0,0,2.65),(0,-.4,3))
    frame(96,(1.28,-8.55,8.34),(0,0,3.04),(0,-.1,2.66))
if args.shot=='planes':
    anatomy()
    finish()

def passage():
    from math import sin,cos,sqrt
    sky_panel([(.16,(.11,.19,.25)),(.46,(1,.87,.71)),(.72,(.42,.59,.75))],163,310,134)
    dirt=metal('Meadow',(.108,.191,.037),.016,.91,104,.097)
    alpine=metal('Fir understory',(.04,.065,.022),.02,.8,96,.16)
    asphalt=metal('Bitumen',(.041,.046,.052),.11,.76,245,.009)
    wall=metal('Fieldstone',(.29,.255,.194),.07,.84,168,.016)
    paint=metal('Paint',(.89,.851,.69),.025,.57,32,.039)
    double=metal('Traffic yellow',(.94,.59,.15),.02,.55)
    fir=[metal('Fir',c,.015,.83) for c in [(.018,.056,.018),(.028,.09,.039),(.059,.13,.044),(.08,.135,.028)]]
    brush=[metal('Grass',c,.02,.84) for c in [(.3,.36,.056),(.19,.29,.051),(.45,.39,.052),(.63,.43,.104)]]
    ridge=metal('Foothills',(.144,.185,.217),.03,.92,glow=.6)
    for i in range(-5,6):
        hill=sphere((i*19,132,-6),1,ridge,64)
        hill.scale=(38,12,21+6*sin(i*1.4))
    box((0,31,-.41),(185,182,.8),alpine)
    box((0,35,.012),(9,185,.067),asphalt,.015)
    for x in [-4,4,-.104,.104]:box((x,35,.05),(.1,184,.007),paint if abs(x)>1 else double)
    # Arch and soil cover are continuous with the lateral meadow.
    def crest(x):return max(0,5.8-.0185*x*x)
    def hollow(x):return 4.87*sqrt(max(0,1-(x/7.52)**2)) if abs(x)<7.52 else -.06
    p=[];f=[];indices=[]
    for j in range(361):
        x=(j-180)/10
        for y,z in [(-1.5,hollow(x)),(11,hollow(x)),(11,crest(x)),(-1.5,crest(x))]:p.append((x,y,z))
        if not j:continue
        for i in range(4):
            a=(j-1)*4+i;b=(j-1)*4+(i+1)%4
            f.append((a,a+4,b+4,b));indices.append(int(i==2))
    sculpt('Wildlife crossing',p,f,[wall,dirt],indices,False)
    mesh=[];faces=[];col=[]
    for j in range(27700):
        x=R.uniform(-17.69,17.69);y=R.uniform(-1.4,10.9);z=crest(x)-.008
        radius=.057+R.random()*.125
        h=R.uniform(.12,.58)*(.43 if abs(y-4.6)<.83 else 1.)
        start=len(mesh)
        mesh.extend([(x-radius,y,z),(x+radius,y,z),(x+.11,y+.08,z+h)])
        faces.append((start,start+1,start+2));col.append(R.randrange(4))
    sculpt('Tufts',mesh,faces,brush,col,False)
    v=[];idx=[];colors=[]
    bark=metal('Trunk',(.066,.028,.013),0,.91)
    for k in range(2170):
        x=R.choice([-1,1])*R.uniform(5.1,51)
        y=R.uniform(-24,93)
        crossing=-2.75<y<12
        if abs(x)<9.7 and -7<y<16:continue
        if abs(x)<18 and crossing and (not -1<y<10.55 or R.random()>.21):continue
        z=crest(x) if crossing else 0
        h=R.uniform(3.1,8.5)*(.33 if crossing else 1)
        if abs(x)<10 and y<12:h*=.7
        tint=R.randrange(4)
        a=len(v)
        for t in range(4):v.append((x+.021*h*cos(t*pi/2),y+.021*h*sin(t*pi/2),z-.09))
        v.append((x,y,z+.75*h))
        for t in range(4):
            idx.append((a+t,a+(t+1)%4,a+4));colors.append(4)
        rings=9 if y<24 else 6
        n=22 if y<24 else 9
        for j in range(rings):
            a=len(v);r=h*(.241-.196*j/(rings-1));u0=R.random()*pi
            for t in range(n):
                u=t*2*pi/n+u0
                w=r*R.uniform(.64,1.21)*(.62 if t%2 else 1)
                v.append((x+w*cos(u),y+w*sin(u),z+h*(.094+.73*j/(rings-1)+R.uniform(-.054,.03))))
            v.append((x,y,z+h*(.373+.65*j/(rings-1))))
            for t in range(n):
                idx.append((a+t,a+(t+1)%n,a+n));colors.append(tint)
            idx.append(tuple(range(a+n-1,a-1,-1)));colors.append(tint)
    sculpt('Fir woods',v,idx,fir+[bark],colors,False)
    light((-56,-25,46),O,6,(1,.79,.51),.108,'SUN')
    light((9,-12,40),O,18044,(.72,.83,1),52)
    cam_data.lens=36
    frame(1,(10,-32,21),(0,6,3.9))
    frame(96,(3,-26,17.1),(0,5,4.34))

if args.shot=='corridor':
    passage()
    finish()

def foliage():
    colors=[(.048,.146,.009),(.134,.299,.021),(.028,.113,.025),(.091,.182,.002)]
    leaves=[]
    for c in colors:
        m=metal('Pane',c,.04,.44,71,.015,glow=.24)
        tex=node(m,'TexNoise')
        tex.inputs['Scale'].default_value=9
        tex.inputs['Detail'].default_value=5
        ramp=node(m,'ValToRGB')
        a,b=ramp.color_ramp.elements
        a.color=(*(v*.29 for v in c),1);a.position=.19
        b.color=(*(v*1.63 for v in c),1);b.position=.79
        link(m,tex.outputs['Fac'],ramp.inputs[0])
        link(m,ramp.outputs['Color'],surface(m).inputs['Base Color'])
        surface(m).inputs['Subsurface Weight'].default_value=.18
        leaves.append(m)
    return leaves,metal('Midrib',(.29,.427,.054),.03,.37,37,.014,.24)

def blade(p,spine,width,normal,mat,rib,style=0,detail=0):
    p,spine=V(p),V(spine)
    v=V(normal).cross(spine).normalized()
    u=spine.normalized().cross(v)
    length=spine.length
    def point(t,z,extra=0):
        breadth=width*max(.0001,M.sin(pi*t))**(.68 if style!=2 else .96)
        if style==1:breadth*=.86+.14*M.sin(9*pi*t+.17*z)
        if style==2:breadth*=.97+.03*(t*33%1)
        h=M.sin(1.34*pi*t)*length*.065+.09*width*M.sin(2*pi*t)*z*z
        h+=.21*breadth*abs(z)+.024*breadth*M.sin(t*41+2*z)*z*z+.105*breadth*z*(t-.5)
        return p+spine*t+v*(breadth*z)+u*(h+extra)
    verts=[];faces=[]
    n=[12,44,112][detail]
    m=[4,10,30][detail]
    for j in range(n+1):
        for i in range(m+1):
            verts.append(point(j/n,2*i/m-1))
            if i<m and j<n:
                a=j*(m+1)+i;faces.append((a,a+m+1,a+m+2,a+1))
    sculpt('Blade',verts,faces,[mat])
    if detail:
        cv=bpy.data.curves.new('Leaf network','CURVE')
        cv.dimensions='3D';cv.bevel_depth=.009*length;cv.bevel_resolution=2;cv.resolution_u=3
        def sprig(pts,radius):
            c=cv.splines.new('POLY');c.points.add(len(pts)-1)
            for i,(k,pt) in enumerate(zip(c.points,pts)):
                k.co=(*pt,1);k.radius=radius*(1-.94*i/(len(pts)-1))
        sprig([point(j/51,0,.0006*length) for j in range(52)],1.1)
        for sign in (-1,1):
            for k in range(9):
                t0=.05+.094*k+(0 if sign<0 else .019)
                def location(b,d=0):
                    t=t0+(1-t0)**.5*(.138*b+.106*b*b)+d
                    return point(t,sign*b,.0005*length)
                sprig([location(j/29) for j in range(30)],.35)
                if detail==2:
                    for z in range(6):
                        b=.17+.119*z
                        sprig([location(b+i*.012,i*.004) for i in range(14)],.088)
        obj=bpy.data.objects.new('Venation',cv)
        S.collection.objects.link(obj);obj.data.materials.append(rib)
    return point

def venation():
    leaves,vein=foliage()
    mat=metal('Dew',(.74,.93,.66),.025,.052)
    surface(mat).inputs['Transmission Weight'].default_value=.996
    surface(mat).inputs['IOR'].default_value=1.333
    leaf=blade((-3.2,-.63,0),(6.2,1.34,.59),1.72,Z,leaves[1],vein,2,2)
    for t,b,r in [(.48,.14,.186),(.55,.25,.083),(.62,-.53,.139),(.32,-.49,.1)]+[
        (R.uniform(.06,.94),R.uniform(-.92,.89),R.uniform(.014,.049)) for i in range(41)]:
        a=sphere(leaf(t,b,r*.38),r,mat,32);a.scale.z=.81
    for j in range(23):
        p=(R.uniform(-9,7),R.uniform(-4,8),R.uniform(-5,-1.7))
        blade(p,(R.uniform(-4,4),R.uniform(-3,4),R.uniform(-1,.8)),R.uniform(.7,2),Z,R.choice(leaves),vein,0,0)
    for j in range(26):
        sphere((R.uniform(-6,6),R.uniform(-3,8),R.uniform(-7,-5)),R.uniform(.013,.073),vein,12)
    light((2.2,4.3,4.8),O,750,(1,.88,.54),1.85)
    light((-4,1,3),O,252,(.57,.78,.93),3)
    light((1,-1,-2),O,128,(.84,1,.44),2)
    cam_data.lens=65;cam_data.dof.aperture_fstop=.245
    frame(1,(-2.54,-5.2,5.35),(-.55,0,.46),leaf(.48,.14,.16))
    frame(96,(.81,-4.26,4.28),(.46,.12,.56),leaf(.62,-.53,.1))

if args.shot=='veins':
    venation()
    finish()

def greenhouse():
    from math import sin,cos
    leaves,rib=foliage()
    frame_m=metal('Enamel',(.036,.081,.095),.58,.32)
    copper=metal('Copper',(.348,.154,.072),.76,.3)
    tile=metal('Wet walkway',(.083,.076,.061),.17,.29,13,.027)
    tin=metal('Trough',(.189,.236,.157),.48,.42,29,.01)
    dark=metal('Bed',(.052,.019,.006),.04,.9,48,.039)
    sky_panel([(.32,(.108,.29,.265)),(.504,(1.9,1.68,1.1)),(.65,(.62,1.14,1.84))],26,38,24)
    box((0,4,-.27),(128,125,.48),dark)
    for j in range(22):
        box((0,j*.98-6,-.038),(2.1,.972,.072),tile,.006)
    for s in (-1,1):
        x=2.48*s
        box((x,4,.55),(2.92,24,1.16),tin,.049)
        box((x,4,1.15),(2.78,23.84,.12),dark,.027)
        box((1.04*s,4,1.21),(.12,24,.081),copper,.021)
        box((4.09*s,4,4.54),(.12,24,.17),frame_m,.015)
        rod((2.51*s,-7,4.36),(2.51*s,16,4.36),.056,copper)
        for i in range(-2,7):
            y=2.5*i
            box((s*4.09,y,2.27),(.12,.14,4.54),frame_m,.015)
            rod((s*4.09,y,4.55),(0,y,6.44),.073,frame_m)
            rod((s*4.09,y,2.93),(s*2.53,y,5.25),.042,frame_m)
        for h in [1.58,3.02]:box((s*4.09,4,h),(.07,24,.061),frame_m)
        for j in range(34):
            for row in range(3):
                y=-5.8+j*.656+R.uniform(-.09,.09)
                x=s*(1.49+row*.928+R.uniform(-.17,.17))
                h=R.uniform(.67,1.73)
                rod((x,y,1.16),(x,y,1.2+h),.021,rib,8)
                for i in range(8):
                    a=i*2.4+j
                    L=R.uniform(.49,.98)*(.79 if i>5 else 1)
                    pos=V((x,y,1.2+h*(.17+i*.114)))
                    branch=V((cos(a),sin(a),R.uniform(-.19,.57)))*L
                    blade(pos,branch,L*.2,Z,R.choice(leaves),rib,(i//3)%3,0)
    for x in [-3,-1.8,-.7,.7,1.8,3]:
        box((x,16,2.6),(.14,.14,5.2),frame_m)
    box((0,16,3.1),(8.2,.15,.11),frame_m)
    rod((0,-8,6.43),(0,17,6.43),.08,frame_m)
    for j in range(65):
        y=R.uniform(17,25)
        obj=sphere((R.uniform(-14,14),y,R.uniform(-.74,1)),R.uniform(.51,1.74),R.choice(leaves),14)
        obj.scale.z=R.uniform(1.21,2.07)
    light((14,6,9),O,5.95,(1,.82,.56),.043,'SUN')
    light((2,0,7),O,790,(.7,.8,1),9)
    light((0,10,6),O,830,(.9,.81,.64),8)
    S.world.color=(.072,.097,.145)
    cam_data.lens=24;cam_data.dof.aperture_fstop=.36
    frame(1,(-.42,-4.7,2.04),(.38,5,2.71),(1,-1.5,2))
    frame(96,(.29,-2.06,2.47),(-.18,6,2.24),(-.3,5,2))
    bloom(1.3)
if args.shot=='canopy':
    greenhouse()
    finish()

def folio():
    leaves,rib=foliage()
    paper=metal('Cotton paper',(.734,.604,.398),.016,.78,283,.012)
    margin=metal('Pale edge',(.875,.771,.568),.014,.74,192,.008)
    board=metal('Walnut',(.101,.039,.016),.18,.45,47,.021)
    brass=metal('Pin',(.621,.341,.126),.89,.24,29,.006)
    ink=metal('Engraving',(.093,.062,.031),.05,.69)
    binding=metal('Bookcloth',(.012,.078,.068),.17,.51,84,.04)
    box((0,0,-.42),(22,22,.38),board,.02)
    for j in range(-2,3):
        x=3.69*j
        box((x,0,-.144),(3.56,6.32,.153),binding,.047)
        box((x,0,-.048),(3.38,6.15,.079),margin,.019)
        box((x,0,0),(3.36,6.12,.022),paper,.005)
        for s in [-1,1]:
            box((x+s*1.498,0,.013),(.008,5.75,.002),ink)
            box((x,s*2.873,.013),(3,.008,.002),ink)
        for i in range(25):
            h=.135 if i%5==0 else .075 if i%2==0 else .039
            box((x+i*.1-1.2,-2.63+h*.5,.016),(.013,h,.005),ink)
        # An illustrative museum mount with a paper strap over the petiole.
        i=(j+1)%3
        p=V((x-.31,-1.46,.105))
        blade(p,(.57,3.92,.16),[1.07,1.19,.78][i],Z,leaves[[2,1,3][i]],rib,i,2)
        rod((x-.44,-2.27,.049),p,.033,rib)
        box((x-.386,-1.91,.129),(.57,.22,.034),margin,.006,.07)
        for s in [-1,1]:
            sphere((x-.386+s*.22,-1.91+.015*s,.15),.051,brass)
            rod((x-.386+s*.22,-1.91+.015*s,.02),(x-.386+s*.22,-1.91+.015*s,.15),.012,brass)
    light((-5,4,5),O,1180,(1,.868,.68),2.35)
    light((5,-1,6),O,545,(.72,.86,1),5.5)
    S.world.color=(.126,.103,.091)
    cam_data.lens=52;cam_data.dof.aperture_fstop=.43
    frame(1,(-3.33,-6.08,13.21),(-1.02,.16,.19),(-1.72,.04,.47))
    frame(96,(2.62,-2.56,13.07),(.99,.22,.28),(.84,.11,.53))

if args.shot=='flora':
    folio()
    finish()

def meadow():
    from math import sin,cos,sqrt
    leaves,rib=foliage()
    honey=metal('Florets',(.922,.386,.019),.06,.53,47,.007,.075)
    brown=metal('Core',(.341,.09,.004),.072,.47,58,.018)
    mauve=metal('Ray',(.541,.099,.221),.08,.43,56,.012,.16)
    rose=metal('Petal',(.769,.263,.384),.048,.42,43,.01,.27)
    yellow=metal('Bumblebee band',(.925,.389,.011),.09,.51,83,.013)
    jet=metal('Velvet',(.018,.011,.006),.118,.53,83,.011)
    eye=metal('Eye',(.007,.012,.017),.41,.19,94,.0007)
    wing=metal('Chitin',(.387,.35,.302),.06,.245,126,.002)
    surface(wing).inputs['Transmission Weight'].default_value=.82
    surface(wing).inputs['IOR'].default_value=1.38
    for m in [mauve,rose,honey]:surface(m).inputs['Subsurface Weight'].default_value=.27
    def oval(p,size,m,axis=Z,n=24):
        o=sphere(p,1,m,n)
        o.scale=size
        o.rotation_euler=V(axis).to_track_quat('Z','Y').to_euler()
        return o
    def blossom(pos,r,hero=False):
        p=V(pos);rod(p-Z*6,p,.057*r,leaves[1],14)
        for k in range(17):
            a=2*pi*k/17;d=V((cos(a),sin(a),0))
            blade(p+d*.47*r-Z*.09*r,(d*R.uniform(1.55,1.83)-Z*R.uniform(.25,.89))*r,
                r*.376,Z,rose if k%3 else mauve,rib,0,0)
        oval(p,(.818*r,.818*r,.437*r),brown if hero else honey)
        if hero:
            for j in range(430):
                t=j/430;d=V((cos(j*2.4)*sqrt(t),sin(j*2.4)*sqrt(t),sqrt(1-t)))
                at=V((.819*d.x,.819*d.y,.44*d.z))
                oval(at,(.041,.041,R.uniform(.062,.101)),honey if j%6 else brown,d,10)
    for i in range(45):
        sphere((R.uniform(-11,11),R.uniform(-6,12),R.uniform(-5,-3.96)),R.uniform(1,2.11),R.choice(leaves),12)
    for p in [(-3.43,1.82,-1.05),(3.83,3.48,-.64),(.71,6.93,.59),(-5.68,6.32,1.12),(3.66,-2.49,-1.11)]:
        blossom(p,R.uniform(.78,1.14))
    blossom(O,1,True)
    # The legs emerge from the thorax. Two smaller hindwings under the forewings.
    oval((-.112,0,.851),(.301,.284,.344),yellow,X,48)
    oval((-.132,0,.859),(.307,.289,.187),jet,X,48)
    oval((.269,0,.717),(.199,.227,.221),jet,Z,40)
    # Individual short filaments follow the thorax rather than the camera.
    hairs=bpy.data.curves.new('Thorax coat','CURVE')
    hairs.dimensions='3D';hairs.bevel_depth=.0027;hairs.bevel_resolution=0
    hairs.materials.append(yellow);hairs.materials.append(jet)
    for i in range(12300):
        u=R.uniform(-1,1);a=R.uniform(0,2*pi);r=sqrt(1-u*u)
        d=V((u,r*cos(a),r*sin(a)))
        at=V((-.112+.343*d.x,.303*d.y,.851+.288*d.z))
        if at.z<.711:continue
        c=hairs.splines.new('POLY');c.points.add(1)
        c.material_index=int(-.273<at.x<.004)
        c.points[0].co=(*at,1)
        c.points[1].co=(*(at+(d-X*.49+Y*R.uniform(-.25,.25))*R.uniform(.017,.049)),1)
        c.points[1].radius=.13
    S.collection.objects.link(bpy.data.objects.new('Coat',hairs))
    for j in range(6):
        u=j/5
        oval((-.416-u*.655,0,.906+u*.198),(.29-.176*u*u,.29-.176*u*u,.204 if j<5 else .121),
             yellow if j in (1,2) else jet,(-1,0,.27),38)
    for s in (-1,1):
        oval((.365,s*.155,.763),(.074,.102,.136),eye,(.26,0,1),32)
        shoulder=V((-.14,s*.138,1.026))
        for m in [0,1]:
            axis=V((-.71-.355*m,s*(.57-.12*m),.274+.202*m))
            # Thin wings with a central vein and a pair of forks.
            wing_obj=oval(shoulder+axis*.5,(.176+m*.042,.005,axis.length*.5),wing,axis,38)
            wing_obj.rotation_euler=axis.to_track_quat('Z','Y').to_euler()
            rod(shoulder,shoulder+axis*.91,.008,brown,8)
            lateral=Z.cross(axis).normalized()
            for k in (-1,1):
                rod(shoulder+axis*.31,shoulder+axis*.756+k*lateral*.125,.005,brown,8)
        elbow=V((.509,s*.095,.906))
        rod((.399,s*.079,.852),elbow,.017,jet,14)
        rod(elbow,(.736,s*.204,.8),.013,jet,14)
        for j in range(3):
            leg=[(.018-j*.12,s*.127,.712),(.209-j*.268,s*.317,.673),(.277-j*.343,s*.416,.385),(.479-j*.501,s*.469,.302)]
            for k in range(3):rod(leg[k],leg[k+1],[.041,.034,.019][k],jet,12)
            if j==2:oval((V(leg[1])+V(leg[2]))*.5,(.078,.074,.151),honey,V(leg[1])-V(leg[2]))
    light((-1.1,3,4),O,775,(1,.836,.531),1.52)
    light((2.35,-3.21,3.4),O,352,(.857,.876,1),3.2)
    light((6,5,3),O,3.41,(1,.913,.741),.18,'SUN')
    S.world.color=(.123,.145,.113)
    cam_data.lens=56;cam_data.dof.aperture_fstop=.24
    frame(1,(3.94,-5.71,4.47),(-.16,0,.491),(.18,-.14,.72))
    frame(96,(1.18,-4.65,2.79),(-.23,0,.749),(.298,-.118,.67))
    bloom(1.7)

if args.shot=='visits':
    meadow()
    finish()

def river_country(crossing=False):
    from math import sin,cos,sqrt
    # A continuous corrugated surface falls below water along a winding channel.
    river=metal('Snowmelt',(.011,.082,.092),.12,.166,379,.018,.014)
    bed=metal('Gravel',(.216,.163,.098),.037,.87,236,.061)
    moss=metal('Shrub',(.119,.159,.036),.028,.82,94,.056)
    bark=metal('Bark',(.092,.043,.021),.029,.75)
    shades=[metal('Crown',c,.04,.78,168,.068) for c in [
        (.306,.051,.006),(.617,.191,.001),(.66,.329,.009),(.33,.296,.022),(.157,.251,.019),
        (.037,.093,.032),(.019,.063,.021),(.052,.136,.024)]]
    def mid(y):return sin(.195*y+.49)*7.48+1.16*sin(.36*y)
    def h(x,y):
        bank=abs(x-mid(y))-(2.97+sin(.437*y+.17)*.61)
        rough=.09*sin(1.13*x+3.9*y)+.055*cos(x*5.22-3*y)+.13*sin(2*x-1.24*y)
        z=.236*min(1+max(0,bank)**.82,bank)+rough+.072*max(bank,0)*sin(y*.18+x*.41)
        if crossing and abs(y-4)<2.8:
            k=min(1,max(0,2.8-abs(y-4)))*min(1,max(0,abs(x-8)-3.9))
            z=z*(1-k)+1.41*k
        return z
    # Low ripples break up the sky reflection.
    verts=[];faces=[]
    for i in range(381):
        for j in range(181):
            x=.166*j-15;y=.166*i-32
            z=.013*sin(6.3*x+1.28*y+1.47*sin(1.26*y))+.011*sin(4.27*x-1.93*y+sin(.49*x+y))+R.uniform(-.024,.024)
            a=len(verts);verts.append((x,y,z))
            if i<380 and j<180:faces.append((a,a+1,a+182,a+181))
    sculpt('Current',verts,faces,[river])
    # Break up broad crowns with patches of light and shadow.
    for m in shades:
        base=surface(m).inputs['Base Color']
        c=base.default_value[:3]
        noise=node(m,'TexNoise');noise.inputs['Scale'].default_value=255
        noise.inputs['Detail'].default_value=6
        noise.inputs['Roughness'].default_value=.72
        gate=node(m,'ValToRGB')
        lo,hi=gate.color_ramp.elements
        lo.position=.385;lo.color=(*(v*.21 for v in c),1)
        hi.position=.634;hi.color=(*(v*1.29 for v in c),1)
        link(m,noise.outputs[0],gate.inputs[0])
        link(m,gate.outputs[0],base)
    verts=[];faces=[];col=[]
    for i in range(361):
        y=.228*i-40
        for j in range(301):
            x=.219*j-32
            z=h(x,y)
            a=len(verts);verts.append((x,y,z))
            if j<300 and i<360:
                faces.append((a,a+1,a+302,a+301));col.append(int(z>.242+R.random()*.29))
    sculpt('Reserve',verts,faces,[bed,moss],col)
    verts=[];faces=[];col=[]
    def crown(x,y,z,r,H,k):
        a=len(verts);n=9;tw=R.uniform(0,pi)
        for j in range(6):
            for t in range(n):
                u=2*pi*t/n+tw+j*.15
                w=r*sin(pi*(j+.11)/5.22)**.64*R.uniform(.77,1.22)
                verts.append((x+w*cos(u),y+w*sin(u),z+H*(.4+j*.112+R.uniform(-.051,.049))))
                if j and t<n:
                    b=a+(j-1)*n+t;c=a+(j-1)*n+(t+1)%n
                    faces.append((b,c,c+n,b+n));col.append(k)
        faces.append(tuple(range(a+5*n,a+6*n)));col.append(k)
    for j in range(4220):
        x=R.uniform(-30,30);y=R.uniform(-32,40)
        z=h(x,y)
        if z<.37 or (crossing and abs(y-4)<2.83):continue
        size=R.uniform(.49,1.09)*(.27 if crossing and y<6 and -4<x<20 else .68 if crossing else 1)
        k=int(4+2.4*sin(.35*x-.19*y)+R.uniform(-2,2))%8
        H=R.uniform(3.3,5.41)*size
        crown(x,y,z,size,H,k)
        for l in range(3):
            u=l*2.094+j
            crown(x+size*.679*cos(u),y+size*.679*sin(u),z,.57*size,H*R.uniform(.73,1.03),k)
        a=len(verts)
        for t in range(5):verts.append((x+.086*cos(2*pi*t/5),y+.086*sin(2*pi*t/5),z-.12))
        verts.append((x,y,z+H*.71))
        for t in range(5):
            faces.append((a+t,a+(t+1)%5,a+5));col.append(8)
    sculpt('Autumn canopy',verts,faces,shades+[bark],col)
    light((11,5,12),O,5.92,(1,.831,.61),.069,'SUN')
    light((-16,-8,21),O,9261,(.68,.819,1),17)
    S.world.color=(.356,.427,.52)
    cam_data.lens=39
    frame(1,(-11.7,-14,45),(-2,-2,1))
    frame(96,(3.8,-4.9,37),(1.15,4.77,.74))

if args.shot=='reserve':
    river_country()
    finish()

def workshop_metals():
    return (metal('Pale ceramic',(.63,.669,.677),.34,.29,147,.006),
        metal('Black anodized',(.027,.045,.067),.79,.317,104,.015),
        metal('Milled edge',(.418,.477,.546),.83,.242,171,.008),
        metal('Gold foil',(.662,.226,.023),.773,.32,61,.024),
        metal('Status',(.053,.604,.766),.216,.17,glow=2.85),
        metal('Indicator',(.918,.316,.021),.106,.2,glow=2.16))

def expedition_rover():
    from math import sin,cos
    white,dark,al,gold,blue,amber=workshop_metals()
    ground=metal('Regolith',(.338,.121,.054),.019,.91,375,.26)
    dust=[metal('Rock',c,.04,.82,17,.039) for c in [(.249,.096,.039),(.131,.058,.021),(.406,.127,.052)]]
    lens=metal('Lens',(.013,.085,.127),.59,.107)
    sky_panel([(.2,(.42,.158,.091)),(.506,(1.164,.716,.465)),(.69,(.46,.207,.134))],66,221,109)
    box((0,0,-.04),(191,161,.078),ground)
    for j in range(18):
        obj=sphere((3*j-28,32+R.uniform(0,14),-1),1,dust[j%3],30)
        obj.scale=(R.uniform(6,11),6,R.uniform(2,6))
    v=[];idx=[];colors=[]
    for j in range(1540):
        x=R.uniform(-9,9);y=R.uniform(-6,17);a=len(v);k=j%3
        r=.013+.22*R.random()**5
        if abs(x)<2 and abs(y)<2:r*=.14
        for i in range(7):
            rad=r*R.uniform(.63,1.23)
            v.append((x+rad*cos(i*2*pi/7),y+rad*sin(i*2*pi/7),-.002))
        v.extend([(x-.18*r,y+.09*r,.77*r),(x+.37*r,y-.17*r,.68*r)])
        for i in range(7):
            idx.append((a+i,a+(i+1)%7,a+(7 if i in (1,2,3,4) else 8)));colors.append(k)
        idx.extend([(a+1,a+7,a+8),(a+5,a+8,a+7)]);colors.extend([k,k])
    sculpt('Pebbles',v,idx,dust,colors,False)
    # Fixed survey pose with three wheel stations down each side.
    box((0,0,.974),(1.64,2.11,.566),white,.063)
    box((0,0,1.09),(1.69,2.126,.055),gold,.014)
    box((0,0,1.29),(1.84,2.24,.11),al,.029)
    for s in [-1,1]:
        x=s*1.19
        p=V((s*.984,0,.848))
        rod((0,0,.848),p,.087,dark)
        rod(p,(x,-1.17,.391),.072,al);rod(p,(x,.67,.623),.067,al)
        for j in (-1,0,1):
            y=j*1.17
            if j>=0:rod((x,.67,.623),(x,y,.391),.056,al)
            o=V((x,y,.389))
            rod(o-X*.184,o+X*.184,.362,dark,56,.019)
            for i in range(21):
                a=i*2*pi/21
                rib=box(o+V((0,-sin(a),cos(a)))*.37,(.368,.036,.033),al,.004)
                rib.rotation_euler.x=a
            ring(o+X*s*.195,X,.281,.025,al)
            rod(o,o+X*s*.216,.137,al)
            for i in range(9):
                a=i*2*pi/9;d=V((0,cos(a),sin(a)))
                rod(o+X*s*.184+d*.085,o+X*s*.184+d*.272,.019,al)
            rod(o+X*s*.21,o+X*s*.231,.049,gold)
        box((.593*s,.314,1.427),(.468,1.24,.169),gold,.032)
        for j in range(8):
            box((.594*s,j*.139-.192,1.534),(.435,.114,.042),al,.007)
        box((s*.563,-1.081,.935),(.27,.077,.125),dark,.013)
        rod((s*.563,-1.088,.935),(s*.563,-1.149,.935),.047,lens)
    for z in (.793,1.196):
        for i in range(11):
            x=.747-i*.1494
            rod((x,-1.033,z),(x,-1.071,z),.016,al,8)
    for i in range(9):box((i*.059-.23,-1.071,.906),(.026,.031,.148),dark,.006)
    for i in (-1,1):
        for k in (-1,1):
            center=V((1.19*i,-1.17,.389))
            offset=X*k
            ring(center+offset*.188,X,.184,.017,al)
            rod(center,center+offset*.21,.071,al)
    rod((-.4,-.661,1.275),(-.4,-.661,2.41),.075,white)
    for z in (1.491,2.28):rod((-.4,-.661,z),(-.4,-.661,z+.059),.122,al)
    box((-.4,-.71,2.436),(.747,.413,.346),white,.049)
    for x in [-.587,-.213]:
        rod((x,-.87,2.43),(x,-1.01,2.43),.128,dark,48,.008)
        rod((x,-1.01,2.43),(x,-1.015,2.43),.089,lens)
        ring((x,-1.009,2.43),Y,.111,.006,al)
    rod((.172,.366,1.279),(.172,.366,1.95),.044,al)
    dish=V((.172,.366,1.92));axis=V((.58,.16,.89)).normalized()
    rod(dish,dish+axis*.159,.33,white,52,.031)
    ring(dish+axis*.143,axis,.328,.014,dark)
    rod((.68,-.714,1.3),(.68,-.714,2.17),.019,dark)
    box((.68,-.714,2.13),(.047,.047,.146),amber,.009)
    light((7,3,4.6),O,7.07,(1,.776,.568),.053,'SUN')
    light((-3,-5,6),O,641,(.914,.811,.746),4.1)
    S.world.color=(.381,.227,.16)
    cam_data.lens=45;cam_data.dof.aperture_fstop=.38
    frame(1,(-5.09,-6.88,2.96),(-.09,0,1.14),(-.599,-.98,1.53))
    frame(96,(-2.81,-7.63,1.31),(-.124,-.27,1.31),(-.433,-.823,2.39))
    bloom(1.6)

if args.shot=='rover':
    expedition_rover()
    finish()

def studio_day(d=1,warm=.9):
    light((-4,2.6,5.2),O,489*d,(.56,.84,1),2.2)
    light((3.4,2,4.3),O,712*d,(1,warm,.525),2.06)
    light((.9,-4.4,5),O,422*d,(.75,.82,1),4.6)
    S.world.color=(.121,.179,.241)
    bloom(1.1)

def gantry():
    ceramic,carbon,al,brass,ice,gold=workshop_metals()
    oxide=metal('Pallet enamel',(.073,.292,.373),.53,.28,48,.009)
    box((0,0,-.373),(41,31,.2),carbon)
    for j in range(-3,4):
        for i in range(-4,5):box((i*1.98,j*1.84,-.19),(1.964,1.824,.15),oxide if j%3==0 else carbon,.034)
    for j in range(3):
        x=(j-1)*1.77
        box((x,2,.0),(1.38,12,.22),al,.042)
        for n in range(38):
            y=n*.284-3.823
            rod((x-.64,y,.141),(x+.64,y,.141),.129,carbon,22,.013)
        for s in (-1,1):
            box((x+s*.659,1.66,.217),(.086,12,.309),al,.026)
            box((x+s*.659,1.66,.378),(.037,12,.014),gold if j==1 else ice)
        for n in range(5 if j!=1 else 4):
            y=R.uniform(-.03,.03)+n*1.91+[-2.61,-.81,-1.48][j]
            p=V((x,y,.274))
            pallet=bpy.data.objects.new('Queue parcel',None);S.collection.objects.link(pallet)
            def add(o):
                o.parent=pallet
            add(box(p+Z*.272,(1.185,1.073,.54),[oxide,ceramic,brass][j],.054))
            for s in [-1,1]:
                add(box(p+X*.408*s+Z*.27,(.074,1.087,.56),carbon,.014))
            add(box(p+Z*.576,(.509,.65,.068),carbon,.018))
            for k in range([2,3,1][j]):
                add(box(p+Z*.613+Y*(k*.156-.156),(.355,.071,.014),gold if j==1 else ice,.006))
            add(box(p-Y*.539+Z*.263,(.336,.03,.107),al,.013))
            for t in (1,42,45,96):
                pallet.location.y=(-2.61 if j==1 else -.61)*(t-1)/95
                pallet.keyframe_insert(data_path='location',frame=t)
    for y in (-.54,3.97,6.26):
        for s in (-1,1):
            x=2.84*s
            box((x,y,.942),(.3,.57,2.46),ceramic,.044)
            box((x,y-.295,1.086),(.117,.014,1.524),ice,.016)
        box((0,y,2.296),(5.98,.56,.331),al,.057)
        for j in [-1,0,1]:
            x=j*1.77
            box((x,y,2.296),(.834,.673,.46),carbon,.077)
            box((x,y-.341,2.322),(.49,.034,.14),ice if j else gold,.027)
            rod((x,y,2.069),(x,y,1.923),.163,brass)
            rod((x,y,1.921),(x,y,1.876),.128,ice)
    studio_day(.731,.745)
    cam_data.lens=38;cam_data.dof.aperture_fstop=.54
    frame(1,(-3.62,-6.16,4.18),(-.053,.3,1),(.023,-.76,.675))
    frame(96,(1.57,-5.08,1.72),(-.169,.23,1.06),(0,-1.66,.78))

if args.shot=='dispatch':
    gantry()
    finish()

def sensor_desk():
    white,dark,al,brass,aqua,amber=workshop_metals()
    screen=metal('Glass',(.002,.012,.028),.38,.163,glow=.21)
    soft=metal('Scale',(.093,.221,.295),.11,.42,glow=.59)
    red=metal('Record',(.926,.098,.026),.56,.34,glow=.38)
    box((0,.68,-.265),(41,18,.52),dark,.066)
    box((0,3.41,3.5),(29,.2,8.3),dark)
    for j in range(12):
        x=(j-6)*1.13
        box((x,3.23,2.5),(.91,.463,6),al,.064)
        for i in range(12):
            z=.27+i*.38
            box((x,2.964,z),(.76,.083,.293),dark,.028)
            box((x+.27,2.907,z),(.052,.014,.14),amber if i%3 else aqua,.009)
    box((0,.53,.107),(1.96,1.16,.197),al,.086)
    box((0,.69,1),(.657,.38,1.69),dark,.08)
    box((0,.605,1.986),(5.14,.387,2.874),al,.144)
    box((0,.396,1.995),(5.012,.108,2.741),dark,.031)
    box((0,.325,2.02),(4.783,.046,2.496),screen,.013)
    for k in range(3):
        z=1.18+k*.841
        ring((-1.967,.286,z),Y,.206,.024,soft)
        for j in range([9,13,8][k]):
            a=2*pi*j/16
            o=V((-1.967,.244,z))+V((M.sin(a),0,M.cos(a)))*.207
            sphere(o,.026,amber if k==1 else aqua,12)
        for j in range(5):
            box((.416,.281,z+(j-2)*.16),(3.63,.009,.006),soft)
        points=[(-1.345+j*.069,.245,z+.146*M.sin(.307*j+k*2)+.051*M.sin(.804*j-k)+.013*R.random()) for j in range(52)]
        color=amber if k==1 else aqua
        for j,p in enumerate(points[:-1]):rod(p,points[j+1],.014,color,7)
        cursor=sphere(points[0],.058,white)
        for j,p in enumerate(points):
            cursor.location=p
            cursor.keyframe_insert(data_path='location',frame=1+int(j*95/51))
    box((0,-1.027,.103),(3.79,1.474,.199),al,.066)
    for i in range(14):
        for j in range(5):
            x=(i-6.5)*.252;y=-1.51+j*.246
            key=dark if j else (brass if i in (0,13) else dark)
            box((x,y,.256),(.226,.215,.161),key,.031)
            box((x,y-.017,.339),(.091,.024,.005),aqua if i%3==0 else white,.002)
    for x in [-2.53,2.53]:
        box((x,-.9,.282),(.89,1.66,.56),dark,.071)
        for i in range(5):
            box((x,-.748+i*.136,.577),(.672,.07,.034),soft,.011)
        rod((x,-1.283,.582),(x,-1.283,.83),.253,al,56,.021)
        ring((x,-1.283,.79),Z,.251,.011,amber)
    studio_day(.61,.815)
    cam_data.lens=43;cam_data.dof.aperture_fstop=.5
    frame(1,(2.34,-6.89,3.64),(-.313,-.08,1.42),(.14,.172,1.9))
    frame(96,(-.52,-4.42,2.12),(.174,-.02,2.037),(.134,.242,2.051))
if args.shot=='dashboard':
    sensor_desk()
    finish()

def telemetry():
    ceramic,dark,al,brass,blue,gold=workshop_metals()
    black=metal('Connector',(.046,.043,.051),.37,.457,53,.025)
    pcb=metal('PCB',(.019,.086,.077),.12,.418,93,.017)
    box((0,0,-.391),(26,24,.52),pcb,.037)
    for k in range(87):
        y=R.uniform(-6,6);s=R.choice((-1,1));x=s*R.uniform(2.63,6.7)
        box((x,y,-.103),(R.uniform(.24,1.28),.023,.027),brass)
        if k%2:
            box((x,y,.064),(.61,.284,.31),black,.021)
            for d in [-1,1]:
                box((x+d*.279,y,.072),(.121,.282,.325),al,.023)
    rod((0,0,-.144),(0,0,.11),2.471,dark,119,.057)
    ring((0,0,.087),Z,2.396,.043,al)
    rod((0,0,.07),(0,0,.472),1.074,al,96,.036)
    rod((0,0,.47),(0,0,.498),.993,dark,96,.015)
    ring((0,0,.506),Z,.736,.018,blue)
    rod((0,0,.49),(0,0,.534),.401,brass,64,.018)
    for j in range(16):
        a=j*2*pi/16;d=V((M.sin(a),M.cos(a),0))
        box(d*1.777+Z*.175,(.49,1.012,.11),black,.019,-a)
        box(d*1.782+Z*.281,(.425,.896,.161),ceramic,.041,-a)
        tag=box(d*1.772+Z*.383,(.297,.612,.072),blue if j<11 else gold,.019,-a)
        for t in [1,8+5*j,12+5*j,15+5*j,96]:
            tag.location.z=.444 if t==12+5*j else .383
            tag.keyframe_insert(data_path='location',frame=t)
        rod(d*1.174+Z*.081,d*1.174+Z*.209,.052,al,6,.012)
    for i in range(96):
        a=i*2*pi/96;d=V((M.sin(a),M.cos(a),0))
        box(d*.891+Z*.511,(.024,.124 if i%6==0 else .059,.02),brass if i%6==0 else al,.004,-a)
    pointer=bpy.data.objects.new('Write head',None);S.collection.objects.link(pointer)
    arm=box((0,.799,.656),(.11,1.68,.081),brass,.028)
    head=box((0,1.66,.678),(.279,.242,.121),gold,.038)
    for part in [arm,head]:part.parent=pointer
    for k in range(17):
        pointer.rotation_euler.z=-k*2*pi/16
        pointer.keyframe_insert(data_path='rotation_euler',frame=12+5*k)
    rod((0,0,.516),(0,0,.776),.276,al,56,.039)
    rod((0,0,.764),(0,0,.812),.136,dark,6,.015)
    studio_day(.513,.685)
    cam_data.lens=49;cam_data.dof.aperture_fstop=.518
    frame(1,(-2.76,-4.98,5.37),(0,-.328,.264),(-.337,-.852,.415))
    frame(96,(.637,-2.24,13.47),(0,.056,.284),(0,.438,.421))
if args.shot=='drum':
    telemetry()
    finish()

def roof_survey():
    white,dark,al,brass,blue,gold=workshop_metals()
    water=metal('River',(.022,.149,.217),.451,.193,189,.132)
    roofs=metal('Tar',(.087,.092,.106),.15,.664,124,.054)
    pearl=metal('Shield',(.862,.881,.845),.08,.425)
    blocks=[metal('Distant masonry',col,.27,.437,36,.035,.17) for col in [
        (.226,.263,.284),(.571,.396,.261),(.27,.346,.438),(.425,.421,.395)]]
    panes=[metal('Windows',col,.58,.3,glow=.381) for col in [(.106,.159,.193),(.241,.324,.39),(.836,.521,.19)]]
    sky_panel([(.36,(.24,.61,.84)),(.506,(1.8,1.22,.706)),(.65,(.45,.795,1.366))],123,421,218)
    box((0,41,-6),(272,131,.86),water)
    box((0,96,-5.2),(248,115,1.77),roofs)
    verts=[];faces=[];colors=[]
    def card(x,y,z,w,h,k):
        a=len(verts)
        verts.extend([(x,y,z),(x+w,y,z),(x+w,y,z+h),(x,y,z+h)])
        faces.append((a,a+1,a+2,a+3));colors.append(k)
    for j in range(4):
        for i in range(-11,12):
            x=4.83*i-2.34*j;y=42+8*j+R.uniform(-.5,.77)
            w=R.uniform(3.18,4.47)
            h=R.uniform(3,11)+j*3.72+(11 if j==2 and i%5==0 else 0)
            box((x,y,-4.38+h/2),(w,4.12,h),R.choice(blocks),.042)
            box((x,y,-4.3+h),(w*.716,3,R.uniform(.26,.865)),R.choice(blocks),.027)
            if j==2 and i%5==0:rod((x,y,h-4),(x,y,h),.07,al,8)
            for floor in range(int(h/.918)):
                for col in range(5):
                    card(x-.45*w+.187*w*col,y-2.067,-4.17+floor*.918,.147*w,.644,2 if R.random()<.08 else R.randrange(2))
    sculpt('Facade',verts,faces,panes,colors,False)
    box((0,-1.38,-.25),(16,6.64,.48),roofs)
    box((0,1.6,.223),(16,.48,.478),blocks[2],.02)
    box((0,1.6,.467),(16,.626,.055),al,.011)
    rod((.25,0,.09),(.25,0,3.66),.058,al)
    for s in [-1,1]:
        rod((.25,0,1.52),(s*1.05,-.43,.016),.038,al)
    rod((.25,0,.716),(.25,0,1.53),.096,dark)
    rod((-1.16,0,1.841),(.925,0,1.841),.052,al)
    for j in range(11):
        h=1.907+.083*j
        rod((-.83,0,h),(-.83,0,h+.038),.333,pearl,36,.013)
    rod((-.83,0,1.841),(-.83,0,2.824),.206,pearl)
    box((.86,0,1.51),(.49,.481,.671),pearl,.026)
    box((.864,-.25,1.62),(.31,.026,.045),dark,.004)
    sphere((.976,-.271,1.624),.021,blue)
    hub=V((.25,0,3.34))
    spin=bpy.data.objects.new('Wind cups',None);S.collection.objects.link(spin)
    spin.location=hub
    for k in range(3):
        a=k*2*pi/3;r=V((M.cos(a),M.sin(a),0))
        rod(O,r*.67,.022,al,12).parent=spin
        shaft=Z.cross(r)
        v=[];faces=[]
        for i in range(11):
            angle=.5*pi*i/10
            for j in range(32):
                a=j*pi/16
                v.append(r*.67+shaft*(.165*M.cos(angle)-.053)+
                         (r*M.cos(a)+Z*M.sin(a))*(.165*M.sin(angle)))
                if i:
                    b=(i-1)*32+j;c=(i-1)*32+(j+1)%32
                    faces.append((b,c,c+32,b+32))
        cup=sculpt('Anemometer cup',v,faces,[dark])
        cup.parent=spin
        ring(r*.67-shaft*.053,shaft,.165,.011,white).parent=spin
    for j in range(1,97):
        spin.rotation_euler.z=-.058*j
        spin.keyframe_insert(data_path='rotation_euler',frame=j)
    sphere(hub,.122,dark)
    light((5,4,3.1),O,5.14,(1,.839,.656),.115,'SUN')
    light((1,-3,5),O,645,(.67,.811,1),4)
    S.world.color=(.42,.476,.558)
    cam_data.lens=39;cam_data.dof.aperture_fstop=.85
    frame(1,(-3.11,-7.04,3.23),(.31,1.42,2.05),(.011,0,2.39))
    frame(96,(-.13,-5.77,2.43),(.416,.239,2.31),(.13,.15,2.62))
    bloom(1.47)
if args.shot=='airwatch':
    roof_survey()
    finish()

def remote_cameras():
    from math import cos,sin
    white,dark,al,brass,aqua,gold=workshop_metals()
    slope=metal('Night ridge',(.043,.061,.108),.11,.867,141,.096)
    sky_panel([(.18,(.074,.028,.19)),(.504,(.537,.239,.075)),(.565,(.022,.028,.104)),(.675,(.001,.004,.019))],86,184,95)
    bright=metal('Star',(.618,.804,1),0,.32,glow=7)
    rose=metal('Star',(.988,.567,.133),0,.37,glow=5)
    # One distant mesh for the star field.
    pts=[];tri=[];colors=[]
    for i in range(1950):
        x=R.uniform(-76,76);z=R.uniform(2,57);r=.016+.095*R.random()**5;k=len(pts)
        pts.extend([(x-r,75,z-r),(x+r,75,z-r),(x,75,z+r)])
        tri.append((k,k+1,k+2));colors.append(int(R.random()<.15))
    sculpt('Survey field',pts,tri,[bright,rose],colors)
    box((0,0,-.22),(111,111,.42),slope)
    for j in range(-13,13):
        hill=sphere((j*5,41,-4),1,slope,32)
        hill.scale=(R.uniform(4.8,13.1),8,R.uniform(4.2,9.2))
    for j in range(3):
        o=V(((j-1)*4.7,1.73*j,0))
        rod(o,o+.47*Z,1.691,al,56,.036)
        rod(o+.47*Z,o+1.41*Z,.774,white,48,.028)
        ring(o+.72*Z,Z,.78,.033,aqua)
        hub=o+2.165*Z
        axis=V((-.67+j*.387,-.526,.988)).normalized()
        rod(o+1.35*Z,hub,.352,dark)
        rod(hub-.49*X,hub+.49*X,.261,brass)
        # Paraboloid with its receiver held at the focus.
        focus=1.39
        u=axis.cross(X).normalized();v=axis.cross(u)
        def point(r,a):
            return hub+(u*cos(a)+v*sin(a))*r+axis*(r*r/(4*focus))
        pts=[];quads=[]
        for k in range(19):
            for h in range(60):
                pts.append(point(1.932*k/18,2*pi*h/60))
                if k:
                    a=(k-1)*60+h;b=(k-1)*60+(h+1)%60
                    quads.append((a,a+60,b+60,b))
        sculpt('Receiver',pts,quads,[white])
        ring(point(1.932,0)-1.932*u,axis,1.932,.041,al)
        for h in range(12):
            a=2*pi*h/12
            for k in range(4):rod(point(k*.48,a),point((k+1)*.48,a),.015,al,10)
            if h%3==0:rod(point(1.732,a),hub+axis*focus,.024,brass,14)
        rod(hub+axis*(focus-.118),hub+axis*(focus+.177),.164,dark)
        rod(hub+axis*(focus+.165),hub+axis*(focus+.2),.094,aqua)
    light((3,1.2,4.7),O,824,(.571,.841,1),4)
    light((-10,3,4),O,4.194,(.97,.47,.219),.093,'SUN')
    light((1,-6,3),O,668,(.387,.557,1),6)
    S.world.color=(.074,.105,.148)
    cam_data.lens=31;cam_data.dof.aperture_fstop=1.45
    frame(1,(-3.3,-11.7,2.54),(-.22,2,2.71),(-3.48,0,2.46))
    frame(96,(2.26,-6.38,1.22),(.46,1,2.611),(.58,1.42,2.45))
    bloom(1.1)
if args.shot=='archives':
    remote_cameras()
    finish()

def archive_cart():
    white,dark,al,brass,blue,gold=workshop_metals()
    glass=metal('Cartridge shell',(.062,.169,.211),.58,.276,63,.015)
    box((0,0,-.298),(34,32,.45),dark,.06)
    for i in range(15):
        box((i-7,3,-.061),(.014,16,.021),al)
        box((0,i-4,-.061),(18,.014,.021),al)
    for i in range(-1,2):
        for s in (-1,1):
            x=s*2.48
            y=i*3.08
            box((x,y,.213),(2.165,2.646,.579),glass,.105)
            box((x,y,.491),(2.005,2.41,.185),al,.047)
            for k in range(-3,4):
                offset=y+.308*k
                box((x,offset,.59),(1.591,.221,.036),dark,.015)
                if i==0 and k==0:continue
                box((x,offset,.76),(1.449,.154,.35),white if k%2 else glass,.035)
                box((x,offset,.937),(.342,.069,.011),gold if s<0 else blue,.005)
    # A read head transports an indexed card without modifying its face.
    mover=bpy.data.objects.new('Card transfer',None);S.collection.objects.link(mover)
    def carry(part):part.parent=mover
    carry(box(O,(1.553,.177,.979),brass,.043))
    carry(box((0,-.092,.012),(1.413,.026,.823),glass,.014))
    for i in range(-2,3):
        carry(box((.248*i,-.128,.099),(.188,.043,.267),dark,.017))
        for k in range(7):
            x=i*.248+(k-3)*.026
            carry(box((x,-.104,-.263),(.017,.013,.204),brass))
        carry(box((.248*i,-.115,.303),(.071,.021,.055),blue if i%2==0 else gold,.008))
    for s in (-1,1):
        carry(box((.627*s,0,.61),(.217,.407,.443),al,.033))
        carry(box((.627*s,-.228,.553),(.14,.047,.14),gold,.012))
        carry(rod((.626*s,0,.802),(.626*s,0,4.228),.062,al))
        box((s*3.948,0,2.174),(.307,.482,4.53),al,.035)
    box((0,0,4.415),(8.2,.394,.44),dark,.063)
    for t,x,z in [(1,-2.48,1.082),(24,-2.48,2.2),(32,-2.28,2.32),(68,2.29,2.32),(76,2.48,2.2),(96,2.48,1.082)]:
        mover.location=(x,0,z);mover.keyframe_insert(data_path='location',frame=t)
        frame(t,(x*.678-.685,-4.382,z+1.695),(x*.951,.018,z-.168),(x,-.12,z))
    studio_day(.74,.71)
    cam_data.lens=39;cam_data.dof.aperture_fstop=.4

if args.shot=='transfer':
    archive_cart()
    finish()

def star_finder():
    white,dark,al,brass,blue,gold=workshop_metals()
    enamel=metal('Azure enamel',(.008,.049,.091),.44,.22,77,.006)
    box((0,0,-.363),(43,40,.41),dark)
    rod(-Z*.204,Z*.129,3.84,brass,144,.056)
    rod(Z*.129,Z*.197,3.716,enamel,144,.022)
    for r in (.51,1.126,1.83,2.534,3.228,3.613):
        ring((0,0,.196),Z,r,.014,brass)
    for j in range(96):
        a=j*M.pi/48
        q=V((M.cos(a),M.sin(a),0))
        box(q*3.383+Z*.201,(.266 if j%4==0 else .109,.024,.015),white if j%4==0 else brass,0,a)
        if j%12==0:
            rod(q*.55+Z*.196,q*3.24+Z*.196,.007,al,6)
    for n in range(6):
        p=None
        for j in range(6):
            a=n*M.pi/3+R.uniform(.11,.79)
            q=V((M.cos(a),M.sin(a),0))*(.818+.421*j)+Z*.218
            if n==5 and j==4:q=V((2.5*M.cos(.46),-2.5*M.sin(.46),.263))
            if p is not None:rod(p,q,.009,al,8)
            p=q
            sphere(q,.102 if n==5 and j==4 else R.uniform(.035,.066),gold if j==5 or (n==5 and j==4) else blue,16)
    arm=bpy.data.objects.new('Angular selector',None);S.collection.objects.link(arm)
    def part(o):o.parent=arm
    for s in (-1,1):
        part(box((1.01,s*.157,.427),(4.77,.083,.127),brass,.025))
        for x in (-1.27,3.35):
            part(rod((x,s*.157,.47),(x,s*.157,.539),.055,al,12))
    part(box((-.931,0,.42),(.893,.45,.109),al,.024))
    part(ring((2.5,0,.526),Z,.39,.049,brass))
    part(ring((2.5,0,.526),Z,.343,.012,gold))
    part(box((3.335,0,.433),(.297,.412,.136),al,.014))
    part(box((3.338,0,.507),(.143,.087,.03),blue,.009))
    for z,r,m in [(.54,.357,brass),(.65,.269,dark),(.681,.182,al),(.707,.119,blue)]:
        rod(Z*.196,Z*z,r,m,48,.018)
    for t,a in [(1,-2.45),(41,-1.39),(54,-1.39),(96,-.46)]:
        arm.rotation_euler[2]=a;arm.keyframe_insert(data_path='rotation_euler',frame=t)
    frame(1,(-3.2,-6.13,4.8),(-.82,-.97,.217),(-1.93,-1.638,.417))
    frame(96,(3.36,-3.897,3.34),(1.937,-1.093,.248),(2.25,-1.11,.326))
    cam_data.lens=39;cam_data.dof.aperture_fstop=.38
    studio_day(.71,.63)
if args.shot=='index':
    star_finder()
    finish()

def transit_map():
    white,dark,al,brass,blue,gold=workshop_metals()
    slate=metal('Weathered slate',(.009,.063,.087),.502,.274,60,.028)
    box((0,0,-.25),(47,41,.4),dark)
    box((0,0,0),(9,6,.19),al,.062)
    box((0,0,.097),(8.912,5.916,.102),slate,.048)
    for k in range(17):
        x=(k-8)*.48
        box((x,-.16,.151),(.01,4.471,.007),al)
        box((x,-2.547,.171),(.021,.17 if k%4==0 else .109,.04),gold if k%4==0 else white)
    for k in range(10):box((0,(k-5)*.48,.151),(7.69,.01,.007),al)
    for i,(k,t,l) in enumerate([(1,0,5),(2,0,9),(4,5,6),(5,9,7),(7,11,5)]):
        x=(t-8)*.48;y=.48*(k-4.35)
        selected=i in (0,2,4)
        box((x+l*.24,y,.23),(l*.48-.02,.387,.16),brass if selected else dark,.062)
        box((x+l*.24,y,.316),(l*.48-.068,.33,.053),dark,.023)
        for j in range(l):
            box((x+.24+j*.48,y,.347),(.349,.155,.021),blue if selected else al,.009)
        for d in [-1,1]:
            x1=x+.055 if d<0 else x+l*.48-.055
            rod((x1,y,.345),(x1,y,.369),.026,al,10)
    marker=bpy.data.objects.new('Clock hand',None);S.collection.objects.link(marker)
    for y in [-2.241,2.241]:
        part=box((0,y,.431),(.246,.267,.176),brass,.051);part.parent=marker
        part=box((0,y,.534),(.062,.157,.036),gold,.012);part.parent=marker
    rod((0,-2.16,.447),(0,2.16,.447),.021,gold).parent=marker
    for t,x in [(1,-3.65),(48,0),(96,3.67)]:
        marker.location.x=x;marker.keyframe_insert(data_path='location',frame=t)
        frame(t,(.5*x-1.72,-5.28,4.15+t*.022),(.46*x,-.07,.258),(x*.65,-.2,.312))
    cam_data.lens=43;cam_data.dof.aperture_fstop=.536
    studio_day(.612,.69)
if args.shot=='planner':
    transit_map()
    finish()

def kepler_pass():
    giant=metal('Storm belts',(.4,.238,.103),.033,.591)
    coords=node(giant,'TexCoord')
    scale=node(giant,'VectorMath');scale.operation='MULTIPLY'
    scale.inputs[1].default_value=(1.15,1.15,16.5)
    link(giant,coords.outputs['Generated'],scale.inputs[0])
    vortices=node(giant,'TexNoise')
    vortices.inputs['Scale'].default_value=5.1
    vortices.inputs['Roughness'].default_value=.573
    vortices.inputs['Detail'].default_value=7.3
    vortices.inputs['Distortion'].default_value=.348
    link(giant,scale.outputs[0],vortices.inputs[0])
    grading=node(giant,'ValToRGB')
    rc=grading.color_ramp
    rc.elements[0].position=.302;rc.elements[0].color=(.067,.061,.115,1)
    rc.elements[1].position=.668;rc.elements[1].color=(.741,.775,.818,1)
    for p,c in [(.407,(.124,.048,.02)),(.477,(.462,.187,.063)),(.532,(.693,.432,.199)),(.576,(.32,.172,.108))]:
        rc.elements.new(p).color=(*c,1)
    link(giant,vortices.outputs[0],grading.inputs[0])
    link(giant,grading.outputs[0],surface(giant).inputs['Base Color'])
    weight=node(giant,'LayerWeight')
    cool=node(giant,'ValToRGB')
    cool.color_ramp.elements[0].position=.61
    cool.color_ramp.elements[1].position=.958
    cool.color_ramp.elements[1].color=(.266,.473,.968,1)
    link(giant,weight.outputs['Facing'],cool.inputs[0])
    link(giant,cool.outputs[0],surface(giant).inputs['Emission Color'])
    surface(giant).inputs['Emission Strength'].default_value=.81
    globe=sphere(O,1.19,giant,192)
    globe.rotation_euler.y=-.253
    rock=metal('Volcanic rock',(.207,.191,.181),0,.78,8,.051)
    tex=node(rock,'TexNoise');tex.inputs['Scale'].default_value=5.51
    tex.inputs['Detail'].default_value=7.6
    shade=node(rock,'ValToRGB');r=shade.color_ramp
    r.elements[0].position=.31;r.elements[0].color=(.042,.036,.022,1)
    r.elements[1].position=.68;r.elements[1].color=(.611,.589,.502,1)
    link(rock,tex.outputs[0],shade.inputs[0]);link(rock,shade.outputs[0],surface(rock).inputs['Base Color'])
    moon=sphere(O,.127,rock,96)
    e=.4;a=3.16
    for t in range(1,97):
        mean=(t-48.5)*.0067
        E=mean
        for _ in range(6):E-=(E-e*M.sin(E)-mean)/(1-e*M.cos(E))
        x=a*M.sqrt(1-e*e)*M.sin(E)
        y=-a*(M.cos(E)-e)
        moon.location=(x*M.cos(.069),y,x*M.sin(.069))
        moon.keyframe_insert(data_path='location',frame=t)
    stars((-17,17),(22,37),(-6,9),270)
    light((-9,-2.7,4.1),O,6.06,(1,.931,.878),.033,'SUN')
    light((2,-3,1),O,48,(.274,.448,1),3.2)
    cam_data.lens=52
    frame(1,(-1.25,-5.305,.758),(-.612,0,.07))
    frame(96,(1.136,-4.614,.288),(.698,0,.094))
    bloom(1.544)
if args.shot=='solver':
    kepler_pass()
    finish()

def night_array():
    white,dark,al,brass,blue,gold=workshop_metals()
    stone=metal('Dust',(.187,.084,.044),.04,.88,78,.29)
    frost=metal('Receiver',(.733,.751,.787),.296,.396,103,.011)
    sky_panel([(.39,(1,.32,.112)),(.513,(2.112,.529,.178)),(.545,(.25,.137,.245)),(.615,(.046,.055,.172)),(.84,(.005,.009,.044))],108,221,206)
    stars((-46,46),(41,68),(3,28),182)
    box((0,0,-.28),(171,174,.39),stone)
    for j,c in enumerate([(.061,.054,.127),(.137,.102,.169),(.374,.201,.172)]):
        v=[];f=[];d=21+18*j
        hills=metal('Treetop',c,0,.956,glow=.421)
        for i in range(121):
            x=(i-60)*1.5
            h=.77+j*.816+.577*M.sin(x*.309+.9*j)+1.07*M.cos(x*.127-.62*j)+R.uniform(-.259,.527)
            v.extend([(x,d,h),(x,d,-2.6)])
            k=i*2
            if i:f.append((k-2,k,k+1,k-1))
        sculpt('Desert ridge',v,f,[hills])
    for j,(x,y) in enumerate([(0,0),(6,4),(-6,5),(12,13),(-12,14)]):
        p=V((x,y,0))
        for z,r,h,m in [(0,1.25,.26,dark),(.26,.78,1.31,frost),(1.57,.84,.18,al),(1.76,.92,.17,dark),(1.93,.914,.056,gold)]:
            rod(p+Z*(z-.1),p+Z*(z+h),r,m,48,.042)
        for s in (-1,1):
            box(p+V((s*.717,0,2.316)),(.244,.752,1.367),frost,.071)
        p+=Z*3.021
        rod(p-X*.966,p+X*.966,.294,dark,40,.038)
        for s in (-1,1):
            rod(p+X*(s*.93),p+X*(s*1.04),.21,al)
        rotor=bpy.data.objects.new('Declination drive',None);S.collection.objects.link(rotor)
        rotor.location=p
        def mount(o):o.parent=rotor
        mount(rod(O,.665*Z,.308,al))
        def dish(r,t):return V((r*M.cos(t),r*M.sin(t),.621+.221*r*r))
        v=[dish(0,0)];f=[];idx=[]
        for k in range(1,16):
            for i in range(72):
                v.append(dish(k*.12,i*pi/36))
                a=(k-1)*72+i+1
                b=(k-1)*72+(i+1)%72+1
                f.append((0,a,b) if k==1 else (a-72,a,b,b-72))
                idx.append((i//6+k//8)%2)
        mount(sculpt('Enamel panels',v,f,[white,frost],idx))
        mount(ring(dish(1.8,0).z*Z,Z,1.8,.034,al))
        for t in range(4):
            a=t*pi/2+pi/4
            mount(rod(dish(1.67,a),Z*1.81,.024,dark,12))
            mount(rod(dish(.61,a)-Z*.423,dish(1.72,a)-Z*.021,.051,al))
        mount(rod(1.65*Z,2.06*Z,.127,brass,24,.026))
        mount(rod(2.06*Z,2.126*Z,.092,blue))
        for t,ang in [(1,.379),(96,1.004)]:
            rotor.rotation_euler.x=ang+.055*j
            rotor.rotation_euler.z=-.105+.098*j
            rotor.keyframe_insert(data_path='rotation_euler',frame=t)
    light((-18,3,5),O,4.47,(1,.397,.119),.06,'SUN')
    light((-6,-3,11),O,1087,(.368,.674,1),6.3)
    light((5,-2,6),O,347,(.948,.641,.427),7.1)
    S.world.color=(.186,.237,.375)
    frame(1,(-4.138,-11.25,2.573),(.681,1.014,3.287),(-.3,-.31,3.638))
    frame(96,(2.167,-7.885,2.336),(-.297,0,3.44),(0,-1.076,3.706))
    cam_data.lens=30;cam_data.dof.aperture_fstop=1.16
    bloom(1.3)
if args.shot=='nightshift':
    night_array()
    finish()

def photographic_survey():
    white,dark,al,brass,blue,gold=workshop_metals()
    velvet=metal('Black film',(.008,.013,.026),.284,.344,112,.0023)
    magenta=metal('Redshift',(.714,.12,.177),.15,.34,glow=2.49)
    pearl=metal('Starlight',(.659,.81,.945),.06,.26,glow=3.16)
    box((0,0,-.317),(35,43,.49),dark,.071)
    verts=[];faces=[];colors=[]
    def disc(x,y,r,c,tilt=0,ratio=1):
        k=len(verts);z=.247+R.random()*.004
        for j in range(10):
            t=j*pi/5;u=r*M.cos(t);v=r*ratio*M.sin(t)
            verts.append((x+M.cos(tilt)*u-M.sin(tilt)*v,y+M.sin(tilt)*u+M.cos(tilt)*v,z))
        faces.append(tuple(range(k,k+10)));colors.append(c)
    for i in range(-2,3):
        for j in [-1,0,1]:
            x=i*2.791;y=j*2.791
            box((x,y,.065),(2.563,2.563,.306),al,.068)
            box((x,y,.182),(2.441,2.441,.127),velvet,.049)
            for u in [-1,1]:
                box((x+.994*u,y-1.11,.253),(.274,.053,.029),brass,.017)
            for k in range(91):
                disc(x+R.uniform(-1.132,1.132),y+R.uniform(-1.024,1.135),R.uniform(.004,.016),R.randrange(4))
            mag=R.uniform(.32,.688)
            a=R.uniform(.2,5)
            if (i+j)%3==1:
                for k in range(46):
                    t=k*pi/23
                    disc(x+mag*M.cos(t),y+mag*M.sin(t),.024,0 if k%3 else 2)
                disc(x,y,.072,3)
            else:
                for k in range(720):
                    r=mag*R.random()**.66;t=r*8+pi*(k%2)+R.gauss(0,.298)
                    dx=r*M.cos(t);dy=r*M.sin(t)*.616
                    disc(x+dx*M.cos(a)-dy*M.sin(a),y+dx*M.sin(a)+dy*M.cos(a),R.uniform(.003,.017),R.choice([0,0,3,3,2]) if r>.169 else 1)
                disc(x,y,.057,3,a,.683)
    sculpt('Survey points',verts,faces,[blue,gold,magenta,pearl],colors,False)
    holder=bpy.data.objects.new('Comparison frame',None);S.collection.objects.link(holder)
    ring((0,0,.494),Z,1.05,.044,brass).parent=holder
    ring((0,0,.494),Z,1.003,.014,gold).parent=holder
    for s in [-1,1]:
        box((0,s*1.732,.499),(.122,1.393,.08),dark,.031).parent=holder
        box((0,s*1.177,.509),(.379,.326,.129),brass,.049).parent=holder
        box((0,s*1.164,.589),(.25,.141,.024),blue,.011).parent=holder
    for t,x in [(1,-2.791),(14,-2.791),(48,0),(58,0),(91,2.791),(96,2.791)]:
        holder.location.x=x;holder.keyframe_insert(data_path='location',frame=t)
        frame(t,(x*.78-.136,-3.151+t*.0191,4.987-t*.019),(x*.951,0,.275),(x,0,.258))
    cam_data.lens=42;cam_data.dof.aperture_fstop=.396
    studio_day(.326,.726)
if args.shot=='survey':
    photographic_survey()
    finish()

def pulse_board():
    white,dark,al,brass,blue,gold=workshop_metals()
    base=metal('Indigo board',(.031,.074,.102),.677,.251,189,.017)
    box((0,0,-.218),(25,21,.307),dark,.108)
    box((0,0,.014),(8.77,5.96,.283),al,.18)
    box((0,0,.16),(8.41,5.607,.117),base,.063)
    for s in [-1,1]:
        for i in range(-6,7):
            x=.487*i
            box((x,s*2.427,.293),(.204,.306,.183),dark,.031)
            for k in [-1,1]:
                box((x,s*2.427+k*.144,.291),(.206,.074,.208),al,.016)
        for k in [-1,1]:
            rod((s*3.86,k*2.423,.184),(s*3.86,k*2.423,.34),.136,al,8,.011)
            box((s*3.86,k*2.423,.342),(.17,.026,.007),dark)
    q=[V((x,y,.233)) for x,y in [(-2.86,1.291),(-2.86,-1.291),(0,1.291),(0,-1.291),(2.853,0)]]
    for j,k in [(0,2),(1,3),(0,3),(1,2),(2,4),(3,4)]:
        p=q[j];u=q[k]
        for s in [-1,1]:
            h=Z*(.145 if j==1 and k==2 else .022)
            w=Y*s*.094
            rod(p+h+w,u+h+w,.047,brass,10)
        for x in [.286,.714]:
            a=p.lerp(u,x)+h
            rod(a,a+Z*.019,.081,al,20)
    for j,p in enumerate(q):
        for z,r,d,m in [(0,.625,.134,dark),(.131,.509,.09,al),(.217,.456,.119,brass),(.31,.389,.042,dark)]:
            rod(p+Z*z,p+Z*(z+d),r,m,72,.017)
        mat=metal('Active lamp',(.016,.055,.096),.38,.16)
        bs=surface(mat)
        bs.inputs['Emission Color'].default_value=(1,.291,.036,1) if j<2 else (.035,.711,1,1)
        charge=bs.inputs['Emission Strength']
        for t,v in [(1,[1,0,1,0,1]),(22,[1,0,1,0,1]),(26,[1,1,0,0,0]),(49,[1,1,0,0,0]),(53,[0,0,0,0,0]),(66,[0,0,0,0,0]),(70,[0,1,0,1,1]),(96,[0,1,0,1,1])]:
            charge.default_value=v[j]*3.8
            charge.keyframe_insert(data_path='default_value',frame=t)
        orb=sphere(p+Z*.344,.341,mat,48)
        orb.scale.z=.61
        for n in range(12):
            a=n*pi/6
            box(p+V((.713*M.cos(a),.713*M.sin(a),.013)),(.092,.033,.012),white,0,a)
    frame(1,(-2.76,-6.451,8.367),(-.35,0,.316),(0,0,.446))
    frame(96,(1.81,-5.991,7.421),(.299,0,.35),(1,-.09,.51))
    cam_data.lens=37;cam_data.dof.aperture_fstop=.542
    studio_day(.43,.631)
if args.shot=='junction':
    pulse_board()
    finish()

def crater_survey():
    # Fixed surface, moving light. Profile is illustrative, in scene units.
    dust=metal('Regolith',(.311,.294,.272),.028,.884,124,.009)
    tex=node(dust,'TexNoise')
    tex.inputs['Scale'].default_value=57.6;tex.inputs['Detail'].default_value=6
    val=node(dust,'ValToRGB');r=val.color_ramp
    r.elements[0].position=.232;r.elements[0].color=(.117,.112,.113,1)
    r.elements[1].position=.716;r.elements[1].color=(.443,.415,.407,1)
    link(dust,tex.outputs[0],val.inputs[0]);link(dust,val.outputs[0],surface(dust).inputs['Base Color'])
    holes=[(0,0,2.68),(-3.72,2.34,.922),(3.61,-.55,.561),(-4,-3.78,1.26),(3.6,4.2,1.891),(-.991,-2.42,.363)]
    for j in range(92):
        x=R.uniform(-9,9);y=R.uniform(-8,10)
        holes.append((x,y,R.uniform(.077,.394)))
    cols=266
    v=[];f=[]
    for iy in range(cols):
        y=(iy-116)*.076
        for ix in range(cols):
            x=(ix-133)*.076
            z=.078*M.sin(.86*x+.351*y)+.052*M.cos(.443*y-1.25*x)+.028*M.sin(3*y+2*x)
            for a,b,c in holes:
                if abs(x-a)>1.71*c or abs(y-b)>1.71*c:continue
                d=M.hypot(x-a,y-b)/c
                d*=1+.013*M.sin(6*x-y)+.011*M.cos(3*x+4*y)
                if d<1.695:
                    z+=c*(.113*M.exp(-((d-.993)/.137)**2)-.289*max(0,1-d*d)**1.014)
                    if c>2:z+=c*.115*M.exp(-(d/.162)**2)
            k=len(v)
            v.append((x,y,z+R.uniform(-.016,.016)))
            if ix and iy:f.append((k-1-cols,k-cols,k,k-1))
    sculpt('Terrain',v,f,[dust])
    sun=light((-4,0,1),O,6.77,(1,.945,.859),.014,'SUN')
    for t,p in [(1,(-7,2,1.361)),(47,(-5,-4,2.348)),(96,(.6,-8,1.798))]:
        aim(sun,-V(p));sun.keyframe_insert(data_path='rotation_euler',frame=t)
    S.world.color=(.092,.111,.149)
    cam_data.lens=36
    frame(1,(-1.578,-6.312,9.49),(.013,.062,-.095))
if args.shot=='rims':
    crater_survey()
    finish()

def star_records():
    white,dark,al,brass,blue,gold=workshop_metals()
    leather=[metal('Binding',col,.18,.44,169,.014) for col in [(.202,.048,.028),(.016,.062,.081),(.081,.042,.145),(.027,.145,.115)]]
    paper=metal('Compressed leaves',(.727,.511,.319),.116,.63,58,.024)
    oak=metal('Cabinet',(.117,.044,.025),.227,.327,67,.032)
    box((0,.862,2),(18,1.156,12),dark)
    for shelf in [-1,0,1]:
        floor=shelf*2.687
        box((0,-.417,floor-.144),(18,2.087,.28),oak,.038)
        box((0,-1.47,floor-.144),(18,.042,.034),brass,.01)
        for n in range(-8,9):
            x=n*.757
            h=R.uniform(1.879,2.477)
            p=V((x,.029,floor+h/2))
            m=leather[(n*3+shelf)%4]
            group=bpy.data.objects.new('Volume',None);S.collection.objects.link(group)
            def add(obj):obj.parent=group
            add(box(p,(.584,1.868,h-.118),paper,.022))
            for s in [-1,1]:
                add(box(p+X*s*.323,(.061,1.956,h),m,.022))
            add(box(p-Y*.966,(.708,.243,h),m,.098))
            for b in (-.39,-.35,.279,.33):
                add(box(p-Y*1.089+Z*h*b,(.554,.024,.023 if b!=.279 else .058),brass,.008))
            if shelf==0:
                r=.185
                c=p-Y*1.102
                add(ring(c,Y,r,.013,brass))
                add(rod(c-Y*.012,c,.087,brass,48))
                add(sphere(c+X*r,.039,blue if n%2 else gold))
                for j in range(1+n%3):
                    add(box(c-Z*(.377+.051*j),(.379,.018,.019),brass,.003))
            if n==0 and shelf==0:
                for t,y in [(1,0),(29,0),(53,-.984),(79,-.984),(96,-.384)]:
                    group.location.y=y;group.keyframe_insert(data_path='location',frame=t)
    frame(1,(-2.762,-5.349,1.931),(-1.142,-1.1,1.142),(-1.5,-1.095,1.085))
    frame(53,(-.893,-5.012,1.382),(0,-2.12,1.1),(0,-2.114,1.185))
    frame(96,(1.301,-4.521,1.32),(.204,-1.41,1.06),(0,-1.494,1.04))
    light((-4.5,-4.6,3.5),O,518,(1,.653,.346),2.7)
    light((4,-4.2,2),O,237,(.387,.67,1),3.76)
    S.world.color=(.117,.077,.049)
    cam_data.lens=49;cam_data.dof.aperture_fstop=.369
    bloom(1.281)
if args.shot=='library':
    star_records()
    finish()

def beacon_trial():
    expedition_rover()
    white,dark,al,brass,blue,gold=workshop_metals()
    p=V((-2.517,-1.87,0))
    for z,r,h,m in [(0,.615,.164,dark),(.154,.514,.095,brass),(.218,.376,.099,al),(.32,.149,1.196,white),(1.436,.317,.148,dark)]:
        rod(p+Z*z,p+Z*(z+h),r,m,48,.024)
    for i in range(3):
        a=i*2*pi/3+.2
        rod(p+Z*1.169,p+V((.496*M.cos(a),.496*M.sin(a),.087)),.044,al)
    flash=metal('Beacon light',(.86,.172,.024),.047,.219,glow=2.1)
    rod(p+1.58*Z,p+2.032*Z,.241,flash,48,.059)
    rod(p+2.038*Z,p+2.131*Z,.314,dark,48,.022)
    for z in [1.62,1.803,1.988]:ring(p+z*Z,Z,.252,.014,brass)
    intensity=surface(flash).inputs['Emission Strength']
    for t,d in [(1,.01),(9,4),(17,.01),(35,.01),(43,4),(51,.01),(69,.01),(77,4),(85,.01)]:
        intensity.default_value=d;intensity.keyframe_insert(data_path='default_value',frame=t)
    for j in range(3):
        c=V((3.05,2*j-1.321,0))
        rod(c,c+Z*.719,.091,al)
        box(c+Z*.824,(.481,.164,.35),dark,.049)
        box(c+Z*.828-Y*.104,(.366,.062,.221),blue,.019)
    frame(1,(-4.731,-4.819,2.182),(-2.061,-1.401,1.607),p+Z*1.812)
    frame(96,(-1.551,-7.428,3.394),(-.083,-.126,1.061),(-.417,-.851,2.183))
    cam_data.lens=33;cam_data.dof.aperture_fstop=.31
if args.shot=='relay':
    beacon_trial()
    finish()

def tube_path(points,width,material,name='Path'):
    path=bpy.data.curves.new(name,'CURVE')
    path.dimensions='3D'
    path.resolution_u=13
    path.bevel_depth=width
    path.bevel_resolution=3
    path.use_fill_caps=True
    s=path.splines.new('BEZIER')
    s.bezier_points.add(len(points)-1)
    for q,pt in zip(s.bezier_points,points):
        q.co=pt[:3]
        q.radius=pt[3] if len(pt)>3 else 1
        q.handle_left_type='AUTO';q.handle_right_type='AUTO'
    path.materials.append(material)
    obj=bpy.data.objects.new(name,path)
    S.collection.objects.link(obj)
    return obj

def optic_atlas():
    white,dark,al,brass,blue,gold=workshop_metals()
    shell=metal('Sclera resin',(.704,.748,.713),.024,.31,92,.006)
    material=metal('Atlas base',(.017,.032,.074),.407,.307,77,.012)
    pupil=metal('Optical black',(.004,.008,.012),.456,.17)
    inks=[metal('Iris',c,.21,.33,87,.032) for c in [(.051,.247,.274),(.108,.439,.396),(.057,.164,.204),(.115,.311,.386),(.279,.407,.329)]]
    box((0,2,-1.151),(32,22,.23),material,.148)
    for i in range(19):
        box((i-9,2,-1.033),(.013,15,.008),dark)
        box((0,i-7,-1.033),(18,.013,.008),dark)
    for s in [-1,1]:
        c=X*s*2.13
        rod(c-Z*1.05,c-Z*.82,.532,brass,64,.028)
        sphere(c,.971,shell,96)
        rod(c-.859*Y,c-.962*Y,.461,pupil,112)
        v=[];f=[];index=[]
        for i in range(160):
            t=i*pi/80
            u=X*M.cos(t)+Z*M.sin(t)
            v.extend([c+u*.182-Y*.974,c+u*R.uniform(.251,.341)-Y*.978,c+u*.437-Y*.964])
            k=i*3;b=(i+1)%160*3
            f.extend([(k,k+1,b+1,b),(k+1,k+2,b+2,b+1)])
            index.extend([R.choice([2,3,4]),R.randrange(4)])
        sculpt('Radial fibers',v,f,inks,index)
        rod(c-.936*Y,c-.993*Y,.182,pupil,84)
        ring(c-.962*Y,Y,.439,.014,inks[2])
        # Colored bundles share the optic nerve and separate after the chiasm.
        # A small vertical offset keeps crossing colored strands visible.
        a=V((s*1.99,.853,.081))
        end=V((s*1.714,4.57,.085))
        mat=blue if s==1 else gold
        tube_path([a+X*s*.142,(s*1.564,1.666,.074),(s*.414,2.869,.107),(s*1.371,4.083,.105),end],.083,mat)
        tube_path([V((-s*1.893,.82,.031)),(-s*1.39,1.541,.026),(-s*.315,2.488,.118*s),(0,2.877,.133*s),
            (s*.369,3.301,.107*s),(s*1.229,4.224,.031),end],.081,mat)
        for k in [-1,1]:
            tube_path([end,(s*(2.408+.21*k),5.31,.31*k),(s*(2.567+.27*k),6.697,.26*k),(s*.88,7.755,.15)],.051,mat)
        part=sphere(end,.379,al,48);part.scale.y=1.267
        rod(end-Z*1.117,end,.129,brass)
        part=sphere((s*.88,7.78,.102),.646,white,48);part.scale.y=.573
        rod((s*.88,7.78,-1.03),(s*.88,7.78,.102),.205,brass)
    frame(1,(.18,-6.479,2.396),(.01,.286,.14),(.931,-.811,0))
    frame(48,(.229,-4.84,7.841),(0,1.605,-.171),(0,2.722,0))
    frame(96,(.189,.845,17.53),(.08,3.564,0),(0,3.443,.03))
    cam_data.lens=33;cam_data.dof.aperture_fstop=.733
    studio_day(.553,.64)
if args.shot=='retina':
    optic_atlas()
    finish()

def branching_cell():
    white,dark,al,brass,blue,gold=workshop_metals()
    soma=metal('Cell tint',(.106,.337,.59),.168,.43,6.7,.062,.079)
    lamella=metal('Ensheathing segment',(.483,.744,.633),.139,.28,36,.014,.149)
    deep=metal('Neighbor',(.076,.146,.237),.05,.478,6,.118,.101)
    sky_panel([(.241,(.005,.009,.024)),(.386,(.008,.069,.089)),(.56,(.034,.093,.217)),(.711,(.008,.021,.052))],14,34,16)
    def fork(p,angle,r,length,gen,mat):
        path=[(*p,1.4)]
        for j in range(5):
            angle+=R.uniform(-.226,.226)
            p=p+V((M.cos(angle),R.uniform(-.29,.29),M.sin(angle)))*length/5
            path.append((*p,1-.075*j))
        tube_path(path,r,mat,'Dendritic branch')
        if gen>0:
            for sign in [-1,1]:
                fork(p,angle+sign*R.uniform(.243,.681),r*.508,length*R.uniform(.514,.914),gen-1,mat)
        return p
    for j in range(4):
        c=V((-1.899,0,.042)) if j==0 else V((R.uniform(-5.2,3.81),R.uniform(3.4,7.8),R.uniform(-2,2)))
        mat=soma if not j else deep
        body=sphere(c,.683,mat,64);body.scale=(1.112,.87,.88)
        for k in range(6):
            angle=.927+.873*k+R.uniform(-.183,.183)
            p=V((M.cos(angle),R.uniform(-.32,.32),M.sin(angle)))
            tube_path([(*c,1.76),(*(c+p*.517),1),(*(c+p*.791),.399)],.258,mat)
            fork(c+p*.736,angle,.081,1.039,3 if not j else 2,mat)
    ax=[(-1.672,0,0,1.36),(-1.125,0,.02,.777),(-.509,0,0,.283)]
    tube_path(ax,.254,soma,'Hillock')
    rod((-.548,0,0),(3.984,0,0),.072,soma,32)
    for j in range(5):
        a=V((-.451+j*.884,0,0))
        rod(a,a+X*.752,.173,lamella,44,.086)
        for k in [.081,.673]:
            ring(a+X*k,X,.168,.007,white)
    for k in [-1,0,1]:
        p=fork(V((3.97,0,0)),.756*k,.038,1.072,0,soma)
        sphere(p,.083,soma)
    # Tracer indicates propagation direction only. It is not an ion or a spike shape.
    pulse=sphere(O,.097,gold,24)
    for t,x in [(1,-1.03),(24,-.514),(73,3.87),(96,3.99)]:
        pulse.location=(x,-.159,0)
        pulse.keyframe_insert(data_path='location',frame=t)
    for j in range(64):
        sphere((R.uniform(-9,9),R.uniform(1,9),R.uniform(-5,5)),R.uniform(.006,.046),blue if j%7 else gold,8)
    light((2.4,-3,3.27),O,492,(.468,.766,1),3.1)
    light((-5,-4,-1),O,141,(.342,.549,1),4.2)
    light((1,3,1),O,907,(.84,.453,.209),3.48)
    frame(1,(-3.278,-6.73,.962),(-1.625,0,.107),(-2,-.486,.112))
    frame(96,(3.606,-8.14,1.24),(1.806,0,0),(3,0,0))
    cam_data.lens=40;cam_data.dof.aperture_fstop=.28
    S.world.color=(.077,.114,.149)
    bloom(1.414)
if args.shot=='dendrites':
    branching_cell()
    finish()

def attention_bench():
    white,dark,al,brass,blue,gold=workshop_metals()
    shell=metal('Cabinet',(.43,.239,.13),.076,.441,123,.007)
    slate=metal('Display glass',(.008,.021,.042),.354,.206)
    box((0,0,-.21),(34,34,.35),shell,.061)
    box((0,1,.114),(2.731,1.374,.217),dark,.173)
    box((0,1.64,1.44),(.752,.314,2.77),al,.046)
    box((0,1.13,2.637),(7.415,.366,4.488),dark,.166)
    box((0,.931,2.642),(7.065,.146,4.137),slate,.076)
    for j in range(2):
        x=1.939*(2*j-1)
        center=V((x,.806,2.623))
        ring(center,Y,.614,.019,al)
        cue=metal('Cue halo',(.032,.063,.146),.232,.447)
        bs=surface(cue);bs.inputs['Emission Color'].default_value=(.968,.421,.09,1)
        brightness=bs.inputs['Emission Strength']
        for t,p in [(1,0),(15,0),(18,2.941),(41,2.941),(44,0),(96,0)]:
            brightness.default_value=p if j==0 else 0
            brightness.keyframe_insert(data_path='default_value',frame=t)
        ring(center,Y,.734,.047,cue)
        if j==1:
            target=metal('Target emitter',(.012,.045,.081),.3,.306)
            bs=surface(target);bs.inputs['Emission Color'].default_value=(.13,.712,.949,1)
            intensity=bs.inputs['Emission Strength']
            for t,h in [(1,0),(62,0),(64,3.6),(96,3.6)]:
                intensity.default_value=h
                intensity.keyframe_insert(data_path='default_value',frame=t)
            disk=rod(center+Y*.008,center-Y*.031,.251,target,48,.016)
            for t,size in [(1,.0001),(62,.0001),(64,1),(96,1)]:
                disk.scale=(size,size,size);disk.keyframe_insert(data_path='scale',frame=t)
    box((0,.797,2.619),(.344,.058,.052),white,.016)
    box((0,.796,2.619),(.052,.059,.344),white,.016)
    for j in range(3):
        x=(j-1)*2.11
        box((x,-1.741,.144),(1.812,1.629,.427),al,.121)
        rod((x,-1.741,.291),(x,-1.741,.429),.669,dark,48,.038)
        rod((x,-1.741,.41),(x,-1.741,.605),.496,brass if j==0 else white,48,.069)
    studio_day(.328,.714)
    frame(1,(-2.223,-8.781,4.523),(-.382,0,2.201),(-1.91,.81,2.581))
    frame(96,(1.476,-6.831,2.872),(.31,.82,2.625),(1.939,.816,2.623))
    cam_data.lens=37;cam_data.dof.aperture_fstop=.487
if args.shot=='focus':
    attention_bench()
    finish()

def radial_channels():
    white,dark,al,brass,blue,gold=workshop_metals()
    plate=metal('Receiver plate',(.066,.081,.173),.472,.296,143,.011)
    box((0,0,-.437),(22,22,.363),dark,.047)
    for z,r,m in [(-.176,3.286,al),(-.093,3.22,plate),(-.047,1.284,brass),(.023,1.187,dark)]:
        rod((0,0,-.271),(0,0,z),r,m,96,.035)
    for radius in [1.471,2.148,2.878,3.07]:
        ring((0,0,-.091),Z,radius,.011,al)
    for i in range(16):
        t=i*pi/8
        u=V((M.cos(t),M.sin(t),0))
        p=u*2.129
        rod(p-Z*.17,p+Z*.019,.362,al,36,.036)
        rod(p,p+Z*.067,.311,dark)
        m=blue if i%2==0 else gold
        col=rod(p,p+Z,.205,m,48,.025)
        cap=rod(p,p+Z*.064,.273,brass,48,.017)
        for n in range(1,97,5):
            a=.36+4.46*(n-1)/95
            h=.211+1.415*((1+M.cos(t-a))*.5)**4
            col.scale.z=h;col.keyframe_insert(data_path='scale',frame=n)
            col.location.z=.5*h;col.keyframe_insert(data_path='location',frame=n)
            cap.location.z=h+.032;cap.keyframe_insert(data_path='location',frame=n)
        box(u*2.814-Z*.077,(.33,.039,.043),white,0,t)
    needle=bpy.data.objects.new('Direction',None);S.collection.objects.link(needle)
    box((.374,0,.178),(1.28,.117,.086),white,.036).parent=needle
    for s in (-1,1):
        rod((1.004,0,.176),(.692,.341*s,.176),.063,gold).parent=needle
    rod(O,.311*Z,.18,brass)
    for n in range(1,97,5):
        needle.rotation_euler.z=.36+4.46*(n-1)/95
        needle.keyframe_insert(data_path='rotation_euler',frame=n)
    frame(1,(-3.4,-6.719,5.245),(-.23,0,.424),(-1.21,-1.27,.213))
    frame(96,(2.177,-4.447,8.724),(.076,-.079,.208),(.11,-.281,.293))
    cam_data.lens=33;cam_data.dof.aperture_fstop=.643
    studio_day(.453,.581)
if args.shot=='tuning':
    radial_channels()
    finish()

def stellar_transit():
    # Orthographic view of a short arc. The dark disk is deliberately oversized.
    S.cycles.max_bounces=0
    S.cycles.use_denoising=False
    star=metal('Photosphere',(.05,.029,.012),0)
    plasma=node(star,'TexNoise')
    plasma.inputs['Scale'].default_value=79
    plasma.inputs['Roughness'].default_value=.59
    plasma.inputs['Detail'].default_value=4
    color=node(star,'ValToRGB')
    rc=color.color_ramp
    rc.elements[0].position=.31;rc.elements[0].color=(.56,.095,.022,1)
    rc.elements[1].position=.7;rc.elements[1].color=(1,.7,.202,1)
    rc.elements.new(.51).color=(.96,.348,.051,1)
    link(star,plasma.outputs['Fac'],color.inputs[0])
    link(star,color.outputs[0],surface(star).inputs['Emission Color'])
    edge=node(star,'LayerWeight')
    gain=node(star,'MapRange')
    gain.inputs['To Min'].default_value=4.3
    gain.inputs['To Max'].default_value=.34
    link(star,edge.outputs['Facing'],gain.inputs[0])
    link(star,gain.outputs[0],surface(star).inputs['Emission Strength'])
    sun=sphere(O,1.18,star,216)
    planet=sphere(O,.163,metal('Shadow',(.005,.004,.007),0,.7),96)
    for t in range(1,97):
        a=(t-48.5)*.0048
        planet.location=(6*M.sin(a),-6*M.cos(a),.276*M.cos(a))
        planet.keyframe_insert(data_path='location',frame=t)
        sun.rotation_euler.z=.00043*t
        sun.keyframe_insert(data_path='rotation_euler',frame=t)
    stars((-7,7),(2,7),(-4,4),240)
    cam_data.type='ORTHO'
    cam_data.ortho_scale=4.85
    frame(1,(0,-11,0),O)
    bloom(1.2)
if args.shot=='transit':
    stellar_transit()
    finish()

# Batch the stars by population. Each point is a luminous octahedron with
# genuine depth, so camera moves preserve parallax even in the crowded core.
def points_of_light(name,points):
    verts=[];faces=[];indices=[]
    mats=[metal('Spectrum',rgb,0,.7,glow=g) for rgb,g in [
        ((.29,.613,1),7),((.793,.843,1),5),((1,.725,.388),4),
        ((1,.19,.034),6),((.146,.417,1),32),((1,.413,.062),24),
        ((.835,.93,1),24),((.227,.474,.895),.65)]]
    for pos,r,k in points:
        p=V(pos);n=len(verts)
        verts.extend([p+v*r for v in (X,Y,-X,-Y,Z,-Z)])
        for j in range(4):
            u,v=n+j,n+(j+1)%4
            faces.extend([(u,v,n+4),(v,u,n+5)])
            indices.extend([k,k])
    return sculpt(name,verts,faces,mats,indices,False)
def dark_sky():
    S.cycles.max_bounces=0
    S.cycles.use_denoising=False
    points_of_light('Distant field',[
        ((R.uniform(-15,15),R.uniform(12,35),R.uniform(-10,15)),
         R.uniform(.008,.024),R.choice([1,2,0,7,7])) for _ in range(2100)])
    bloom(1.04)
def star_clusters():
    dark_sky()
    for k in (0,1):
        field=[]
        for j in range(6450):
            a=R.uniform(0,pi*2)
            c=R.uniform(-1,1);s=M.sqrt(1-c*c)
            r=min(2.4,abs(R.gauss(0,.69 if k else .886))+.014)
            p=(r*s*M.cos(a),r*s*M.sin(a),c*r)
            color=R.choice([1,2,2,3] if k else [1,1,0,0,2])
            size=R.uniform(.002,.009)
            if j<41:
                color=5 if k else R.choice([4,6,4])
                size*=3.3
            field.append((p,size,color))
        cluster=points_of_light('Amber' if k else 'Blue',field)
        cluster.location.x=(2*k-1)*1.83
    cam_data.lens=51
    frame(1,(-2.5,-11,1.26),(-.44,0,-.12))
    frame(96,(1.82,-9.04,-.11),(.46,0,0))
if args.shot=='twoclusters':
    star_clusters()
    finish()

def spiral_disk():
    dark_sky()
    clouds=[]
    for j in range(26100):
        if j<6080:
            r=abs(R.gauss(0,.367))
            a=R.uniform(-pi,pi);h=R.gauss(0,.167)
            color=R.choice([2,1,5,3,2]);size=R.uniform(.002,.012)
        else:
            r=.138+abs(R.gauss(1.46,.87))
            a=2.71*M.log(.57*r)+pi*(j%2)+R.gauss(0,.25 if j%3 else 1.69)
            h=R.gauss(0,.06)
            color=R.choice([0,1,2,7,7] if j%3 else [1,3,7,2])
            size=R.uniform(.002,.012)
            if j%98==1:
                size=.021;color=4
        clouds.append(((r*M.cos(a),r*M.sin(a),h),size,color))
    obj=points_of_light('Disk and central bulge',clouds)
    # Camera orbits the source. This is a static density pattern.
    cam_data.lens=50
    for t in range(1,97):
        a=.57*(t-48.5)/95
        d=9.6-.017*t
        frame(t,(d*M.sin(a),-d*M.cos(a),6.34-.031*t),O)
if args.shot=='starlanes':
    spiral_disk()
    finish()

def ruler_distance():
    dark_sky()
    _,dark,_,brass,aqua,gold=workshop_metals()
    # Two rigid equal rulers at different distances in a local perspective
    # model. The cosmological calibration is provided in the interactive.
    for i,y in enumerate((0,6.6)):
        c=V((0,y,-.69 if not i else 1.32))
        marker=[aqua,gold][i]
        rod(c-X*1.78,c+X*1.78,.019,marker)
        for n in range(-8,9):
            p=c+X*(1.78*n/8)
            d=.183 if n%4==0 else .07
            rod(p-Z*d,p+Z*d,.019 if n%4==0 else .012,marker)
        objects=[]
        for sign in (-1,1):
            center=c+sign*1.78*X
            for n in range(2120):
                a=R.uniform(0,pi*2);r=abs(R.gauss(0,.162))
                p=V((r*M.cos(a),r*M.sin(a),R.gauss(0,.018)))
                p=Matrix.Rotation(.92,3,'X') @ p
                p=Matrix.Rotation(.48*sign,3,'Y') @ p
                objects.append((center+p,R.uniform(.003,.008),R.choice([1,0,7] if not i else [2,1,3])))
            ring(center,Y,.466,.011,marker)
        points_of_light('Anchor galaxies',objects)
    cam_data.lens=55
    frame(1,(-1.4,-10,.06),(-.41,0,-.046))
    frame(96,(0,-8.2,0),O)
if args.shot=='ruler':
    ruler_distance()
    finish()

def parcel_lift():
    white,dark,al,copper,aqua,gold=workshop_metals()
    cardboard=metal('Kraft',(.445,.224,.071),.016,.68,140,.002)
    box((0,0,-.19),(12,11,.28),dark,.046)
    box((0,0,.044),(3.02,2.26,.2),al,.042)
    box((0,0,.17),(2.92,2.11,.08),dark,.017)
    parts=[]
    for s in (-1,1):
        x=s*1.095
        box((x,.48,1.521),(.133,.29,2.806),dark,.025)
        rod((x,.27,.24),(x,.27,2.91),.043,al)
        box((x,.317,2.74),(.187,.017,.18),gold,.008)
        for i in range(17):
            box((x+.073*s,.462,.36+i*.138),(.024,.125 if i%4==0 else .061,.013),aqua)
        parts.append(box((x,.267,.67),(.207,.149,.35),copper,.024))
        parts.append(box((x,-.06,.598),(.139,.85,.132),al,.016))
        for y in (-.78,.78):
            rod((x*1.165,y,.2),(x*1.165,y,.247),.061,al,6,.004)
    box((0,.475,2.95),(2.406,.305,.18),al,.036)
    for x in [-.53,.53]:
        rod((x,.1,.192),(x,.1,.50),.148,copper,56,.025)
        piston=rod((x,.1,.27),(x,.1,.569),.093,al,60)
        for t,d in [(1,0),(89,1.424)]:
            piston.scale.z=(.299+d)/.299
            piston.location.z=.4195+d/2
            piston.keyframe_insert(data_path='scale',frame=t)
            piston.keyframe_insert(data_path='location',frame=t)
    parts.extend([box((0,-.153,.609),(2.05,1.34,.127),dark,.021),
                  box((0,-.153,.685),(2,1.31,.027),al,.006),
                  box((0,-.834,.615),(1.82,.012,.037),aqua,.003),
                  box((0,-.147,1.047),(1.373,.897,.695),cardboard,.017),
                  box((0,-.147,1.396),(.17,.895,.01),copper,.004),
                  box((0,-.599,1.308),(.17,.011,.177),copper,.004),
                  box((.275,-.603,1.015),(.419,.01,.267),white,.012)])
    for j in range(23):
        parts.append(box((.13+j*.011,-.612,1.02),(.003+R.random()*.006,.005,.131),dark))
    for p in parts:
        p.keyframe_insert(data_path='location',frame=1)
        p.location.z+=1.424
        p.keyframe_insert(data_path='location',frame=89)
    studio_day(1.27)
    cam_data.lens=47
    frame(1,(2.69,-5.424,2.491),(0,0,1.085))
    frame(96,(-1.77,-5.315,3.131),(0,0,2.109))
if args.shot=='parcel':
    parcel_lift()
    finish()

def weather_station():
    white,dark,al,copper,aqua,gold=workshop_metals()
    sky_panel([(.0,(.357,.535,.818)),(.41,(1.258,.709,.402)),(.538,(.376,.61,.884)),(.71,(.062,.205,.478))],h=13)
    studio_day(1.3)
    rod((0,0,-3),(0,0,1.57),.079,al,60)
    rod(O,Z*.77,.139,dark,48,.018)
    for j in range(7):
        z=.084*j+.17
        rod(Z*z,Z*(z+.041),.231,white,60,.013)
    for z in (.966,1.283):
        rod(Z*z,Z*(z+.168),.129,white,50,.022)
        ring(Z*z,Z,.124,.014,copper)
    box((0,.013,-.126),(1.99,.177,.166),al,.018)
    rod((-.81,.013,-.196),(-.81,.013,.34),.09,dark)
    for j in range(6):
        z=.077*j+.087
        rod((-.81,.013,z),(-.81,.013,z+.06),.275,white,60,.024)
    box((.74,-.027,.183),(.669,.426,.758),white,.046)
    box((.74,-.253,.183),(.547,.06,.639),dark,.019)
    for i in range(4):
        box((.61+i*.087,-.286,.155),(.051,.019,.164+.057*i),aqua if i<3 else gold,.005)
    for x in (.6,.884):
        tube_path([(x,-.083,-.149),(x,-.125,-.353),(.4,-.052,-.423),(.036,-.04,-.337)],.024,dark)
    rotor=bpy.data.objects.new('Anemometer',None)
    S.collection.objects.link(rotor)
    rotor.location.z=1.568
    for j in range(3):
        a=j*2*pi/3;u=X*M.cos(a)+Y*M.sin(a);v=Z.cross(u)
        rod(u*.043,u*.681,.024,al).parent=rotor
        verts=[];faces=[]
        for m in range(13):
            th=(m+.01)*pi/24.02
            for n in range(32):
                phi=2*pi*n/32
                verts.append(u*.87+.195*(v*M.cos(th)+(u*M.cos(phi)+Z*M.sin(phi))*M.sin(th)))
                if m>0:
                    k=(m-1)*32+n;q=(m-1)*32+(n+1)%32
                    faces.append((k,q,q+32,k+32))
        cup=sculpt('Wind cup',verts,faces,[copper])
        cup.modifiers.new('Cup thickness','SOLIDIFY').thickness=.009
        cup.parent=rotor
        ring(.87*u,v,.194,.009,al).parent=rotor
    sphere((0,0,1.568),.13,dark)
    for t in range(1,97):
        rotor.rotation_euler.z=.073*t
        rotor.keyframe_insert(data_path='rotation_euler',frame=t)
    cam_data.lens=56
    frame(1,(2.14,-6.484,2.22),(0,0,.752))
    frame(96,(-1.524,-6.376,1.099),(0,0,.731))
if args.shot=='weatherbox':
    weather_station()
    finish()

def lowland_crossing():
    river_country(True)
    white,dark,al,copper,aqua,gold=workshop_metals()
    red=metal('Rust-red primer',(.442,.062,.018),.356,.44)
    asphalt=metal('Tarmac',(.073,.084,.093),.03,.83,83,.009)
    cast=metal('Cast concrete',(.416,.387,.328),.025,.843,106,.023)
    box((3,4,1.39),(53,1.844,.081),asphalt,.012)
    box((8,4,1.262),(10.24,2.106,.194),cast,.027)
    for j in range(54):box((-23+j,4,1.433),(.54,.048,.009),white)
    for s in (-1,1):
        x=8+s*4.8
        box((x,4,.522),(.78,2.18,1.34),cast,.046)
        box((x,4,1.127),(.884,2.256,.208),red,.036)
        y=4+s*.999
        box((8,y,1.461),(10.41,.123,.211),al,.017)
        box((8,y,2.685),(8.02,.127,.112),red,.011)
        box((3,4+s*.788,1.432),(53,.036,.011),white)
        for j in range(6):
            a=V((3.2+1.6*j,y,1.503));b=a+V((.8,0,1.17))
            rod(a,b,.069,red,8);rod(b,a+1.6*X,.069,red,8)
            rod(b-Z*1.165,b,.035,al,8)
            for k in (a,b):rod(k-.075*Y,k+.075*Y,.099,red,8)
        for j in range(24):
            x=3.2+j*.4
            rod((x,y,1.525),(x,y,1.758),.015,al,12)
        rod((3.2,y,1.746),(12.8,y,1.746),.02,al)
    for j in range(6):
        x=4+j*1.6
        box((x,4,2.691),(.084,2.088,.075),red,.011)
        if j<5:
            for s in (-1,1):rod((x,4+s,2.704),(x+1.6,4-s,2.704),.022,al,10)
    cam_data.lens=34
    frame(1,(2.11,-7.63,8.89),(7.992,4,1.24))
    frame(96,(7.84,-5.51,8.16),(8.1,4,1.36))
if args.shot=='crossing':
    lowland_crossing()
    finish()

def observation_pass():
    orbit()
    white,dark,al,copper,aqua,gold=workshop_metals()
    # Optical payload points down toward the rendered horizon.
    axis=V((0,.454,-.891)).normalized()
    base=V((0,-.51,-.75))
    glass=metal('Blue objective',(.012,.085,.16),.34,.084,glow=.28)
    for i,(depth,r,ma) in enumerate([(0,.292,white),(.19,.274,copper),(.38,.265,dark),(.57,.254,al),(.76,.241,dark)]):
        rod(base+axis*depth,base+axis*(depth+.207),r,ma,64,.018)
        ring(base+axis*(depth+.023),axis,r,.018,al)
    rod(base+axis*.958,base+axis*.982,.198,glass,80,.009)
    ring(base+axis*.964,axis,.219,.013,copper)
    for s in (-1,1):
        mount=V((s*.628,-.786,.06))
        for n in range(7):
            box(mount+n*.067*Z,(.088,.085,.033),aqua if n!=4 else copper,.006)
    cam_data.lens=46
    frame(1,(-3.37,-6.57,.311),(-.415,0,-.536))
    frame(96,(3.24,-8.08,2.713),(.219,0,-.849))
if args.shot=='earthwatch':
    observation_pass()
    finish()

def sorting_arm():
    white,dark,al,copper,aqua,gold=workshop_metals()
    base=V((0,.241,0));radius=1.269
    def at(a):
        return base+radius*V((M.sin(a),-M.cos(a),0))
    t0,t1=-.94,.94
    box((0,0,-.169),(9,9,.286),dark,.084)
    for a,color in [(t0,gold),(t1,aqua)]:
        p=at(a)
        rod(p,p+.132*Z,.528,al,64,.026)
        ring(p+.127*Z,Z,.47,.023,color)
        rod(p+.13*Z,p+.16*Z,.407,dark,64,.014)
    rod(base,base+.187*Z,.423,al,64,.039)
    for j in range(12):
        p=base+.346*V((M.cos(pi*j/6),M.sin(pi*j/6),0))
        rod(p+.177*Z,p+.209*Z,.028,dark,6)
    rod(base+.18*Z,base+1.367*Z,.173,white,56,.029)
    for h in [.21,.262,.924,1.092,1.304]:
        ring(base+h*Z,Z,.178,.023,copper)
    yaw=bpy.data.objects.new('Rotating carriage',None)
    S.collection.objects.link(yaw);yaw.location=base
    box((0,-.66,1.414),(.287,1.644,.189),white,.032).parent=yaw
    for j in range(7):
        box((0,-.25-.127*j,1.527),(.18,.039,.055),al,.011).parent=yaw
    rod(1.38*Z,1.62*Z,.258,dark,60,.024).parent=yaw
    ring(1.577*Z,Z,.248,.018,aqua).parent=yaw
    axis=-Y*radius
    rod(axis+Z*1.31,axis+Z*1.596,.21,copper,56,.025).parent=yaw
    guide=bpy.data.objects.new('Linear actuator',None)
    S.collection.objects.link(guide);guide.parent=yaw
    rod(axis+Z*.65,axis+Z*1.72,.064,al).parent=guide
    rod(axis+Z*.54,axis+Z*.727,.176,dark,48,.018).parent=guide
    ring(axis+Z*.61,Z,.179,.011,aqua).parent=guide
    rod(axis+Z*.505,axis+Z*.55,.121,al,40).parent=guide
    cargo=bpy.data.objects.new('Polymer sample',None)
    S.collection.objects.link(cargo)
    jade=metal('Reclaimed polymer',(.024,.332,.416),.1,.364,82,.001)
    box(.3325*Z,(.416,.416,.345),jade,.037).parent=cargo
    for x in (-.094,0,.094):
        box((x,-.209,.33),(.031,.017,.202),white,.006).parent=cargo
    def ease(t):
        x=max(0,min(1,t));return x*x*(3-2*x)
    for t in range(1,97):
        a=t0+(t1-t0)*ease((t-29)/41)
        h=.421*(1-ease((t-1)/14)+ease((t-16)/13)-ease((t-70)/13)+ease((t-83)/13))
        yaw.rotation_euler.z=a;guide.location.z=h
        cargo.location=at(a)+Z*(h if 15<=t<=83 else 0)
        cargo.rotation_euler.z=a-t0
        for obj,key in [(yaw,'rotation_euler'),(guide,'location'),(cargo,'location'),(cargo,'rotation_euler')]:
            obj.keyframe_insert(data_path=key,frame=t)
    studio_day()
    cam_data.lens=45
    frame(1,(-2.36,-5.73,3.17),(-.23,-.34,.82))
    frame(96,(1.571,-5.536,3.68),(.19,-.22,.761))
if args.shot=='sorter':
    sorting_arm()
    finish()

def access_console():
    white,dark,al,copper,aqua,gold=workshop_metals()
    teal=metal('Keycap',(.026,.26,.355),.14,.308,122,.002)
    box((0,.05,-.287),(15,14,.41),dark,.091)
    box(O,(3.48,1.96,.287),al,.135)
    box((0,0,.121),(3.411,1.892,.147),dark,.071)
    for x in (-1.49,1.49):
        for y in (-.781,.781):
            rod((x,y,.184),(x,y,.208),.037,al,8,.002)
    for i in range(11):
        box((-1.1+i*.047,-.692,.204),(.014,.138,.035),al,.005)
    for x in (-1.399,1.399):
        box((x,0,.202),(.046,.849,.012),copper,.003)
    caps=[]
    for i,x in enumerate([-.826,.806]):
        r=[.227,.474][i]
        rod((x,0,.19),(x,0,.258),r+.117,al,88,.017)
        rod((x,0,.239),(x,0,.287),r+.071,dark,88,.02)
        ring((x,0,.289),Z,r+.067,.012,[gold,aqua][i])
        cap=rod((x,0,.263),(x,0,.422),r,teal,96,.045)
        inset=ring((x,0,.422),Z,r*.628,.009,white)
        caps.append((cap,inset))
    cursor=bpy.data.objects.new('Replayed pointer probe',None)
    S.collection.objects.link(cursor)
    for a,b,r,m in [(0,.096,.034,dark),(.079,.154,.066,copper),(.147,.262,.099,al),(.262,1.54,.102,white)]:
        rod(a*Z,b*Z,r,m,60,.007).parent=cursor
    ring(.271*Z,Z,.105,.013,aqua).parent=cursor
    for t,x,z in [(1,-.99,.782),(16,-.771,.422),(21,-.771,.377),(29,-.771,.422),
                  (42,-.652,.782),(65,.601,.782),(74,.64,.422),(79,.64,.377),(86,.64,.422),(96,.64,.782)]:
        cursor.location=(x,.031,z);cursor.keyframe_insert(data_path='location',frame=t)
        for i,(key,inset) in enumerate(caps):
            offset=(z-.422) if z<.422 and ((x>0)==bool(i)) else 0
            for piece,rest in [(key,.3425),(inset,.422)]:
                piece.location.z=rest+offset;piece.keyframe_insert(data_path='location',frame=t)
    studio_day(.912)
    cam_data.lens=51
    frame(1,(-1.654,-4.521,3.291),(-.113,0,.308))
    frame(96,(.78,-4.499,3.552),(.136,0,.322))
if args.shot=='pointer':
    access_console()
    finish()

def rock_archive():
    # A closed educational block, with dipping lower beds truncated at a
    # common erosional contact. Newer beds lap across the irregular surface.
    colors=[(.126,.047,.024),(.435,.162,.064),(.678,.339,.112),(.119,.067,.039),
            (.357,.123,.043),(.698,.404,.203),(.189,.1,.046),(.439,.202,.12),(.677,.418,.253)]
    beds=[metal('Bed '+str(j),c,0,.83,44,.021) for j,c in enumerate(colors)]
    def surfaces(x,y):
        slope=.161*x+.112*M.sin(1.91*x+.43*y)
        roof=.239+.026*M.sin(4*x)*M.cos(3*y)+.042*M.sin(x*3+y)
        u=.026*M.cos(x*4+y)*M.sin(2*y)+.012*M.cos(8*x-y)
        return [-1.12,-.923+.045*x+u,-.751+.083*x+u,-.548+slope*.68+u,
                -.338+slope*.92+u,min(roof,max(-.296+slope*.92+u,-.038+.215*x+.05*M.sin(x+y)+u)),roof,
                .438+u,.657+.05*M.sin(y)+u,.93+u+.096*M.sin(x-2*y)]
    # Form each side from shared sampled boundaries. Avoid caps on
    # coincident internal surfaces and omit a pinched-out face.
    n=80
    vertices=[];faces=[];codes=[]
    for j in range(n+1):
        for i in range(n+1):
            x=3.88*(i/n-.5);y=2.56*(j/n-.5)
            vertices.extend([(x,y,h) for h in surfaces(x,y)])
    for i in range(n):
        for j in range(n):
            a=10*(j*(n+1)+i);b=a+10;c=b+10*(n+1);d=c-10
            faces.extend([(a,d,c,b),(a+9,b+9,c+9,d+9)])
            codes.extend([0,8])
            for side,l,r in [(j==0,a,b),(i==n-1,b,c),(j==n,c,d),(i==0,d,a)]:
                if not side:continue
                for k in range(9):
                    if vertices[l+k][2]==vertices[l+k+1][2] and vertices[r+k][2]==vertices[r+k+1][2]:continue
                    faces.append((l+k,r+k,r+k+1,l+k+1));codes.append(k)
    nodes={};panels=[]
    for face in faces:
        cells=[nodes.setdefault(vertices[idx],len(nodes)) for idx in face]
        panels.append(tuple(dict.fromkeys(cells)))
    sculpt('Erosional contact',list(nodes),panels,beds,codes,False)
    white,dark,al,copper,aqua,gold=workshop_metals()
    box((0,0,-1.23),(4.187,2.871,.205),dark,.062)
    box((0,0,-1.35),(4.099,2.769,.055),copper,.009)
    for x in [-1.271,1.332]:
        rod((x,-1.318,-1.116),(x,-1.318,1.111),.013,white)
        for j in range(12):
            z=.189*j-1.02
            rod((x,-1.328,z),(x+(.061 if j%2 else .105),-1.328,z),.008,gold)
    studio_day(.914)
    cam_data.lens=43
    frame(1,(-3.152,-7.826,2.752),(0,0,-.234))
    frame(96,(2.386,-7.091,1.043),(.067,0,-.097))
if args.shot=='outcrop':
    rock_archive()
    finish()

def rain_radar():
    white,dark,al,copper,aqua,gold=workshop_metals()
    sky_panel([(.12,(.047,.095,.197)),(.477,(.68,.597,.546)),(.635,(.127,.183,.279)),(.74,(.056,.083,.182))],h=15)
    studio_day(.802)
    hill=metal('Rock',(.066,.11,.098),.03,.87,19,.045)
    for j in range(24):
        m=sphere((R.uniform(-14,14),R.uniform(4,9),R.uniform(-1.92,-1.04)),1,hill,28)
        m.scale=(R.uniform(1.8,3),2,R.uniform(.5,1.661))
    box((0,0,-.181),(5,4,.32),dark,.07)
    for k in range(4):
        a=k*pi/2+.8
        p=V((M.cos(a),M.sin(a),0))
        rod(.614*p,.396*p+.873*Z,.073,al)
        rod(.614*p,.396*Z.cross(p)+.873*Z,.032,white)
    rod(Z*.83,Z*.946,.64,al,64,.018)
    rod(Z*.946,Z*1.127,.534,dark,64,.013)
    ring(Z*1.046,Z,.535,.015,aqua)
    turn=bpy.data.objects.new('Scan azimuth',None)
    S.collection.objects.link(turn)
    turn.location.z=1.13
    axis=V((0,-.942,.335)).normalized()
    up=X.cross(-axis)
    center=.693*Z
    for s in (-1,1):
        rod(.326*s*X,.281*s*X+center-axis*.112,.096,al).parent=turn
    rod(center-axis*.28,center,.332,copper,60,.026).parent=turn
    verts=[];faces=[]
    for j in range(28):
        r=(j+.001)/27
        for k in range(96):
            a=k*pi/48;v=X*M.cos(a)+up*M.sin(a)
            verts.append(center+v*r+axis*(r*r*.411))
            if j:
                n=(j-1)*96+k;m=(j-1)*96+(k+1)%96
                faces.append((n,m,m+96,n+96))
    dish=sculpt('Paraboloid',verts,faces,[white]);dish.parent=turn
    dish.modifiers.new('Dish thickness','SOLIDIFY').thickness=.016
    ring(center+axis*.411,axis,1.002,.027,al).parent=turn
    for j in range(3):
        a=j*pi*2/3+pi/2
        rod(center+axis*.411+X*M.cos(a)+up*M.sin(a),center+axis*.718,.017,dark).parent=turn
    rod(center+axis*.584,center+axis*.777,.127,copper,40,.013).parent=turn
    for t in range(1,97):
        turn.rotation_euler.z=-1.12+.019*t
        turn.keyframe_insert(data_path='rotation_euler',frame=t)
    cam_data.lens=50
    frame(1,(3.563,-7.483,2.371),(0,0,1.52))
    frame(96,(1.874,-7.835,2.712),(0,0,1.468))
if args.shot=='isobars':
    rain_radar()
    finish()

def profiling_float():
    sinking()
    white,dark,al,copper,aqua,gold=workshop_metals()
    red=metal('Buoy lacquer',(.926,.132,.009),.192,.283,115,.0008)
    hull=bpy.data.objects.new('Water column float',None)
    S.collection.objects.link(hull)
    parts=[rod(Z*-.846,Z*.714,.247,red,96,.042)]
    for z in [-.836,-.729,.452,.614,.72]:
        parts.append(rod(Z*z,Z*(z+.063),.26,dark if z<0 else al,72,.011))
    parts.append(rod(Z*.762,Z*.818,.207,white,72,.017))
    for x in (-.136,0,.136):
        b=x*X+Z*.807
        parts.extend([rod(b,b+Z*.175,.042,copper),rod(b+Z*.116,b+Z*(.47 if x else .696),.019,white)])
    parts.append(ring(Z*.533,Z,.246,.012,aqua))
    parts.append(sphere(-.818*Z,.221,dark,52))
    for p in parts:p.parent=hull
    for t in range(1,97):
        hull.location=(.132*M.sin(t*.044),0,-.624+t*.0094)
        hull.rotation_euler.y=.077*M.sin(t*.073)
        hull.rotation_euler.z=t*.022
        hull.keyframe_insert(data_path='location',frame=t)
        hull.keyframe_insert(data_path='rotation_euler',frame=t)
    cam_data.dof.aperture_fstop=.96
    cam_data.lens=53
    frame(1,(-1.444,-7.913,.346),(0,0,-.296),O)
    frame(96,(1.314,-7.836,.616),(0,0,.367),O)
if args.shot=='upwelling':
    profiling_float()
    finish()

def watershed_table():
    white,dark,al,copper,aqua,gold=workshop_metals()
    water=metal('Catchment',(.021,.19,.32),.17,.256,163,.004)
    soil=metal('Soil',(.304,.142,.053),0,.77,52,.026)
    turf=metal('Meadow',(.121,.314,.072),0,.766,91,.027)
    leaf=metal('Crown',(.071,.216,.046),0,.71,28,.052)
    box((0,0,-.414),(5.11,3.183,.426),dark,.093)
    box((0,0,-.177),(4.96,3.044,.143),water,.033)
    for s in (-1,1):
        x=s*1.378
        box((x,0,-.052),(2.169,3,.246),soil,.023)
        box((x,0,.088),(2.166,3,.054),turf if s<0 else al,.018)
    for i in range(6):
        x=.909+(i%2)*.929;y=-.954+(i//2)*.945
        box((x,y,.332),(.626,.617,.436),white,.032)
        for j in (-1,1):
            roof=box((x+.172*j,y,.644),(.436,.708,.044),copper,.008)
            roof.rotation_euler.y=j*.548
            box((x+.142*j,y-.316,.342),(.127,.016,.147),dark,.009)
    for j in range(24):
        x=R.uniform(-2.21,-.66);y=R.uniform(-1.277,1.27)
        rod((x,y,.102),(x,y,.415),.027,copper,12)
        sphere((x,y,.465),R.uniform(.12,.226),leaf,20)
    for j in range(15):
        x=R.uniform(-.21,.21)
        drop=sphere((x,0,-.104),.024,aqua,12)
        drop.scale.y=2.51
        for i in range(1,97):
            drop.location.y=1.436-((j*.194+.031*i)%2.883)
            drop.keyframe_insert(data_path='location',frame=i)
    studio_day(.954)
    S.cycles.max_bounces=2
    cam_data.lens=41
    frame(1,(-2.261,-6.158,5.062),(0,0,.125))
    frame(96,(2.171,-5.518,5.619),(.145,0,.118))
if args.shot=='weir':
    watershed_table()
    finish()
