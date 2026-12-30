import { DurableObject } from 'cloudflare:workers';
import { GuestRoom, CHANNEL } from './guest-room.mjs';
// Private binding only. No routes or workers.dev subdomain on this Worker.
export default {fetch(){return new Response('Open Dream.',{status:404,headers:{'Cache-Control':'no-store'}})}};
export class FireflyGarden extends DurableObject {
 constructor(ctx,env){super(ctx,env);this.room=new GuestRoom(ctx);}
 async fetch(request){
    if(request.headers.get('Upgrade')?.toLowerCase()!=='websocket'||request.method!=='GET'||
        request.headers.get('Sec-WebSocket-Protocol')!==CHANNEL||new URL(request.url).pathname!=='/together')return new Response(null,{status:400});
    const [client,socket]=Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(socket);
    this.room.join(socket);
    return new Response(null,{status:101,webSocket:client,headers:{'Sec-WebSocket-Protocol':CHANNEL}});
 }
 webSocketMessage(ws,raw){this.room.receive(ws,raw)}
 webSocketClose(ws,code){this.room.leave(ws);try{ws.close(code===1000?1000:1001,'Goodbye')}catch{}}
 webSocketError(ws){this.room.leave(ws);try{ws.close(1011,'Disconnected')}catch{}}
}
