import numpy as np
from PIL import Image
for m,n in((0,'things-n'),(1,'things-d')):
  A=Image.new('RGB',(2048,1024))
  for i in range(8): A.paste(Image.open(f'/tmp/v/t{m}{i}.png').convert('RGB'),((i%4)*512,(i//4)*512))
  A.save(f'/home/claude/v3/shared/{n}.webp',lossless=(m==0),quality=92)
# depth is blurred before it bends the lines, so they never fold over themselves; the sharp copy stays in blue
A=np.asarray(Image.open('/home/claude/v3/shared/things-d.webp').convert('RGB')); out=Image.new('RGB',(2048,1024))
for i in range(8):
  x,y=(i%4)*512,(i//4)*512; r,g,_=Image.fromarray(A[y:y+512,x:x+512]).split()
  d=Image.fromarray((np.asarray(r).astype(float)*np.asarray(g)/255).astype('uint8')).filter(ImageFilter.GaussianBlur(16))
  out.paste(Image.merge('RGB',(d,g,r)),(x,y))
out.save('/home/claude/v3/shared/things-d.webp',quality=92)
