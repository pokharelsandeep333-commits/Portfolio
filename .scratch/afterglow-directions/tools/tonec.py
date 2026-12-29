import numpy as np
from PIL import Image, ImageFilter
im=Image.open('/tmp/v/hero-portrait.png').convert('RGBA'); a=np.asarray(im).astype(float)/255
r,g,b,al=[a[...,i] for i in range(4)]
I=lambda x:Image.fromarray((np.clip(x,0,1)*255).astype('uint8')); F=lambda x:np.asarray(x).astype(float)/255
rm=F(I(r).filter(ImageFilter.MedianFilter(5)))
t=np.clip(rm*.72+g*.30,0,1)
Image.fromarray(np.stack([(t*al*255).astype('uint8'),(al*255).astype('uint8'),np.zeros_like(al).astype('uint8')],-1)).resize((1000,1201),3).save('/home/claude/v3/shared/soft.webp',quality=90)
