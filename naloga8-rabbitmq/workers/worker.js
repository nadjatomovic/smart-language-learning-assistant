import {connect,queue,roles,publish,RESULTS} from '../shared/broker.js';
import {processEvent} from '../shared/quiz.js';
const role=process.argv[2];
if(!roles.includes(role)) throw new Error('Choose analytics, vocabulary or notification');
const {connection,channel}=await connect();
connection.on('close',()=>process.exit(1));
await channel.prefetch(1);
await channel.consume(queue(role),async msg=>{
 if(!msg)return;
 try{
  const event=JSON.parse(msg.content.toString());
  if(event.eventType!=='quiz.completed')throw new Error('Unexpected event');
  const data=processEvent(role,event);
  // The actual calculation is above. Small delay makes the demo observable.
  await new Promise(r=>setTimeout(r,{analytics:650,vocabulary:1200,notification:1800}[role]));
  await publish(channel,RESULTS,'processed',{eventId:`${event.eventId}:${role}`,quizId:event.quizId,role,eventType:`${role}.updated`,processedAt:new Date().toISOString(),data});
  channel.ack(msg);
  console.log(`[${role}] processed ${event.quizId}`);
 }catch(e){console.error(e.message);channel.nack(msg,false,false);}
},{noAck:false});
console.log(`[${role}] listening on ${queue(role)}`);
