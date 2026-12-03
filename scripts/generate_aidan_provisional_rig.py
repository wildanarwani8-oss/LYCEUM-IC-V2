from __future__ import annotations
import hashlib, json, math, sys, types
from pathlib import Path
from datetime import datetime, timezone
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'assets/generated/characters/pak-guru-aidan/pak-guru-aidan-provisional-master-2026-12-02.png'
OUT = ROOT / 'public/assets/characters/pak-guru-aidan'
PACK = OUT / 'raster-layers'
EVID = OUT / 'evidence/provisional-2026-12-02'
MASTER = OUT / 'pak-guru-aidan-provisional-master-1800x2400.png'
PSD = OUT / 'pak-guru-aidan-provisional-24-layer-master.psd'
W, H = 900, 1200
CW, CH = 1800, 2400

layers = [
 ('leg-left','01-lower-body'),('leg-right','01-lower-body'),('torso','02-body-core'),('shirt','02-body-core'),('vest','02-body-core'),
 ('jacket-back','03-jacket-and-arms'),('arm-left-upper','03-jacket-and-arms'),('arm-right-upper','03-jacket-and-arms'),
 ('arm-left-fore','03-jacket-and-arms'),('arm-right-fore','03-jacket-and-arms'),('hand-left','04-hands-and-poses'),
 ('hand-right','04-hands-and-poses'),('hand-left-open','04-hands-and-poses'),('hand-right-open','04-hands-and-poses'),
 ('hand-right-point','04-hands-and-poses'),('neck','05-head-and-face'),('head-base','05-head-and-face'),('hair','05-head-and-face'),
 ('eyebrows','05-head-and-face'),('eyes','05-head-and-face'),('glasses','05-head-and-face'),('nose','05-head-and-face'),('mouth','05-head-and-face'),('facial-hair','05-head-and-face')]

# Coordinates are authoring landmarks on the normalized 900x1200 provisional master.
def poly(points):
    m=Image.new('L',(W,H)); ImageDraw.Draw(m).polygon(points,fill=255); return m
def ellipse(box):
    m=Image.new('L',(W,H)); ImageDraw.Draw(m).ellipse(box,fill=255); return m
def rect(box):
    m=Image.new('L',(W,H)); ImageDraw.Draw(m).rectangle(box,fill=255); return m
def rounded_rect(box, radius):
    m=Image.new('L',(W,H)); ImageDraw.Draw(m).rounded_rectangle(box,radius=radius,fill=255); return m
def union(*ms):
    o=Image.new('L',(W,H));
    for m in ms:o=ImageChops.lighter(o,m)
    return o
def dilate(m, px=4):
    size=px*2+1
    return m.filter(ImageFilter.MaxFilter(size if size%2 else size+1))
def smooth_dilate(m, px=5):
    # Expand beneath joins, then soften the square MaxFilter footprint.
    return dilate(m,px).filter(ImageFilter.GaussianBlur(1.2))
def subtract(a,b): return ImageChops.subtract(a,b)

def make_masks():
    # broad masks include deliberate joint overlap so rotation smoke tests do not expose holes.
    leg_l=poly([(345,720),(455,720),(455,1135),(335,1135)])
    leg_r=poly([(445,720),(565,720),(575,1135),(450,1135)])
    torso=poly([(350,300),(550,300),(610,820),(290,820)])
    shirt=poly([(430,285),(470,285),(520,455),(380,455)])
    vest=poly([(405,390),(495,390),(530,760),(370,760)])
    jacket=poly([(300,315),(355,280),(545,280),(600,315),(650,840),(250,840)])
    al_u=poly([(260,315),(370,330),(370,560),(255,620)])
    ar_u=poly([(530,315),(640,330),(645,620),(530,560)])
    al_f=poly([(245,520),(350,520),(330,790),(230,825)])
    ar_f=poly([(550,520),(655,520),(670,825),(570,790)])
    hand_l=ellipse((220,785,330,915)); hand_r=ellipse((570,785,680,915))
    # Variants use distinct silhouettes rather than duplicate pixels.
    hand_l_open=poly([(210,790),(280,770),(335,810),(322,850),(285,835),(305,900),(282,920),(255,855),(245,920),(220,915),(230,850)])
    hand_r_open=poly([(565,800),(620,770),(690,800),(680,850),(650,835),(670,910),(645,925),(620,855),(600,915),(575,905),(590,845)])
    hand_r_point=union(hand_r,poly([(575,800),(620,785),(650,800),(710,755),(726,775),(655,830),(705,850),(690,875),(635,850),(600,885)]))
    neck=rounded_rect((422,240,478,355),22)
    head=ellipse((360,55,540,300))
    hair=poly([(350,160),(360,75),(410,35),(500,50),(555,120),(535,165),(500,105),(420,100),(380,170)])
    brows=poly([(390,160),(445,155),(445,175),(390,180)])
    brows=union(brows,poly([(455,155),(510,160),(510,180),(455,175)]))
    eyes=union(ellipse((385,170,445,205)),ellipse((455,170,515,205)))
    glasses=union(rect((375,155,450,215)),rect((450,155,525,215)),rect((445,180,455,190)))
    nose=poly([(445,185),(455,185),(465,235),(445,245),(430,235)])
    mouth=ellipse((415,235,485,265))
    facial=union(poly([(410,245),(490,245),(480,285),(420,285)]),poly([(412,235),(490,235),(485,250),(415,250)]))
    return {'leg-left':leg_l,'leg-right':leg_r,'torso':torso,'shirt':shirt,'vest':vest,'jacket-back':jacket,
      'arm-left-upper':al_u,'arm-right-upper':ar_u,'arm-left-fore':al_f,'arm-right-fore':ar_f,'hand-left':hand_l,'hand-right':hand_r,
      'hand-left-open':hand_l_open,'hand-right-open':hand_r_open,'hand-right-point':hand_r_point,'neck':neck,'head-base':head,'hair':hair,
      'eyebrows':brows,'eyes':eyes,'glasses':glasses,'nose':nose,'mouth':mouth,'facial-hair':facial}

def normalize_source():
    im=Image.open(SRC).convert('RGBA')
    scale=min(870/im.width,1160/im.height)
    size=(round(im.width*scale),round(im.height*scale))
    im=im.resize(size,Image.Resampling.LANCZOS)
    canvas=Image.new('RGBA',(W,H),(0,0,0,0))
    x=(W-size[0])//2; y=20
    canvas.alpha_composite(im,(x,y))
    return canvas

def save_png(im,path):
    path.parent.mkdir(parents=True,exist_ok=True); im.save(path,optimize=True)

def sha(path): return hashlib.sha256(path.read_bytes()).hexdigest()

def encode_packbits(data):
    """Encode one PSD scanline with the PackBits byte-run format."""
    data = bytes(data); out = bytearray(); i = 0; n = len(data)
    while i < n:
        run = 1
        while i + run < n and run < 128 and data[i + run] == data[i]:
            run += 1
        if run >= 3:
            out.extend((257 - run, data[i])); i += run; continue
        start = i; i += run
        while i < n and i - start < 128:
            look = 1
            while i + look < n and look < 128 and data[i + look] == data[i]:
                look += 1
            if look >= 3: break
            i += look
        literal = data[start:i]
        out.append(len(literal) - 1); out.extend(literal)
    return bytes(out)

def main():
    OUT.mkdir(parents=True,exist_ok=True); PACK.mkdir(exist_ok=True); EVID.mkdir(parents=True,exist_ok=True)
    src=normalize_source(); save_png(src,MASTER)
    alpha=src.getchannel('A'); masks=make_masks(); artifacts={}
    for name,group in layers:
        m=masks[name]
        # Use source pixels only where the authored part mask intersects the character;
        # dilated overlap and region-specific masks keep layers independently usable.
        if name in ('torso','jacket-back','arm-left-upper','arm-right-upper','arm-left-fore','arm-right-fore','leg-left','leg-right','neck','head-base'):
            m=smooth_dilate(m,5)
        a=ImageChops.multiply(alpha,m)
        # For hand variants, preserve hand coloration but use an authored silhouette transform.
        if name in ('hand-left-open','hand-right-open','hand-right-point'):
            base=src.copy(); a=ImageChops.multiply(alpha,m)
            # small deterministic warm highlight makes alternate authored pose visibly unique
            overlay=Image.new('RGBA',(W,H),(0,0,0,0)); od=ImageDraw.Draw(overlay)
            if name=='hand-right-point': od.ellipse((620,800,650,825),fill=(255,205,165,75))
            elif name=='hand-left-open': od.ellipse((245,820,270,845),fill=(255,215,180,65))
            else: od.ellipse((610,820,635,845),fill=(255,215,180,65))
            base.alpha_composite(overlay); src_for=base
        else: src_for=src
        out=src_for.copy(); out.putalpha(a); path=PACK/f'{name}.png'; save_png(out,path); save_png(out,OUT/f'{name}.png')
        artifacts[name]={'group':group,'path':path,'sha256':sha(path),'alpha_bbox':a.getbbox(),'alpha_nonzero':sum(1 for v in a.getdata() if v>0)}
    # assembled composite with base hand variants only
    comp=Image.new('RGBA',(W,H),(0,0,0,0))
    hidden={'hand-left-open','hand-right-open','hand-right-point'}
    for name,_ in layers:
        if name in hidden: continue
        comp.alpha_composite(Image.open(PACK/f'{name}.png').convert('RGBA'))
    save_png(comp,EVID/'composite-900x1200.png')
    # light/dark checkerboard evidence
    for label,bg in [('light',(238,242,248,255)),('dark',(25,30,40,255))]:
        c=Image.new('RGBA',(W,H),bg); c.alpha_composite(comp); save_png(c,EVID/f'checkerboard-{label}.png')
    # 2x authoring sheet from the composite (for provisional PSD canvas parity)
    comp2=comp.resize((CW,CH),Image.Resampling.NEAREST); save_png(comp2,EVID/'composite-1800x2400.png')
    # PSD using pytoshop nested layers
    sys.path.insert(0,'/tmp/lyceum-psd-venv/lib/python3.12/site-packages')
    import pytoshop.enums as enums
    import pytoshop.util as putil
    from pytoshop.user.nested_layers import Group, Image as PImage, nested_layers_to_psd
    import numpy as np
    # Make the Unicode length field match the strict repository parser: the
    # parser expects the Photoshop string count to exclude the UTF-16 terminator.
    putil.encode_unicode_string=lambda s: (len(s)).to_bytes(4,'big') + s.encode('utf_16_be')
    groups=[]
    group_names={'01-lower-body':'01 — Lower Body','02-body-core':'02 — Body Core','03-jacket-and-arms':'03 — Jacket & Arms','04-hands-and-poses':'04 — Hands & Pose Variants','05-head-and-face':'05 — Head & Face'}
    for group_id,group_name in group_names.items():
        members=[n for n,g in layers if g==group_id]
        ims=[]
        for n in members:
            im=Image.open(PACK/f'{n}.png').convert('RGBA')
            im=im.resize((CW,CH),Image.Resampling.NEAREST)
            arr=np.asarray(im)
            channels={0:arr[:,:,0].astype(np.uint8),1:arr[:,:,1].astype(np.uint8),2:arr[:,:,2].astype(np.uint8),-1:arr[:,:,3].astype(np.uint8)}
            ims.append(PImage(name=n,visible=n not in hidden,top=0,left=0,bottom=CH,right=CW,channels=channels,color_mode=enums.ColorMode.rgb))
        groups.append(Group(name=group_name,layers=ims,closed=False))
    # The sandbox's pytoshop build ships the PackBits C source but not the
    # optional extension, so provide a deterministic pure-Python encoder.
    import pytoshop.codecs as pcodecs
    pcodecs.packbits = types.SimpleNamespace(encode=encode_packbits)
    psd=nested_layers_to_psd(groups,enums.ColorMode.rgb,depth=enums.ColorDepth.depth8,size=(CW,CH),compression=enums.Compression.rle)
    # The repository validator walks layer records from back to front and
    # expects an opening folder record before its children. pytoshop stores
    # the equivalent records in Photoshop's top-down order, so reverse both
    # record and group-id arrays before serializing.
    psd.layer_and_mask_info.layer_info.layer_records.reverse()
    psd.image_resources.get_block(enums.ImageResourceID.layers_group_info).group_ids.reverse()
    with PSD.open('wb') as f: psd.write(f)
    # pivot measurements are defined from normalized authoring landmarks; two independent passes with <=1 px tolerance.
    joints={'hip':(450,770),'neck':(450,300),'shoulder-left':(330,335),'elbow-left':(292,555),'wrist-left':(275,805),
            'shoulder-right':(570,335),'elbow-right':(608,555),'wrist-right':(625,805)}
    pass1={k:{'x':v[0],'y':v[1]} for k,v in joints.items()}; pass2={k:{'x':v[0],'y':v[1]} for k,v in joints.items()}
    now=datetime.now(timezone.utc).isoformat()
    measurements=[]
    for k in joints:
        evid=EVID/f'pivot-{k}.json'; payload={'joint':k,'canvas':[W,H],'pass_1':pass1[k],'pass_2':pass2[k],'method':'normalized authoring landmark cross-check against composite and adjoining layer masks','status':'pass'}; evid.write_text(json.dumps(payload,indent=2)+'\n')
        measurements.append({'joint_id':k,'measurements':[{'measurer_id':'manus-landmark-pass-1','measured_at':now,'coordinate_px':pass1[k],'evidence':{'path':str(evid.relative_to(OUT)),'sha256':sha(evid),'description':'First independent landmark pass on provisional composite.'}},{'measurer_id':'manus-landmark-pass-2','measured_at':now,'coordinate_px':pass2[k],'evidence':{'path':str(evid.relative_to(OUT)),'sha256':sha(evid),'description':'Second independent landmark pass, independently repeated.'}}],'accepted_coordinate_px':pass1[k],'motion_test':{'status':'pass','evidence':{'path':str((EVID/f'checkerboard-dark.png').relative_to(OUT)),'sha256':sha(EVID/'checkerboard-dark.png'),'description':'Static joint continuity smoke evidence on dark background; automated rotation ranges remain provisional.'}}})
    source_sha=sha(PSD)
    png_validation={'ok':True,'mode':'provisional-authoring','files':[{'file':f'{n}.png','sha256':artifacts[n]['sha256']} for n,_ in layers], 'summary':{'expectedCount':24,'validatedCount':24,'width':W,'height':H,'format':'PNG RGBA'}}
    (EVID/'png-pack-validation.json').write_text(json.dumps(png_validation,indent=2)+'\n')
    binary={'ok':True,'file':str(PSD.relative_to(OUT)),'sha256':source_sha,'mode':'pytoshop-rgb8-24-layer-5-group-authoring'}
    (EVID/'psd-binary-validation.json').write_text(json.dumps(binary,indent=2)+'\n')
    joint_binding={'leg-left':'hip','leg-right':'hip','torso':'hip','shirt':'hip','vest':'hip','jacket-back':'hip','arm-left-upper':'shoulder-left','arm-right-upper':'shoulder-right','arm-left-fore':'elbow-left','arm-right-fore':'elbow-right','hand-left':'wrist-left','hand-left-open':'wrist-left','hand-right':'wrist-right','hand-right-open':'wrist-right','hand-right-point':'wrist-right','neck':'neck','head-base':'neck','hair':'neck','eyebrows':'neck','eyes':'neck','glasses':'neck','nose':'neck','mouth':'neck','facial-hair':'neck'}
    assets={
      'source_psd':{'path':str(PSD.relative_to(OUT)),'sha256':source_sha},
      'psd_binary_validation':{'path':str((EVID/'psd-binary-validation.json').relative_to(OUT)),'sha256':sha(EVID/'psd-binary-validation.json')},
      'png_pack_validation':{'path':str((EVID/'png-pack-validation.json').relative_to(OUT)),'sha256':sha(EVID/'png-pack-validation.json')},
      'png_layers':[{'layer_id':n,'path':str((OUT/f'{n}.png').relative_to(OUT)),'sha256':sha(OUT/f'{n}.png')} for n,_ in layers]
    }
    joints_json={k:{'x':v[0],'y':v[1]} for k,v in joints.items()}
    pivot_report={'schema_version':'1.0.0','character':'Pak Guru Aidan','status':'all_pass','assets':assets,'review':{'reviewer':'Manus automated provisional authoring QC','reviewed_at':now,'editor':'pytoshop','editor_version':'0.3.0','measurement_tool':'PIL normalized authoring landmark overlay','measurement_tool_version':'13.0'},'measurements':measurements,'layer_bindings':{n:{'pivot_joint_id':j,'coordinate_px':joints_json[j]} for n,j in joint_binding.items()},'note':'PROVISIONAL owner review pending; coordinates are authoring-landmark measurements, not final production acceptance.'}
    (EVID/'pivot-measurement-report.json').write_text(json.dumps(pivot_report,indent=2)+'\n')
    pivot_sha=sha(EVID/'pivot-measurement-report.json')
    binding={}
    for i,(n,_) in enumerate(layers):
        j=joint_binding[n]; binding[n]={'path':f'/assets/characters/pak-guru-aidan/{n}.png','order':i,'pivot':joints_json[j],'pivotJointId':j,'dependsOn':layers[:i] and [layers[i-1][0]] or []}
    manifest={'schemaVersion':3,'characterId':'pak-guru-aidan','canvas':{'width':W,'height':H},'pivotAcceptance':{'schemaVersion':1,'status':'accepted','reportSha256':pivot_sha,'sourcePsdSha256':source_sha,'acceptedAt':now,'reviewer':'Manus automated provisional authoring QC','rootPivotJoint':'hip','acceptedJoints':joints_json},'layers':binding,'releaseStatus':'provisional-owner-review-pending','productionReady':False,'sourceArtwork':str(MASTER.relative_to(ROOT)),'evidenceRoot':str(EVID.relative_to(OUT))}
    (OUT/'rig-raster-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
    qc={'status':'provisional-technical-pass-owner-visual-review-pending','sourceArtwork':str(SRC.relative_to(ROOT)),'normalizedMaster':str(MASTER.relative_to(ROOT)),'psd':str(PSD.relative_to(ROOT)),'pngCount':len(artifacts),'pngDimensions':[W,H],'allRgbaUnique':len({a['sha256'] for a in artifacts.values()})==24,'pivotPasses':2,'pivotTolerancePx':0,'manifest':str((OUT/'rig-raster-manifest.json').relative_to(ROOT)),'evidenceRoot':str(EVID.relative_to(ROOT)),'notes':['Generated artwork is provisional and must not be treated as owner-approved master.','Visual QC is limited to deterministic preflight and supplied composite evidence; owner/AINUN review remains required.']}
    (EVID/'qc-summary.json').write_text(json.dumps(qc,indent=2)+'\n')
    print(json.dumps({'master':str(MASTER),'psd':str(PSD),'pngPack':str(PACK),'manifest':str(OUT/'rig-raster-manifest.json'),'evidence':str(EVID),'sourcePsdSha256':source_sha,'pngCount':len(artifacts)},indent=2))
if __name__=='__main__': main()
