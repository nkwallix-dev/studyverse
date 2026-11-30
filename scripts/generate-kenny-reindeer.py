#!/usr/bin/env python3
"""Native-resolution reindeer artwork from Kenny's original blue animation.
Only skin colors and Christmas accessories change, never the pose or frame grid."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

ROOT=Path("src/assets/kenny/skins")
PORTRAITS=Path("public/kenny/skins")
AVATARS=Path("public/cosmetics/avatars")
# Coordinates in the original 512 x 688 presentation of each sprite cell:
# left antler root, right antler root, snout tip, neck collar endpoints, tail direction.
POSES={
 "idle":[((305,82),(391,96),(480,174),(302,278),(376,301),-1),
         ((276,76),(375,96),(209,162),(300,294),(374,276),1),
         ((325,92),(411,119),(472,250),(300,288),(359,318),-1),
         ((305,82),(391,96),(480,174),(302,278),(376,301),-1)],
 "feed":[((305,82),(391,96),(480,174),(302,278),(376,301),-1),
         ((340,215),(422,246),(488,389),(288,343),(349,393),-1),
         ((333,250),(421,283),(490,414),(271,375),(332,420),-1),
         ((292,82),(384,96),(458,171),(295,270),(370,284),-1)]
}
def recolor(frame):
    rgba=np.array(frame.convert("RGBA"))
    hsv=np.array(frame.convert("RGB").convert("HSV"))
    h,s,v=[hsv[:,:,i] for i in range(3)]
    active=rgba[:,:,3]>10
    body=active&(h>=146)&(h<=181)&(s>=65)&(v>=45)
    belly=active&(h>=118)&(h<146)&(s>=48)&(v>=95)
    # Keep original black outlines, yellow irises, pink mouth, teeth and claws.
    hsv[:,:,0][body]=20
    hsv[:,:,1][body]=np.clip(165+(.18*(s[body].astype(float)-100)),0,255).astype(np.uint8)
    hsv[:,:,2][body]=np.clip(v[body].astype(float)*.91,0,255).astype(np.uint8)
    hsv[:,:,0][belly]=27
    hsv[:,:,1][belly]=67
    hsv[:,:,2][belly]=np.clip(v[belly].astype(float)*1.03,0,255).astype(np.uint8)
    rgb=np.array(Image.fromarray(hsv,"HSV").convert("RGB"))
    rgba[:,:,:3][body|belly]=rgb[body|belly]
    return Image.fromarray(rgba,"RGBA")

def dress(frame, pose):
    left,right,nose,a,b,side=pose
    w,h=frame.size
    S=3
    sx,sy=w*S/512,h*S/688
    back=Image.new("RGBA",(w*S,h*S));front=Image.new("RGBA",back.size)
    db,df=ImageDraw.Draw(back),ImageDraw.Draw(front)
    def xy(p):return (round(p[0]*sx),round(p[1]*sy))
    def smooth(points):
        # Catmull-Rom: smooth antler branches and scarf edges.
        pts=[points[0],*points,points[-1]]
        out=[]
        for i in range(1,len(pts)-2):
            p0,p1,p2,p3=pts[i-1:i+3]
            for k in range(13):
                t=k/12
                out.append(tuple(.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t*t+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t*t*t) for j in (0,1)))
        return out
    def stroke(draw,points,color,width,curve=True):
        pp=[xy(p) for p in (smooth(points) if curve else points)]
        ww=max(1,round(width*sx))
        draw.line(pp,fill=color,width=ww,joint="curve")
        r=ww/2
        for x,y in (pp[0],pp[-1]):draw.ellipse((x-r,y-r,x+r,y+r),fill=color)
    def outline(draw,pts,width,col,edge="#25180f",highlight=None):
        stroke(draw,pts,edge,width+5)
        stroke(draw,pts,col,width)
        if highlight:
            stroke(draw,[(x-1.6,y-1.5) for x,y in pts],highlight,max(2,width*.24))
    # Antlers are drawn behind the original head so roots never obscure eyes.
    for root,sign in ((left,-1),(right,1)):
        x,y=root
        main=[(x,y+12),(x+sign*10,y-13),(x+sign*17,y-38),(x+sign*8,max(9,y-65))]
        twig1=[(x+sign*12,y-19),(x+sign*31,y-27),(x+sign*35,max(13,y-48))]
        twig2=[(x+sign*17,y-38),(x+sign*27,y-49),(x+sign*25,max(10,y-62))]
        for p,width in ((main,10),(twig1,8),(twig2,7)):
            outline(db,p,width,"#b57b45",highlight="#e2aa73")
    # Scarf tail is rendered below the collar; pose-relative, not screen-relative.
    ax,ay=a;bx,by=b
    tx,ty=(ax+9,ay+6) if side<0 else (bx-8,by+6)
    tail=[(tx,ty),(tx+side*15,ty+18),(tx+side*31,ty+35),(tx+side*47,ty+48)]
    outline(df,tail,19,"#bc2438",edge="#29141b")
    for frac in (.46,.73):
        px=tx+side*47*frac;py=ty+48*frac
        stroke(df,[(px-5,py+5),(px+5,py-5)],"#fff1e0",4,False)
    collar=[(ax,ay),((ax+bx)/2,(ay+by)/2+8),(bx,by)]
    outline(df,collar,18,"#cf3044",edge="#29141b",highlight="#ef7180")
    for frac in (.25,.67):
        px=ax+(bx-ax)*frac;py=ay+(by-ay)*frac+6
        stroke(df,[(px-1,py-7),(px+2,py+6)],"#fff1e0",4,False)
    nx,ny=nose
    def ellipse(draw,x,y,rx,ry,col,edge=None,width=1):
        draw.ellipse((*xy((x-rx,y-ry)),*xy((x+rx,y+ry))),fill=col,outline=edge,width=max(1,round(width*sx)))
    ellipse(df,nx,ny,14,12,"#e32c3f","#27141a",3)
    ellipse(df,nx-4,ny-4,4.7,3.3,"#ffb8ae")
    # Composite each overlay at native resolution after antialiasing.
    out=back.resize((w,h),Image.Resampling.LANCZOS)
    out.alpha_composite(frame)
    out.alpha_composite(front.resize((w,h),Image.Resampling.LANCZOS))
    return out

def portrait(frame):
    bbox=frame.getchannel("A").getbbox()
    char=frame.crop(bbox)
    char.thumbnail((496,500),Image.Resampling.LANCZOS)
    out=Image.new("RGBA",(540,540))
    out.alpha_composite(char,((540-char.width)//2,(540-char.height)//2))
    return out

for anim in ("idle","feed"):
    source=Image.open(ROOT/f"kenny-blue-{anim}-strip.png").convert("RGBA")
    assert source.size==(2164,727),source.size
    sheet=Image.new("RGBA",source.size)
    frames=[]
    for i,pose in enumerate(POSES[anim]):
        frame=source.crop((i*541,0,(i+1)*541,727))
        frame=dress(recolor(frame),pose)
        # The original sheet contains faint antialias pixels at the cell edges.
        # Keep a uniform safety margin around the whole cell, with the baseline fixed.
        inset=Image.new("RGBA",(541,727))
        inset.alpha_composite(frame.resize((529,711),Image.Resampling.LANCZOS),(6,12))
        frame=inset
        bbox=frame.getchannel("A").getbbox()
        assert bbox and bbox[0]>0 and bbox[2]<541 and bbox[3]<727,(anim,i,bbox)
        frames.append(frame)
        sheet.alpha_composite(frame,(i*541,0))
    target=ROOT/f"kenny-reindeer-{anim}-strip.png"
    sheet.save(target,optimize=True)
    if anim=="idle":
        portrait(frames[0]).save(PORTRAITS/"kenny-reindeer-portrait.png",optimize=True)
    else:
        portrait(frames[3]).save(AVATARS/"kenny_reindeer_avatar.png",optimize=True)
    print(f"PASS {target}: {sheet.size}, four original poses")
