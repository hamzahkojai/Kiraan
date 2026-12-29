import subprocess,time,json,re,urllib.request,websocket,os,traceback
os.makedirs('hasil',exist_ok=True); L=open('hasil/log.txt','w'); PK='app.kiraangold.android'
def log(*a): s=' '.join(str(x) for x in a); print(s,flush=True); L.write(s+'\n'); L.flush()
def sh(c,t=60): 
    try: return subprocess.run('adb shell '+json.dumps(c) if not c.startswith('!') else c[1:],shell=True,capture_output=True,text=True,timeout=t).stdout.strip()
    except subprocess.TimeoutExpired: return 'TIMEOUT'
def shot(n): sh(f'!adb exec-out screencap -p > /tmp/{n}.png && python3 -c "import PIL" 2>/dev/null || pip install -q pillow; python3 -c "from PIL import Image;i=Image.open(\'/tmp/{n}.png\').convert(\'RGB\');i.thumbnail((540,1200));i.save(\'hasil/{n}.jpg\',quality=70)"')
class W:
    def __init__(s):
        for _ in range(40):
            p=sh(f'pidof {PK}')
            if p and str(p) in sh('cat /proc/net/unix | grep webview_devtools'):
                sh(f'!adb forward tcp:9333 localabstract:webview_devtools_remote_{p}')
                try:
                    j=[x for x in json.load(urllib.request.urlopen('http://localhost:9333/json',timeout=5)) if x['type']=='page' and 'localhost' in x['url']]
                    if j: s.w=websocket.create_connection(j[0]['webSocketDebuggerUrl'],suppress_origin=True,timeout=90); s.n=0; s.pid=p; return
                except Exception as e: pass
            time.sleep(1)
        raise Exception('webview tak jumpa')
    def e(s,x):
        s.n+=1; s.w.send(json.dumps({'id':s.n,'method':'Runtime.evaluate','params':{'expression':x,'awaitPromise':True,'returnByValue':True,'userGesture':True}}))
        while 1:
            r=json.loads(s.w.recv())
            if r.get('id')==s.n: return r['result'].get('result',{}).get('value',r['result'].get('exceptionDetails',{}).get('exception',{}).get('description'))
PO="(()=>{const p=document.getElementById('kgPop');return p&&p.classList.contains('on')?p.querySelector('.kt').innerText.replace(/\\n+/g,' / '):null})()"
def top(): return re.sub(r'.*?u0 (\S+).*',r'\1',(sh('dumpsys activity activities | grep -m1 topResumedActivity')))
def ui(): sh('uiautomator dump /sdcard/u.xml'); return sh('cat /sdcard/u.xml')
def tekan(rx,n=15):
    for _ in range(n):
        x=ui(); m=re.search(r'<node[^>]*(?:text|content-desc)="(?:'+rx+r')"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',x)
        if m: a=list(map(int,m.groups())); sh(f'input tap {(a[0]+a[2])//2} {(a[1]+a[3])//2}'); return True
        time.sleep(1)
    log('  tak jumpa',rx,re.findall(r'text="([^"]+)"',x)[:14]); return False
def tunggu(f,n=60):
    for _ in range(n):
        v=f()
        if v: return v
        time.sleep(1)
    return None
def ver(): return sh(f'dumpsys package {PK} | grep versionName')
def main():
    log(sh('!adb install -r lama.apk')[-60:]); log('pasang',ver()); sh(f'am start -n {PK}/.MainActivity'); time.sleep(8); w=W()
    log('webview',w.e("navigator.userAgent.match(/Chrome.[0-9]+/)[0]"),'splash',w.e("!!document.getElementById('kgSplash')")); shot('0_mula'); w.e("document.getElementById('kgSplash')&&document.getElementById('kgSplash').click()")
    log('auto popup:',tunggu(lambda:w.e(PO),45)); shot('1_popup')
    K="Capacitor.registerPlugin('Kemas')"; J=lambda x:w.e("(async()=>{try{return JSON.stringify(await "+x+")}catch(e){return 'TOLAK: '+(e.message||e)}})()")
    log('info',J(K+'.info()'),'izin',J(K+'.izin()')); log('feed',J("("+K+".teks({url:'https://github.com/hamzahkojai/Kiraan/releases.atom'})).then(r=>[r.teks.length,(r.teks.match(/tag\\/app-v[\\d.]+/)||[])[0]])"))
    U='https://github.com/hamzahkojai/Kiraan/releases/download/app-v1.0.15/KIRAAN-GOLD.apk'
    log('alamat lain',J(K+".muat({url:'https://example.com/a.apk',versi:'9',sha:''})")); log('cap jari salah',J(K+".muat({url:'"+U+"',versi:'1.0.15',sha:'00ff'})")); log('fail tiada',J(K+".muat({url:'https://github.com/hamzahkojai/Kiraan/releases/download/app-v9.9.9/KIRAAN-GOLD.apk',versi:'9.9.9',sha:''})")); log('pasang tanpa fail',J(K+'.pasang()'))
    log('tangkap skrin',J("Capacitor.registerPlugin('Skrin').tangkap({x:20,y:200,w:300,h:200,vw:innerWidth}).then(r=>[r.w,r.h,r.data.length])"))
    log('chart live',J("KGC.muat().then(()=>{const c=KGC.foto(760,428);return c?[c.width,c.height]:null})"))
    w.e("document.querySelector('#kgPop .ya').click()"); time.sleep(2); log('lepas Update:',w.e(PO)); shot('2_izin')
    w.e("document.querySelector('#kgPop .ya').click()"); time.sleep(3); log('skrin:',top()); shot('3_tetapan'); p0=sh(f'pidof {PK}')
    log('suis',tekan('Allow from this source')); time.sleep(2); log('izin',sh(f'appops get {PK} REQUEST_INSTALL_PACKAGES'),'pid',p0,sh(f'pidof {PK}')); sh('input keyevent 4'); time.sleep(3)
    if sh(f'pidof {PK}')!=p0: log('app ditutup oleh Android; dibuka semula'); 
    if PK not in top() and 'nstall' not in top(): sh(f'am start -n {PK}/.MainActivity')
    log('pemasang:',tunggu(lambda:(lambda t:t if 'nstall' in t else None)(top()),70),'|',top()); time.sleep(2); shot('4_pemasang')
    log('tekan Update',tekan('Update|UPDATE|Install')); log('versi:',tunggu(lambda:(lambda v:v if '1.0.15' in v else None)(ver()),60),'|',ver()); time.sleep(2); shot('5_siap')
    log('tekan Open',tekan('Open|OPEN',8)); time.sleep(9); log('akhir:',top(),ver()); shot('6_buka')
try: main()
except Exception: log(traceback.format_exc()); shot('ralat'); log(top())
log(sh('logcat -d -s AndroidRuntime:E Capacitor:E Capacitor/Kemas:* | tail -30'))
