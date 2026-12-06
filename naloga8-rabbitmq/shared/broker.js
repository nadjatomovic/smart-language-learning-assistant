import amqp from 'amqplib';
export const EXCHANGE='learning.events';
export const RESULTS='learning.results';
export const roles=['analytics','vocabulary','notification'];
export const queue=role=>`slla.quiz.${role}`;
export const RESULT_QUEUE='slla.quiz.results';
export async function connect(){
 const connection=await amqp.connect(process.env.AMQP_URL||'amqp://guest:guest@127.0.0.1:5672');
 connection.on('error',e=>console.error('RabbitMQ:',e.message));
 const channel=await connection.createConfirmChannel();
 channel.on('error',e=>console.error('Channel:',e.message));
 await channel.assertExchange(EXCHANGE,'fanout',{durable:true});
 await channel.assertExchange(RESULTS,'direct',{durable:true});
 for(const role of roles){await channel.assertQueue(queue(role),{durable:true});await channel.bindQueue(queue(role),EXCHANGE,'');}
 await channel.assertQueue(RESULT_QUEUE,{durable:true});
 await channel.bindQueue(RESULT_QUEUE,RESULTS,'processed');
 return {connection,channel};
}
export function publish(channel,exchange,key,event){
 return new Promise((resolve,reject)=>channel.publish(exchange,key,Buffer.from(JSON.stringify(event)),{contentType:'application/json',persistent:true,messageId:event.eventId},err=>err?reject(err):resolve()));
}
