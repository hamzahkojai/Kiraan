import bpy,math,os,sys
from mathutils import Vector,Matrix,Euler
from bpy_extras.object_utils import world_to_camera_view as W2C
R=math.radians
def baru(res=320,spp=96,persp=None):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.preferences.addon_enable(module='cycles')
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.02; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=7; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=4
    s.render.resolution_x=s.render.resolution_y=res; s.render.film_transparent=True; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.threads_mode='FIXED'; s.render.threads=2
    s.view_settings.view_transform='Khronos PBR Neutral'; s.view_settings.look='None'; s.view_settings.exposure=.12
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links; bg=n['Background'] if 'Background' in n else n.new('ShaderNodeBackground')
    tc=n.new('ShaderNodeTexCoord'); sp=n.new('ShaderNodeSeparateXYZ'); mr=n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=-1; ra=n.new('ShaderNodeValToRGB'); e=ra.color_ramp.elements; e[0].position=.12; e[0].color=(.34,.33,.32,1); e[1].position=.95; e[1].color=(1,1,1,1); m=ra.color_ramp.elements.new(.55); m.color=(.78,.78,.8,1)
    l.new(tc.outputs['Generated'],sp.inputs[0]); l.new(sp.outputs['Z'],mr.inputs['Value']); l.new(mr.outputs[0],ra.inputs[0]); l.new(ra.outputs[0],bg.inputs['Color']); bg.inputs['Strength'].default_value=.66
    lampu((-3.6,-4.2,5.2),4.2,430,(1,.97,.92)); lampu((5,-2.6,1.6),3.2,120,(.86,.92,1)); lampu((1.5,4.4,4.6),3.6,360,(1,1,1)); lampu((-4.6,1.4,-.6),2.6,70,(1,.86,.66)); lampu((-.6,-6,-2.6),3.4,90,(1,.95,.88)); lampu((-2.2,-7,1.2),3,120,(1,.98,.94))
    cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); s.collection.objects.link(cam); s.camera=cam
    if persp: cd.lens=persp; cam.location=(0,-12,0)
    else: cd.type='ORTHO'; cam.location=(0,-20,0)
    cam.rotation_euler=(R(90),0,0); return s
def lampu(loc,size,p,col):
    d=bpy.data.lights.new('a','AREA'); d.energy=p; d.size=size; d.color=col; o=bpy.data.objects.new('a',d); o.location=loc; o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o
def hexc(h): h=h.lstrip('#'); f=lambda v:(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4); return tuple(f(int(h[i:i+2],16)/255) for i in (0,2,4))+(1,)
WARNA=dict(emas=('#ffc12b',.5,.27),emasT=('#f59a14',.4,.33),merah=('#e5323f',0,.3),merahT=('#a81826',0,.35),hijau=('#17b877',0,.3),hijauT=('#0b7a50',0,.35),krim=('#f6f1e6',0,.34),putih=('#ffffff',0,.3),kelabu=('#8d9bb0',.1,.36),perak=('#d3dae4',.6,.28),biru=('#2f7bf0',0,.3),langit=('#7cc3ff',0,.3),navy=('#33415f',0,.32),coklat=('#a8592a',0,.4),jingga=('#ff7a1c',0,.3),kuning=('#ffcf26',0,.28),kaca=('#bfe3ff',0,.08),gelap=('#1a2233',0,.35),ungu=('#8a5cf0',0,.3))
_m={}
def M(n):
    try:
        if n in _m and _m[n].name: return _m[n]
    except ReferenceError: pass
    c,me,ro=WARNA[n]; m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=hexc(c); b.inputs['Metallic'].default_value=me; b.inputs['Roughness'].default_value=ro
    if me<.5: b.inputs['Coat Weight'].default_value=.45; b.inputs['Coat Roughness'].default_value=.12; b.inputs['Subsurface Weight'].default_value=.08; b.inputs['Subsurface Radius'].default_value=(.2,.12,.08)
    if n=='kaca': b.inputs['Transmission Weight'].default_value=.55; b.inputs['Alpha'].default_value=.62
    _m[n]=m; return m
def reg(o,mat,loc,rot,p):
    o.location=loc; o.rotation_euler=tuple(R(a) for a in rot); o.data.materials.append(M(mat)); 
    if o.name not in bpy.context.scene.collection.objects: bpy.context.scene.collection.objects.link(o)
    if p: o.parent=p
    return o
def licin(o,w=None,seg=5):
    if w: b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=R(35); b.harden_normals=False
    for f in o.data.polygons: f.use_smooth=True
    return o
def kosong(rot=(0,0,0),loc=(0,0,0),p=None,sk=1):
    e=bpy.data.objects.new('e',None); bpy.context.scene.collection.objects.link(e); e.rotation_euler=tuple(R(a) for a in rot); e.location=loc; e.scale=(sk,)*3; e.parent=p; return e
def _mesh(op,**k): op(**k); o=bpy.context.object; o.select_set(False); return o
def kotak(s,mat,loc=(0,0,0),rot=(0,0,0),r=.12,p=None,seg=6):
    o=_mesh(bpy.ops.mesh.primitive_cube_add,size=1); 
    for v in o.data.vertices: v.co=Vector((v.co.x*s[0],v.co.y*s[1],v.co.z*s[2]))
    licin(o,min(r,min(s)*.499),seg); return reg(o,mat,loc,rot,p)
def silinder(r,h,mat,loc=(0,0,0),rot=(90,0,0),b=.06,p=None,r2=None,v=96):
    o=_mesh(bpy.ops.mesh.primitive_cone_add,vertices=v,radius1=r,radius2=r if r2 is None else r2,depth=h); licin(o,b,5); return reg(o,mat,loc,rot,p)
def bola(r,mat,loc=(0,0,0),sk=(1,1,1),p=None):
    o=_mesh(bpy.ops.mesh.primitive_uv_sphere_add,segments=64,ring_count=32,radius=r)
    for v in o.data.vertices: v.co=Vector((v.co.x*sk[0],v.co.y*sk[1],v.co.z*sk[2]))
    licin(o); return reg(o,mat,loc,(0,0,0),p)
def gelang(R1,r,mat,loc=(0,0,0),rot=(90,0,0),p=None):
    o=_mesh(bpy.ops.mesh.primitive_torus_add,major_radius=R1,minor_radius=r,major_segments=96,minor_segments=24); licin(o); return reg(o,mat,loc,rot,p)
def bentuk(pts,d,mat,loc=(0,0,0),rot=(0,0,0),b=.08,p=None,lubang=None,bulat=0,poli=None):
    """bentuk 2D (x,z) ditebalkan d, tepi bulat b. Dikecilkan dulu dengan shapely supaya muka depan tak pernah berlubang"""
    from shapely.geometry import Polygon
    g=poli if poli is not None else Polygon(pts)
    if not g.is_valid: g=g.buffer(0)
    for h in (lubang or []): g=g.difference(Polygon(h))
    k=max(.0,bulat*.55); g=g.buffer(-(b+k),quad_segs=16).buffer(k,quad_segs=16) if k else g.buffer(-b,quad_segs=16)
    if k: g=g.buffer(k*.6,quad_segs=16).buffer(-k*.6,quad_segs=16)
    g=g.simplify(.0012); G=list(g.geoms) if g.geom_type=='MultiPolygon' else [g]
    cu=bpy.data.curves.new('s','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'
    for q in G:
        for c in [q.exterior]+list(q.interiors):
            P=list(c.coords)[:-1]; sp=cu.splines.new('POLY'); sp.points.add(len(P)-1); sp.use_cyclic_u=True
            for i,(x,y) in enumerate(P): sp.points[i].co=(x,y,0,1)
    cu.extrude=max(.001,d/2-b); cu.bevel_depth=b; cu.bevel_resolution=6
    o=bpy.data.objects.new('s',cu); return reg(o,mat,loc,(rot[0]+90,rot[1],rot[2]),p)
def bundar(P,r,n=8):
    o=[]; L=len(P)
    for i in range(L):
        a,b,c=Vector(P[i-1]),Vector(P[i]),Vector(P[(i+1)%L]); u=(a-b); v=(c-b); k=min(r,u.length*.48,v.length*.48); s=b+u.normalized()*k; e=b+v.normalized()*k
        for j in range(n+1): t=j/n; o.append(tuple(s*(1-t)**2+b*2*t*(1-t)+e*t*t))
    return o
def tiub(P,r,mat,loc=(0,0,0),rot=(0,0,0),p=None,tutup=False,halus=True):
    cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=8; cu.resolution_u=16; cu.use_fill_caps=True
    if halus:
        sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(P)-1)
        for i,q in enumerate(P): b=sp.bezier_points[i]; b.co=q; b.handle_left_type=b.handle_right_type='AUTO'
    else:
        sp=cu.splines.new('POLY'); sp.points.add(len(P)-1)
        for i,q in enumerate(P): sp.points[i].co=(*q,1)
    sp.use_cyclic_u=tutup; o=bpy.data.objects.new('t',cu); reg(o,mat,loc,rot,p)
    if not tutup:
        for q in (P[0],P[-1]):
            s=bola(r,mat,q,p=o)
    return o
def bintang(n,a,b,rot0=90): return [((a if i%2==0 else b)*math.cos(R(rot0+i*180/n)),(a if i%2==0 else b)*math.sin(R(rot0+i*180/n))) for i in range(2*n)]
def candle(h,w,mat,sumbu,loc=(0,0,0),p=None,r=None,d=None):
    """candle 3D gemuk: badan + sumbu atas/bawah"""
    d=d or w; e=kosong(loc=loc,p=p); kotak((w,d,h),mat,r=r or w*.3,p=e); T={'hijau':'hijau','merah':'merah','emas':'emas'}[mat]
    if sumbu[0]: silinder(w*.13,sumbu[0]+.1,T,(0,0,h/2+sumbu[0]/2-.05),(0,0,0),b=w*.1,p=e)
    if sumbu[1]: silinder(w*.13,sumbu[1]+.1,T,(0,0,-h/2-sumbu[1]/2+.05),(0,0,0),b=w*.1,p=e)
    return e
def jongkong(p=None,loc=(0,0,0),rot=(0,0,0),s=1,mat='emas'):
    """jongkong emas: trapezoid bertepi bulat, dengan cap timbul"""
    e=kosong(rot,loc,p,s); L,W,H,k=2.3,1.12,.62,.22; V=[(-L/2,-W/2,-H/2),(L/2,-W/2,-H/2),(L/2,W/2,-H/2),(-L/2,W/2,-H/2),(-L/2+k,-W/2+k*.8,H/2),(L/2-k,-W/2+k*.8,H/2),(L/2-k,W/2-k*.8,H/2),(-L/2+k,W/2-k*.8,H/2)]
    m=bpy.data.meshes.new('j'); m.from_pydata(V,[],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]); o=bpy.data.objects.new('j',m); licin(o,.11,6); reg(o,mat,(0,0,0),(0,0,0),e)
    return e
def syiling(r,t,p=None,loc=(0,0,0),rot=(0,0,0),lambang=True):
    e=kosong(rot,loc,p); silinder(r,t,'emas',b=t*.32,p=e); 
    for y in (-1,1): gelang(r*.86,r*.055,'emas',(0,y*t*.5,0),p=e)
    if lambang:
        for y in (-1,1):
            g=kosong((0,0,0 if y<0 else 180),(0,y*(t*.5),0),e)
            for x,h,z,a,b in ((-.36,.34,-.12,.12,.12),(0,.5,.02,.14,.12),(.36,.42,.2,.12,.14)):
                kotak((r*.2,t*.36,r*h*1.5),'emasT',(x*r,0,z*r),r=r*.06,p=g); kotak((r*.05,t*.3,r*(h*1.5+a+b+.12)),'emasT',(x*r,0,z*r),r=r*.02,p=g)
    return e
def muat(margin=1.08,geser=(0,0)):
    """rapatkan kamera supaya objek penuh dalam bingkai (ortho)"""
    s=bpy.context.scene; cam=s.camera; bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); X=[];Z=[]
    for o in s.objects:
        if o.type in ('MESH','CURVE','FONT') and not o.hide_render:
            ev=o.evaluated_get(dg); me=ev.to_mesh()
            if not me: continue
            for v in me.vertices: q=ev.matrix_world@v.co; X.append(q.x); Z.append(q.z)
            ev.to_mesh_clear()
    cx,cz=(max(X)+min(X))/2,(max(Z)+min(Z))/2; cam.location.x=cx+geser[0]; cam.location.z=cz+geser[1]; cam.data.ortho_scale=max(max(X)-min(X),max(Z)-min(Z))*margin
def render(f,res=None):
    s=bpy.context.scene
    if res: s.render.resolution_x=s.render.resolution_y=res
    s.render.filepath=os.path.abspath(f); bpy.ops.render.render(write_still=True)

def tulis(s,size,d,mat,loc=(0,0,0),rot=(0,0,0),p=None,b=.012,jarak=1.0,kurus=0):
    cu=bpy.data.curves.new('x','FONT'); cu.body=s; cu.size=size; cu.extrude=d; cu.bevel_depth=b; cu.bevel_resolution=3; cu.space_character=jarak; cu.offset=-kurus; cu.align_x='CENTER'; cu.align_y='CENTER'
    try: cu.font=bpy.data.fonts.load(FON)
    except Exception: pass
    o=bpy.data.objects.new('x',cu); return reg(o,mat,loc,(rot[0]+90,rot[1],rot[2]),p)
import glob
FON='/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
def panah(mat,L=1.6,w=.42,hw=1.05,hl=.72,d=.36,loc=(0,0,0),rot=(0,0,0),p=None,b=.1):   # anak panah ke atas
    hw*=1.16
    return bentuk([(-w/2,-L/2),(w/2,-L/2),(w/2,L/2-hl),(hw/2,L/2-hl),(0,L/2),(-hw/2,L/2-hl),(-w/2,L/2-hl)],d,mat,loc,rot,b,p,bulat=.05)
def panah2(mat,L=2.0,w=.4,hw=1.0,hl=.66,d=.36,loc=(0,0,0),rot=(0,0,0),p=None):
    hw*=1.16
    return bentuk([(-w/2,-L/2+hl),(-hw/2,-L/2+hl),(0,-L/2),(hw/2,-L/2+hl),(w/2,-L/2+hl),(w/2,L/2-hl),(hw/2,L/2-hl),(0,L/2),(-hw/2,L/2-hl),(-w/2,L/2-hl)],d,mat,loc,rot,.1,p,bulat=.05)
def lengkung(a0,a1,r,t,mat,p=None,hujung=True,k=1.0):   # panah melengkung (darjah), kepala di a1
    n=28; P=[(r*math.cos(R(a0+(a1-a0)*i/n)),0,r*math.sin(R(a0+(a1-a0)*i/n))) for i in range(n+1)]; o=tiub(P,t,mat,p=p,halus=False)
    if hujung:
        s=1 if a1>a0 else -1; x,z=P[-1][0],P[-1][2]; ta=a1+90*s; h=t*3.6*k; u=(math.cos(R(ta)),math.sin(R(ta))); v=(-u[1],u[0])
        bentuk([(x-v[0]*h*.62,z-v[1]*h*.62),(x+u[0]*h,z+u[1]*h),(x+v[0]*h*.62,z+v[1]*h*.62)],t*2.1,mat,b=t*.5,p=p,bulat=t*.6)
    return o
