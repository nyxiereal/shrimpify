from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np
font=ImageFont.truetype('/usr/share/fonts/TTF/AriBlk.TTF',255)
lettering=Image.new('L',(1700,360))
d=ImageDraw.Draw(lettering)
x=50
for c in 'Shrimpify!':
 d.text((x,8),c,font=font,fill=255)
 x+=font.getlength(c)-16
lettering=lettering.crop(lettering.getbbox()).resize((1220,278))
Y,X=np.indices((450,1500))
u=X-110+(Y-180)*.29
v=Y-46-69*((u-610)/610)**2
mask=Image.fromarray(np.array(lettering)[v.astype(int).clip(0,277),u.astype(int).clip(0,1219)]*((u>=0)&(u<1220)&(v>=0)&(v<278)))
thick=mask.filter(ImageFilter.MaxFilter(13))
out=Image.new('RGBA',mask.size)
def put(c,m,x=0,y=0):
 out.paste(c,(x,y,x+1500,y+450),m)
for r,c in [(27,'#09154a'),(17,'#ffffef'),(7,'#521012')]:
 stroke=thick.filter(ImageFilter.MaxFilter(r))
 for i in range(32,-1,-3):put(c,stroke,-i//3,i)
for i in range(31,0,-1):
 put('#781313',thick,-i//3,i)
 put('#ae2010',mask,-i//3,i)
put('#842012',thick)
put('#ff7b00',mask,0,4)
put('#fffddd',mask,0,-3)
h=[0,12,70,113,160,204,238,270]
colors=np.array([[255,255,222],[255,255,130],[255,245,0],[255,208,0],[255,128,0],[255,66,2],[255,105,6],[255,191,0]])
rgb=np.stack([np.interp(v,h,k) for k in colors.T],axis=2)
a=np.array(mask.filter(ImageFilter.GaussianBlur(5)),float)
gy,gx=np.gradient(a)
lit=(gy+gx*.45)
rgb+=np.clip(lit[:,:,None]*8,-83,200)
put(Image.fromarray(np.uint8(rgb.clip(0,255))),mask)
out.crop(out.getbbox()).save('public/logo.png')
