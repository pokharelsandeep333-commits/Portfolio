import numpy as np
from PIL import Image, ImageFilter
im=Image.open('/tmp/v/hero-portrait.png').convert('RGBA'); a=np.asarray(im).astype(float)/255
r,g,b,al=[a[...,i] for i in range(4)]
I=lambda x:Image.fromarray((np.clip(x,0,1)*255).astype('uint8')); F=lambda x:np.asarray(x).astype(float)/255
bl=lambda x,s:F(I(x).filter(ImageFilter.GaussianBlur(s))); med=lambda x,n:F(I(x).filter(ImageFilter.MedianFilter(n)))
r=med(r,9)*.6+r*.4
t=np.clip(np.maximum(r*1.0+g*.12,g*.86),0,1)**.88
t=bl(t,1.)
t2=np.clip(t+(t-bl(t,9))*1.3+(bl(t,2)-bl(t,50))*.35+.03,0,1)
Image.fromarray(np.stack([(t2*255).astype('uint8'),(al*255).astype('uint8'),np.zeros_like(al).astype('uint8')],-1)).resize((900,1081),3).save('/home/claude/v3/shared/tone.webp',quality=92)
