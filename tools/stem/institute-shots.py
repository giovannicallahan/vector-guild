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
    'cell', 'shells', 'planes', 'islands', 'marine', 'corridor'])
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
