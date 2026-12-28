"""Local Safari smoke test. Do not enable remote automation or attach to an existing session."""
import base64
import json
import pathlib
import socket
import subprocess
import tempfile
import time
import urllib.error
import urllib.request

root = pathlib.Path(__file__).resolve().parents[2]
out = pathlib.Path(tempfile.mkdtemp(dir=root.parent/'evidence', prefix='safari-field-'))
print(out, flush=True)
with socket.socket() as sock:
    sock.bind(('127.0.0.1', 0))
    host = 'http://127.0.0.1:' + str(sock.getsockname()[1])
client = urllib.request.build_opener(urllib.request.ProxyHandler({}))
report = {'engine': subprocess.check_output(['/usr/bin/safaridriver', '--version'], text=True).strip(), 'checks': []}
def remote(method, endpoint, data=None):
    request = urllib.request.Request(host+endpoint, data=None if data is None else json.dumps(data).encode(),
        headers={'Content-Type': 'application/json'}, method=method)
    try:
        with client.open(request, timeout=15) as resp:
            return json.loads(resp.read())['value']
    except urllib.error.HTTPError as err:
        detail = json.loads(err.read())['value']
        raise RuntimeError(detail.get('message',detail.get('error','unknown'))) from None

sid = None
def command(method, tail, data=None):
    return remote(method, '/session/'+sid+tail, data)
def js(source):
    return command('POST', '/execute/sync', {'script':source,'args':[]})
def see(selector):
    for _ in range(60):
        if js('return !!document.querySelector('+json.dumps(selector)+')'):
            report['checks'].append(selector)
            return
        time.sleep(.1)
    raise RuntimeError('missing '+selector)
def click(selector):
    key = command('POST','/element',{'using':'css selector','value':selector})
    command('POST','/element/'+key['element-6066-11e4-a52e-4f735466cecf']+'/click',{})
def shot(name):
    assert command('GET','/url').startswith(origin)
    (out/(name+'.png')).write_bytes(base64.b64decode(command('GET','/screenshot')))

# Both processes belong to this test and bind to private loopback ports.
driver = subprocess.Popen(['/usr/bin/safaridriver','-p',host.split(':')[-1]],stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
site = None
try:
    for _ in range(50):
        if driver.poll() is not None:
            raise RuntimeError(driver.stdout.read(600).decode(errors='replace'))
        try:
            available = remote('GET','/status')
            if not available.get('ready',True):
                raise RuntimeError('No isolated Safari session is available.')
            break
        except urllib.error.URLError:
            time.sleep(.1)
    session=remote('POST','/session',{'capabilities':{'alwaysMatch':{'browserName':'safari'}}})
    sid=session['sessionId']
    report['version']=session['capabilities']['browserVersion']
    site=subprocess.Popen(['node','-e',"require('./qa/preview-site.js')().then(s=>console.log(s.url))"],
                          cwd=root,stdout=subprocess.PIPE,text=True)
    origin=site.stdout.readline().strip()
    assert origin.startswith('http://127.0.0.1:')
    command('POST','/url',{'url':origin+'learn.html#map'})
    see('a.world[href="#subject/biology"]')
    assert js("return document.querySelectorAll('a.world').length")==15
    assert js("return localStorage.getItem('mira-fields-v1')===null")
    click('a[href="#field"]')
    see('[data-study=M19]')
    assert js("return document.querySelectorAll('[data-study]').length")==21
    click('[data-study=M19]')
    see('.fl-next')
    click('.fl-next')
    assert js("return document.querySelector('.fl-controls input').value")==str(4)
    see('.fl-light')
    shot('cutaway')
    click('input[name=idea][value="2"]')
    click('input[name=reason][value="1"]')
    click('[data-form=predict] button.primary')
    see('[data-act=pin]')
    for _ in range(4):
        click('[data-step=time][data-inc="1"]')
    click('[data-act=pin]')
    see('.fl-pin')
    assert js("return document.querySelector('.fl-left').innerText.includes('4 mg/L')")
    saved=js("return localStorage.getItem('mira-fields-v1')")
    assert saved
    command('POST','/refresh',{})
    see('.fl-pin')
    assert js("return localStorage.getItem('mira-fields-v1')")==saved
    shot('pinned')
    report['pass']=True
except Exception as err:
    report['pass']=False
    report['error']=str(err)[:420]
finally:
    if sid:
        try:
            command('DELETE','')
        except Exception:
            report['close']='Could not close dedicated session'
    for proc in (site,driver):
        if proc and proc.poll() is None:
            proc.terminate()
            proc.wait(timeout=8)
    print(json.dumps(report, ensure_ascii=False))
    (out/'report.json').write_text(json.dumps(report,indent=2))
if not report['pass']:
    raise SystemExit(1)
