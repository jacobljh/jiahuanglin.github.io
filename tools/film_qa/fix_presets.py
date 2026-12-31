"""Make the highlighted preset button follow the state: click -> that button; drag any slider -> none. usage: fix_presets.py NN START_ID [slider=button ...]"""
import re,sys,glob
nn,start=sys.argv[1],sys.argv[2]; special=dict(a.split('=') for a in sys.argv[3:] if '=' in a); skip=[a[1:] for a in sys.argv[3:] if a[0]=='-']
f=glob.glob(f'all_lessons/film/lessons/{nn}_*.html')[0]; t=open(f).read()
assert 'function markPreset' not in t, 'already done'
btn=[b for b in re.findall(r'<button id="([^"]+)"',t) if b not in skip]; sl=re.findall(r'<input[^>]*?id="([^"]+)"[^>]*type="range"|<input[^>]*type="range"[^>]*?id="([^"]+)"',t); sl=[a or b for a,b in sl]
assert start in btn and sl
def b(m):
    s=m.group(0); s=s.replace(' class="primary"','')
    return s.replace(f'id="{start}"',f'id="{start}" class="primary"')
t=re.sub(r'<button id="[^"]+"[^>]*>',b,t)
js=f'''
  /* 高亮跟着状态走：点哪个预设就亮哪个，手动拖滑块则全部熄灭。 */
  var PRESET = {btn!r}, SLIDER = {sl!r}, OWNER = {special!r};
  function markPreset(id){{ PRESET.forEach(function(k){{ document.getElementById(k).classList.toggle('primary', k === id); }}); }}
  PRESET.forEach(function(k){{ document.getElementById(k).addEventListener('click', function(){{ markPreset(k); }}); }});
  SLIDER.forEach(function(k){{ document.getElementById(k).addEventListener('input', function(){{ markPreset(OWNER[k] || null); }}); }});
'''
i=t.rindex('})();'); t=t[:i].rstrip('\n')+js+t[i:]; open(f,'w').write(t); print(f,btn,sl)
