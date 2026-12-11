"""Run from repo root with the site served by python -m http.server 8117 on loopback. Requires Playwright and Chromium."""
import sys,json,time,hashlib,hmac,sqlite3,secrets
sys.path.insert(0,'payments')
from test_checkout import TARIFFS
from orders import Orders,millis
from service import dispatch
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlparse
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for provider in ['click','payme']:
  db=sqlite3.connect(':memory:')
  grants={}
  o=Orders(db,lambda key,user,days:grants.setdefault(key,(user,days)),lambda *a:True)
  cfg=dict(bot='turbotest_uz_bot',bot_token=secrets.token_hex(),click_secret=secrets.token_hex(),click_service='1',click_merchant='2',payme_checkout='https://test.paycom.uz',payme_merchant='fixture',payme_account_field='order_id',payme_key=secrets.token_hex())
  identity=dict(id=123,first_name='Demo',auth_date=int(time.time()))
  identity['hash']=hmac.digest(hashlib.sha256(cfg['bot_token'].encode()).digest(),'\n'.join(f'{k}={v}' for k,v in sorted(identity.items())).encode(),'sha256').hex()
  p=b.new_page(viewport={'width':390,'height':844},is_mobile=True)
  def api(r):
   path=urlparse(r.request.url).path
   if path=='/access':
    active=any(user=='123' for user,days in grants.values())
    r.fulfill(json={'active':active,'until':'2099-01-01T00:00:00Z' if active else None})
   else:
    status,body=dispatch(o,cfg,TARIFFS,r.request.method,path,r.request.post_data_json)
    r.fulfill(status=status,json=body)
  p.route('**/*.workers.dev/**',api)
  p.route('https://telegram.org/js/telegram-widget.js*',lambda r:r.fulfill(body='onTurboTestLogin('+json.dumps(identity)+')'))
  p.route('https://telegram.org/js/telegram-web-app.js',lambda r:r.fulfill(body="window.Telegram={WebApp:{initData:'fixture',initDataUnsafe:{user:{id:123}}}}"))
  for host in ['test.paycom.uz','my.click.uz']:
   p.route('https://'+host+'/**',lambda r:r.fulfill(body='sandbox',content_type='text/html'))
  p.goto('http://127.0.0.1:8117/pro/')
  p.locator('input[value="'+provider+'"]').check()
  p.locator('#order button').click()
  p.wait_for_url(lambda url: urlparse(url).hostname in ('my.click.uz','test.paycom.uz'))
  row=db.execute('select * from orders').fetchone()
  assert row and not grants
  p.goto('http://127.0.0.1:8117/')
  p.locator('#heroStart').click();expect(p.locator('#subscriptionModal')).to_be_visible()
  if provider=='click':
   data=dict(click_trans_id='9',service_id='1',merchant_trans_id=row['id'],amount='10000',action='0',sign_time='2026-12-11 10:00:00',error='0')
   def click():
    data['sign_string']=hashlib.md5(('91'+cfg['click_secret']+row['id']+data.get('merchant_prepare_id','')+'10000'+data['action']+data['sign_time']).encode()).hexdigest()
    status,result=dispatch(o,cfg,TARIFFS,'POST','/callbacks/click',data)
    assert result['error']==0
    return result
   data.update(action='1',merchant_prepare_id=str(click()['merchant_prepare_id']))
   click();click()
  else:
   import base64
   params=dict(id=secrets.token_hex(12),account={'order_id':row['id']},amount=1000000,time=millis())
   for method in ['CreateTransaction','PerformTransaction','PerformTransaction']:
    status,result=dispatch(o,cfg,TARIFFS,'POST','/callbacks/payme',dict(id=1,method=method,params=params),'Basic '+base64.b64encode(('Paycom:'+cfg['payme_key']).encode()).decode())
    assert 'result' in result
  p.reload();p.locator('#heroStart').click();expect(p.locator('#timerBox')).to_be_visible()
  assert list(grants.values())==[('123',7)]
  print(provider,'website -> order -> provider confirmations -> Mini App reload passed')
  p.close()
