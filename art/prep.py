# 把課程素材裁成簡報用圖；姓名裁掉、看得清楚的臉模糊
import sys,glob
from PIL import Image,ImageFilter,ImageDraw,ImageOps
S,O=sys.argv[1:3]
N=lambda n:Image.open(glob.glob(f'{S}/notion/{n}_*')[0]).convert('RGB')
def crop(i,b):w,h=i.size;return i.crop((int(b[0]*w),int(b[1]*h),int(b[2]*w),int(b[3]*h)))
def blur(i,boxes):
    w,h=i.size
    for x0,y0,x1,y1 in boxes:
        b=(int(x0*w),int(y0*h),int(x1*w),int(y1*h));p=i.crop(b);r=max(6,(b[2]-b[0])//5)
        m=Image.new('L',p.size,0);ImageDraw.Draw(m).ellipse((0,0,*p.size),fill=255)
        i.paste(p.filter(ImageFilter.GaussianBlur(r)),b,m.filter(ImageFilter.GaussianBlur(3)))
    return i
def save(i,n,mx=1600):i.thumbnail((mx,mx));i.save(f'{O}/{n}.jpg',quality=86,optimize=True)
X=lambda n:Image.open(f'{S}/hi/x_{n:03d}.jpg')
P=lambda n:Image.open(f'{S}/hi/canva2/{n:04d}.jpg').convert('RGB')
save(crop(N('027'),(0,.165,1,.97)),'need')
for k,(n,t) in enumerate((('068',.42),('069',.435),('070',.415)),1):save(crop(N(n),(0,t,1,.965)),f'draw{k}')
save(crop(P(34),(414/960,100/540,686/960,506/540)),'make1')
save(crop(P(35),(18/960,122/540,478/960,506/540)),'make2')
save(crop(P(35),(565/960,102/540,921/960,526/540)),'make3')
save(X(53),'show')
save(crop(Image.open(f'{S}/hi/canva/0042.jpg').convert('RGB'),(220/960,46/540,930/960,444/540)),'mold')
save(crop(X(32),(.03,.3,.86,1)),'wsq')
save(crop(N('058'),(0,.1,.6,1)),'wire')
save(blur(X(24),[(.03,.53,.075,.6),(.255,.52,.3,.58)]),'gym')
save(blur(X(76),[(.07,.6,.18,.86),(.75,.42,.87,.78)]),'ai_trash')
save(blur(X(81),[(.62,.6,.68,.68),(.7,.38,.75,.46)]),'ai_gym')
save(blur(crop(X(87),(.1,0,.96,.84)),[(.405,.44,.46,.52),(.70,.36,.745,.43)]),'ai_pose')
save(blur(crop(X(91),(.22,.28,.87,.99)),[(.35,.68,.46,.86),(0,.35,.07,.7)]),'ai_game')
