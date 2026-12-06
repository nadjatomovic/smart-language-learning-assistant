export const questions = [
 {word:'environment',options:['okruženje','prozor','znanje','putovanje'],correct:0},
 {word:'knowledge',options:['prilika','znanje','vreme','knjiga'],correct:1},
 {word:'achievement',options:['pitanje','okruženje','dostignuće','razgovor'],correct:2},
 {word:'opportunity',options:['prilika','stolica','uspeh','škola'],correct:0},
 {word:'improve',options:['zaboraviti','završiti','početi','poboljšati'],correct:3}
];
export const publicQuestions = questions.map(({word,options})=>({word,options}));
export function grade(answers){
 if(!Array.isArray(answers)||answers.length!==questions.length||Array.from(answers).some((a,i)=>!Number.isInteger(a)||a<0||a>=questions[i].options.length)) throw new Error('Answer all five questions.');
 const details=questions.map((q,i)=>({word:q.word,selected:q.options[answers[i]],correctAnswer:q.options[q.correct],correct:answers[i]===q.correct}));
 const correctAnswers=details.filter(a=>a.correct).length;
 return {totalQuestions:details.length,correctAnswers,accuracy:correctAnswers/details.length*100,answers:details};
}
export function processEvent(role,event){
 const {answers,totalQuestions,correctAnswers,accuracy}=event;
 if(role==='analytics') return {totalQuestions,correctAnswers,incorrectAnswers:totalQuestions-correctAnswers,accuracy,weakWords:answers.filter(a=>!a.correct).map(a=>a.word)};
 if(role==='vocabulary') return {words:answers.map(a=>({word:a.word,status:a.correct?'LEARNED':'LEARNING'}))};
 if(role==='notification') return {message:`Quiz completed! You answered ${correctAnswers} of ${totalQuestions} questions correctly.`,recommendation:accuracy===100?'Excellent! All answers were correct.':'Review the words you missed and try again.'};
 throw new Error('Unknown consumer role');
}
