#!/usr/bin/env python3
"""Generate a tiny, source-controlled low-poly GLB placeholder for Memory Tag scenes."""
from __future__ import annotations
import json, math, struct
from pathlib import Path

# Silhouette is a simple fitted tee in the same visual spirit as the SVG artwork.
outline = [(-.48, 1.0), (-.90, .77), (-1.18, .22), (-.86, .06), (-.70, .38), (-.70, -1.0), (.70, -1.0), (.70, .38), (.86, .06), (1.18, .22), (.90, .77), (.48, 1.0), (0, .68)]

def signed_area(poly):
    return sum(poly[i][0]*poly[(i+1)%len(poly)][1] - poly[(i+1)%len(poly)][0]*poly[i][1] for i in range(len(poly))) / 2

def cross(a,b,c):
    return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])

def inside(p,a,b,c):
    x=cross(a,b,p); y=cross(b,c,p); z=cross(c,a,p)
    return x >= -1e-8 and y >= -1e-8 and z >= -1e-8

def triangulate(poly):
    ids=list(range(len(poly)))
    if signed_area(poly) < 0: ids.reverse()
    tris=[]
    while len(ids)>3:
        for k in range(len(ids)):
            a,b,c=ids[k-1],ids[k],ids[(k+1)%len(ids)]
            if cross(poly[a],poly[b],poly[c]) <= 1e-8: continue
            if any(inside(poly[q],poly[a],poly[b],poly[c]) for q in ids if q not in (a,b,c)): continue
            tris.append((a,b,c)); ids.pop(k); break
        else: raise ValueError('Could not triangulate tee outline')
    tris.append(tuple(ids)); return tris

# Primitive helper emits independent, flat-shaded triangles to keep the GLB simple.
def primitive(triangles, color):
    verts=[]; indices=[]
    for tri in triangles:
        base=len(verts)//3
        for p in tri: verts.extend(p)
        indices.extend((base,base+1,base+2))
    return {'positions':verts,'indices':indices,'color':color}

faces=[]
triangles=triangulate(outline)
front=[[(outline[i][0],outline[i][1],.055) for i in t] for t in triangles]
back=[[(outline[i][0],outline[i][1],-.055) for i in reversed(t)] for t in triangles]
faces += [primitive(front, [1.0,.353,.212,1]), primitive(back,[1.0,.353,.212,1])]
for i,a in enumerate(outline):
    b=outline[(i+1)%len(outline)]
    faces.append(primitive([[(a[0],a[1],.055),(a[0],a[1],-.055),(b[0],b[1],-.055)],[(a[0],a[1],.055),(b[0],b[1],-.055),(b[0],b[1],.055)]],[.78,.20,.12,1]))
# stitched Memory Tag: cream patch, ink ring, vermilion memory pin.
rect=[(.29,.20,.07),(.60,.20,.07),(.60,-.20,.07),(.29,-.20,.07)]
faces.append(primitive([[rect[0],rect[1],rect[2]],[rect[0],rect[2],rect[3]]],[.953,.92,.843,1]))
def disk(cx,cy,r,z,color,n=20):
    pts=[(cx+math.cos(2*math.pi*i/n)*r,cy+math.sin(2*math.pi*i/n)*r,z) for i in range(n)]
    return primitive([[(cx,cy,z),pts[i],pts[(i+1)%n]] for i in range(n)],color)
faces.append(disk(.445,.045,.093,.073,[.08,.067,.06,1]))
faces.append(disk(.445,.045,.029,.075,[1,.353,.212,1]))
# Small stitched bars on the tag.
for y,w in [(-.07,.18),(-.12,.12)]:
    x=.445; h=.014; z=.075
    q=[(x-w/2,y-h/2,z),(x+w/2,y-h/2,z),(x+w/2,y+h/2,z),(x-w/2,y+h/2,z)]
    faces.append(primitive([[q[0],q[1],q[2]],[q[0],q[2],q[3]]],[.08,.067,.06,1]))

# Re-center the tag geometry so it can expand from its stitched position as a group.
for part in faces[15:]:
    for i in range(0, len(part['positions']), 3):
        part['positions'][i] -= .445
        part['positions'][i + 1] -= .045

binary=bytearray(); views=[]; accessors=[]
def add_accessor(data, component_type, accessor_type, target, count, minv=None, maxv=None):
    while len(binary)%4: binary.append(0)
    start=len(binary); binary.extend(data); view_index=len(views)
    views.append({'buffer':0,'byteOffset':start,'byteLength':len(data),'target':target})
    acc={'bufferView':view_index,'componentType':component_type,'count':count,'type':accessor_type}
    if minv is not None: acc['min']=minv
    if maxv is not None: acc['max']=maxv
    accessors.append(acc); return len(accessors)-1
meshes=[]
for part in faces:
    pos=part['positions']; idx=part['indices']
    pa=add_accessor(struct.pack('<%sf'%len(pos),*pos),5126,'VEC3',34962,len(pos)//3,[min(pos[i::3]) for i in range(3)],[max(pos[i::3]) for i in range(3)])
    ia=add_accessor(struct.pack('<%sH'%len(idx),*idx),5123,'SCALAR',34963,len(idx))
    mat=len(meshes)
    meshes.append({'primitives':[{'attributes':{'POSITION':pa},'indices':ia,'material':mat,'mode':4}]})
materials=[{'pbrMetallicRoughness':{'baseColorFactor':p['color'],'metallicFactor':0,'roughnessFactor':.92},'doubleSided':True} for p in faces]
nodes=[{'mesh':i,'name':f'MemoryTeePart{i:02d}'} for i in range(15)] + [{'mesh':i,'name':f'MemoryTagPart{i:02d}'} for i in range(15,len(meshes))]
nodes.append({'name':'MemoryTag','translation':[.445,.045,0],'children':list(range(15,len(meshes)))})
scene={'asset':{'version':'2.0','generator':'Memory Makers placeholder tee generator'},'scene':0,'scenes':[{'nodes':list(range(15))+[len(nodes)-1]}],'nodes':nodes,'meshes':meshes,'materials':materials,'accessors':accessors,'bufferViews':views,'buffers':[{'byteLength':len(binary)}]}
js=json.dumps(scene,separators=(',',':')).encode(); js += b' ' *((4-len(js)%4)%4)
binary += b'\0' *((4-len(binary)%4)%4)
total=12+8+len(js)+8+len(binary)
out=struct.pack('<4sII',b'glTF',2,total)+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(binary),0x004E4942)+binary
path=Path('public/models/placeholder-memory-tee.glb'); path.write_bytes(out)
print(f'{path}: {len(out):,} bytes')
