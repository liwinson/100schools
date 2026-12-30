"""Join and leave silently. Never print or transmit public message bodies. Requires websockets 16."""
from websockets.sync.client import connect
import time,json
host='dream.hundredschools.org'
def guest():
 return connect('wss://'+host+'/chat-api/campus',origin='https://'+host,subprotocols=['dream.guest.v1'],open_timeout=30,close_timeout=4,compression=None)
def event(s,k,who=None):
 begin=time.time()
 while time.time()<begin+20:
  data=s.recv(timeout=20)
  if not isinstance(data,str):continue
  m=json.loads(data)
  if m['kind']==k and (who==None or m.get('id')==who or m.get('person',{}).get('id')==who):return m
 raise RuntimeError('missing '+k)
with guest() as a:
 first=event(a,'welcome')['self']['id']
 with guest() as b:
  welcome=event(b,'welcome')
  second=welcome['self']['id']
  assert first!=second and any(g['id']==first for g in welcome['visitors'])
  event(a,'arrival',second)
 event(a,'leave',second)
print('PASS two silent guests, distinct identities, arrival and departure only')
