import http from 'node:http';
import net from 'node:net';
import {PIPE} from '../shared/pipe.js';
import {demoData} from '../shared/demo.js';
import {languages} from '../shared/analytics.js';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function requestPipe(payload,notify){return new Promise((resolve,reject)=>{
 const socket=net.createConnection(PIPE);let buffer='',done=false;
 const finish=(err,result)=>{if(done)return;done=true;socket.destroy();err?reject(err):resolve(result);};
 socket.setEncoding('utf8');socket.setTimeout(1800,()=>finish(new Error('Pipe timeout')));
 socket.on('connect',()=>{notify('connected','Connected to named pipe');socket.write(JSON.stringify(payload)+'\n');notify('sent','Quiz records sent to analytics process');});
 socket.on('data',chunk=>{buffer+=chunk;if(buffer.length>2_000_000)return finish(new Error('Response too large'));const end=buffer.indexOf('\n');if(end<0)return;try{const message=JSON.parse(buffer.slice(0,end));if(!message.ok)return finish(new Error(message.error));finish(null,message.result);}catch(e){finish(e);}});
 socket.on('error',e=>finish(e));socket.on('end',()=>finish(new Error('Pipe closed before response')));
});}
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(req.method!=='GET'||url.pathname!=='/api/analyze'){res.writeHead(404);res.end();return;}
 const language=url.searchParams.get('language'),days=Number(url.searchParams.get('days'));
 if(!languages.includes(language)||![7,30].includes(days)){res.writeHead(400);res.end('Invalid filters');return;}
 res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache','Connection':'keep-alive'});res.flushHeaders();
 let closed=false;res.on('close',()=>{closed=true;});
 const send=(stage,message,result)=>{if(!closed)res.write(`data: ${JSON.stringify({stage,message,result})}\n\n`);};
 const payload={language,days,...demoData()};
 for(let attempt=1;attempt<=5&&!closed;attempt++){
  send('connecting',`Connecting to named pipe (${attempt}/5)`);
  try{const result=await requestPipe(payload,send);send('received','Analysis received from named pipe');send('done','Dashboard updated',result);res.end();return;}
  catch(e){if(attempt<5){send('retry',`Server not ready (${e.code||e.message}). Retrying in 1 second…`);await sleep(1000);}else{send('failed','Analytics server unavailable. Start it and try again.');res.end();}}
 }
});
server.listen(3007,'127.0.0.1',()=>console.log('Web backend: http://127.0.0.1:3007'));
