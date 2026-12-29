import numpy as np
from PIL import Image, ImageFilter
from numpy import clip
im=Image.open('/tmp/v/hero-portrait.png').convert('RGBA'); a=np.asarray(im).astype(float)/255
r,g,b,al=[a[...,i] for i in range(4)]
H,W=al.shape
left=clip((np.minimum(g,b)-r),0,1)*g
right=clip(np.minimum(r,g*1.25)-b*.55,0,1)
face=clip(r-right*.55,0,1)
def up(x): return x
pack=np.stack([face*al,left*al,right*al],-1)
Image.fromarray((clip(pack,0,1)*255).astype('uint8')).resize((1000,1201),3).save('shared/lights.webp',quality=88)
# depth, smoothed at 16 bit so normals do not band
d=np.asarray(Image.open('/tmp/v/relief.png').convert('RGB')).astype('float32')[...,0]/255
f=Image.fromarray(d,mode='F').filter(ImageFilter.GaussianBlur(3)) if False else None
def blur(x,s):
  n=int(s*3); k=np.exp(-np.arange(-n,n+1)**2/(2*s*s)); k/=k.sum()
  p=np.pad(x,((n,n),(n,n)),'edge')
  p=np.apply_along_axis(lambda v:np.convolve(v,k,'valid'),0,p); return np.apply_along_axis(lambda v:np.convolve(v,k,'valid'),1,p)
ds=blur(d,2.2)
gy,gx=np.gradient(ds); s=26
n=np.stack([-gx*s,gy*s,np.ones_like(ds)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
ais=np.asarray(Image.fromarray((al*255).astype('uint8')).resize((466,560),3)).astype(float)/255
form=np.stack([n[...,0]*.5+.5,n[...,1]*.5+.5,ds],-1)
Image.fromarray((clip(form,0,1)*255).astype('uint8')).save('shared/form.webp',lossless=True)
Image.fromarray((al*255).astype('uint8')).resize((1000,1201),3).save('shared/alpha.webp',quality=90)
# luminance for the engraving: evenly lit, eyes and brows kept
