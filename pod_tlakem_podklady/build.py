# python build.py -> hra.html (dva u jednoho PC, stačí otevřít) a web/ (hra přes internet, nahrává se na mucker.cz)
# Upravovat jen zdroj.html, assets/, data/ a online/.
import re,base64,os,shutil,hashlib
def cti(f): return open(f,encoding='utf-8').read()
def pis(f,s): open(f,'w',encoding='utf-8',newline='\n').write(s)
def jednou(s,a,b):
    assert s.count(a)==1,(s.count(a),a); return s.replace(a,b)
z=cti('zdroj.html'); KONEC='</script></html>'
skripty='</script>\n<script src="data/efekty.js"></script>\n<script src="data/balicek_data.js"></script>\n<script src="data/balicek.js"></script>\n<script src="data/profil.js"></script>\n<script src="data/bot.js"></script>\n'

# hra.html: obrázky, videa a zvuky uvnitř, data/ se načítá za běhu
s=re.sub(r'@@([\w.-]+)@@',lambda m:base64.b64encode(open('assets/'+m[1],'rb').read()).decode(),z)
pis('hra.html',jednou(s,KONEC,skripty+'<script>hraje=()=>true;Bot.vyber();Profil.tlacitko();Bot.pokracuj()||render()</script></html>'))

# web/: všechno jsou samostatné soubory s ?v= podle obsahu, protože CDN drží soubory 30 dní
shutil.rmtree('web',ignore_errors=True); os.makedirs('web/assets'); os.makedirs('web/data')
def soubor(f):
    shutil.copyfile(f,'web/'+f); return f+'?v='+hashlib.md5(open(f,'rb').read()).hexdigest()[:8]
w=re.sub(r'data:[\w/+-]+;base64,@@([\w.-]+)@@',lambda m:soubor('assets/'+m[1]),z)
assert '@@' not in w
holo=re.search(r'const HOLO=\[(.*?)\]',cti('data/booster.js'))[1].replace("'",'').split(',')
w=jednou(w,'`data/holo_${k}.js`','({'+','.join(f"{k}:'{soubor(f'data/holo_{k}.js')}'" for k in holo)+'})[k]')
i=w.index('<title>');j=w.index('<link href="https://fonts')
w=w[:i]+'''<title>Pod tlakem (testovací verze)</title>
<meta name="description" content="Karetní souboj parních mechů pro dva hráče přes internet. Stačí poslat odkaz.">
<meta name="robots" content="noindex">
<meta property="og:title" content="Pod tlakem: souboj parních mechů"><meta property="og:description" content="Přijmi výzvu. Hraje se v prohlížeči na počítači.">
<meta property="og:image" content="https://mucker.cz/games/pod-tlakem/og.jpg"><meta property="og:type" content="website">
<script src="/consent.js?v=20261211"></script>
'''+w[j:]
# Efekty se stáhnou dopředu a po jednom, aby první výstřel nečekal na video.
w=jednou(w,KONEC,skripty+cti('online/lobby.html').replace('__M1__',re.search(r'"M1": "(assets/[^"]+)"',w)[1])+'<script>\n'+cti('online/online.js')
 +"(async()=>{for(const k in FX)try{FX[k]=URL.createObjectURL(await(await fetch(FX[k])).blob())}catch(e){}})();\n"+KONEC)
w=re.sub(r'src="(data/\w+\.js)"',lambda m:f'src="{soubor(m[1])}"',w)
pis('web/index.html',w)
# Seznam všech karet z týchž dat, ať sedí s hrou. Nové karty jsou jen očíslované.
radek=lambda n: re.search(rf'^const {n}=\{{.*?\}};$',w,re.M|re.S)[0]
pis('web/karty.html',cti('online/karty.html').replace('/*DATA*/','\n'.join(radek(n) for n in 'AME')))
os.makedirs('web/zaznamy'); os.makedirs('web/profily')
for f in ('api.php','hry.php','.htaccess','og.jpg','zaznamy/.htaccess','profil.php','profily/.htaccess'): shutil.copyfile('online/'+f,'web/'+f)
pis('web/hry.php',jednou(cti('web/hry.php'),"'__JMENA__' => ''",', '.join(f"'{k}' => '{n}'" for k,n in re.findall(r"\b([MHZU]\d+):\['([^']+)'",z))))
print('web/',sum(len(f) for _,_,f in os.walk('web')),'souborů')
