import express from 'express';
import {createServer} from 'node:http';
import {randomUUID} from 'node:crypto';
import {Server} from 'socket.io';
import {connect,publish,EXCHANGE,RESULT_QUEUE,roles} from '../shared/broker.js';
import {grade,publicQuestions} from '../shared/quiz.js';
const app=express(); app.use(express.json({limit:'16kb'}));
const http=createServer(app);const io=new Server(http);
const {connection,channel}=await connect();
let ready=true;connection.on('close',()=>{ready=false;io.emit('broker',{ready:false});});channel.on('close',()=>{ready=false;io.emit('broker',{ready:false});});
const runs=new Map();
io.on('connection',socket=>{
 socket.emit('broker',{ready});
 socket.on('watch',id=>{if(typeof id==='string'&&runs.has(id)){socket.join(id);socket.emit('snapshot',runs.get(id));}});
});
await channel.consume(RESULT_QUEUE,msg=>{
 if(!msg)return;
 try{const event=JSON.parse(msg.content.toString());const run=runs.get(event.quizId);
 if(run&&roles.includes(event.role)&&!run.results[event.role]){run.results[event.role]=event;io.to(event.quizId).emit('processed',event);}
 channel.ack(msg);
 }catch(e){console.error(e.message);channel.nack(msg,false,false);}
});
app.get('/api/questions',(_req,res)=>res.json(publicQuestions));
app.post('/api/quiz',async(req,res)=>{
 if(!ready)return res.status(503).json({error:'RabbitMQ unavailable. Restart the backend after RabbitMQ starts.'});
 let result;try{result=grade(req.body.answers);}catch(e){return res.status(400).json({error:e.message});}
 const quizId=randomUUID();const event={eventId:randomUUID(),eventType:'quiz.completed',quizId,userId:'demo-user',language:'English',level:'B1',completedAt:new Date().toISOString(),...result};
 const run={event,results:{}};runs.set(quizId,run);
 try{await publish(channel,EXCHANGE,'',event);console.log('Published quiz.completed',quizId);res.status(202).json(run);}catch(e){runs.delete(quizId);res.status(503).json({error:'Could not publish quiz. Try again.'});}
});
http.listen(3008,'127.0.0.1',()=>console.log('Backend ready at http://localhost:3008'));
