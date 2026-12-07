import sys,re,html
from html.parser import HTMLParser
class P(HTMLParser):
    def __init__(s): super().__init__(); s.out=[]; s.skip=0
    def handle_starttag(s,t,a):
        if t in('script','style','svg'): s.skip+=1
        if t in('p','h1','h2','h3','h4','li','tr','div','pre','br','table'): s.out.append('\n')
        if t in('h1','h2','h3'): s.out.append('#'*int(t[1])+' ')
    def handle_endtag(s,t):
        if t in('script','style','svg'): s.skip-=1
    def handle_data(s,d):
        if not s.skip: s.out.append(d)
for f in sys.argv[1:]:
    p=P(); p.feed(open(f).read())
    t=re.sub(r'\n\s*\n+','\n\n',''.join(p.out))
    print('=====',f); print(t)
