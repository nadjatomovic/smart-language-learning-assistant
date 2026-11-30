import net from 'node:net';
import {PIPE} from '../shared/pipe.js';
import {analyze} from '../shared/analytics.js';
const server=net.createServer(socket=>{
  let buffer=''; let handled=false;
  socket.setEncoding('utf8'); socket.setTimeout(5000,()=>socket.destroy());
  socket.on('error',()=>{});
  socket.on('data',chunk=>{if(handled)return;buffer+=chunk;if(buffer.length>2_000_000){socket.destroy();return;}const end=buffer.indexOf('\n');if(end<0)return;handled=true;try{const request=JSON.parse(buffer.slice(0,end));const result=analyze(request);socket.end(JSON.stringify({ok:true,result})+'\n');console.log(`Analyzed ${request.language}, ${request.days} days: ${result.totalAttempts} attempts`);}catch(e){socket.end(JSON.stringify({ok:false,error:e.message})+'\n');}});
});
server.on('error',e=>{console.error(e.message);process.exitCode=1;});
server.listen(PIPE,()=>console.log('Analytics server listening on '+PIPE));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>process.exit(0)));
