"""Small plots used on the index. No external dependencies."""
from math import sin, cos, pi, log, asin, acos, tan, atan2
from pathlib import Path

out = Path(__file__).resolve().parents[2] / 'blog' / 'fig'
out.mkdir(exist_ok=True,parents=True)
teal, clay, ink = '#067878', '#ba5426', '#425663'
def svg(n, body):
    (out / f'cover-{n}.svg').write_text(
        '<svg viewBox="0 0 216 160" xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linecap="round" stroke-linejoin="round">\n'
        + body + '\n</svg>\n',encoding='utf-8',newline='\n')
def path(points,stroke,width,more=''):
    pairs=' '.join(f'{x:.2f},{y:.2f}' for x,y in points)
    return f'<path d="M{pairs}" stroke="{stroke}" stroke-width="{width}" {more}/>\n'
def mesh(a,b,n):
    return [a+i*(b-a)/n for i in range(n+1)]

# Mean cost of A and B as a function of p. The vertical line passes through the tie.
pstar=log(2)/log(1.5)
x=lambda p: 22+(p-1)*169
y=lambda c: 132-(c-1.25)*34
a=lambda p: 3**p/2
b=lambda p: 2**p
body=''
for c in (1.5,2,2.5,3,3.5,4,4.5):
    body+=path([(22,y(c)),(193,y(c))],'#d8ddd8',.7)
for p in mesh(1,2,5):
    body+=path([(x(p),y(1.25)),(x(p),y(4.5))],'#d8ddd8',.7)
body+=path([(22,15),(22,132),(199,132)],ink,1.15)
body+=path([(x(pstar),132),(x(pstar),y(b(pstar)))],ink,1,'stroke-dasharray="3 3"')
for fn,color,lo,hi in [(a,teal,1,pstar),(b,clay,pstar,2)]:
    body+=path([(x(p),y(fn(p))) for p in mesh(1,2,42)],color,1.9)
    body+=path([(x(p),y(fn(p))) for p in mesh(lo,hi,32)],color,3.35)
body+=f'<circle cx="{x(pstar):.2f}" cy="{y(b(pstar)):.2f}" r="4.3" stroke="{ink}" stroke-width="1.8" fill="#fcfbf7"/>'
body+=f'<g font-family="Georgia,serif" font-size="16" font-style="italic"><text x="195" y="25" fill="{teal}">A</text><text x="195" y="45" fill="{clay}">B</text><text x="{x(pstar)-6:.2f}" y="149" fill="{ink}">p*</text></g>'
svg(1,body)

# Orthographic projection of the two-source belt at an elevation of 17 degrees.
theta=17*pi/180
def sphere(lon,lat):
    a,b,z=cos(lat)*sin(lon),cos(lat)*cos(lon),sin(lat)
    return 108+64*a,80-64*(z*cos(theta)-b*sin(theta))
def parallel(z):
    lat=asin(z)
    end=acos(-tan(theta)*tan(lat))
    return [sphere(lon,lat) for lon in mesh(-end,end,64)]
bottom,top=parallel(-.2016175755895885),parallel(.7983824244104115)
def rim(z0,z1,side):
    return [(108+side*64*cos(a),80-64*sin(a)) for a in mesh(asin(z0/cos(theta)),asin(z1/cos(theta)),32)]
outline=top+rim(.7983824244104115,-.2016175755895885,1)+bottom[::-1]+rim(-.2016175755895885,.7983824244104115,-1)
body='<g transform="rotate(17 108 80)"><circle cx="108" cy="80" r="64" fill="#ade0d8"/>'
body+=path(outline,'none',0,'fill="#f6b58c"')
body+=f'<g opacity=".35" stroke="{ink}" stroke-width=".65">'
for lat in range(-60,61,15):
    body+=path(parallel(sin(lat*pi/180)),ink,.64)
for k in range(12):
    u=k*pi/12
    # The visible half of each great circle starts at the limb.
    cut=atan2(-cos(u)*cos(theta),sin(theta))
    body+=path([sphere(u,t) for t in mesh(cut,cut+pi,50)],ink,.65)
body+='</g>'
for points in (top,bottom):body+=path(points,clay,1.6)
body+=f'<circle cx="108" cy="80" r="64" stroke="{teal}" stroke-width="1.5"/>'
body+=path([(108,3),(108,80-64*cos(theta))],ink,1.1)
body+=f'<circle cx="108" cy="{80-64*cos(theta):.2f}" r="2.4" fill="{ink}"/></g>'
svg(2,body)

# The exact path in Eq. (17), equal coordinate scales, and the perpendicular in Fig. 6.
def pos(x,y):
    return 43+(x-1)*146,36+(1-y)*146
def trajectory(t):
    return pos(((1-t)**2+4*t*t)**.5,((1-t)**2+.25*t*t)**.5)
purple='#765398'
mid=trajectory(.5)
delta=(3-5**.5)/5
foot=pos(5**.5/2+delta,5**.5/4+2*delta)
body=path([trajectory(t) for t in mesh(0,1,96)],'none',0,'fill="#dfefea"')
body+=path([trajectory(0),trajectory(1)],clay,1.8,'stroke-dasharray="6 5"')
body+=path([mid,foot],purple,1.55,'stroke-dasharray="3 3"')
body+=path([trajectory(t) for t in mesh(0,1,96)],teal,3.2)
for t,r,c in [(0,4.6,teal),(.2,3,'#fcfbf7'),(.8,3,'#fcfbf7'),(1,4.6,'#fcfbf7')]:
    x,y=trajectory(t)
    body+=f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r}" stroke="{teal}" stroke-width="2" fill="{c}"/>'
x,y=mid
body+=path([(x-6,y),(x,y-6),(x+6,y),(x,y+6),(x-6,y)],'#fcfbf7',1.35,f'fill="{purple}"')
body+=f'<g font-family="Georgia,serif" font-size="16" font-style="italic"><text x="26" y="22" fill="{ink}">(1, 1)</text><text x="159" y="136" fill="{ink}">(2, ½)</text><text x="21" y="127" fill="{purple}">t = ½</text></g>'
svg(3,body)
