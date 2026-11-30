export const languages = ['English','Serbian','Slovenian'];
export const types = ['Translation','Definition','Fill in the blank','Writing'];
export function analyze({language,days,words,attempts}) {
  if (!languages.includes(language) || ![7,30].includes(days) || !Array.isArray(words) || !Array.isArray(attempts)) throw new Error('Invalid analysis request');
  const start = new Date(); start.setUTCHours(0,0,0,0); start.setUTCDate(start.getUTCDate()-days+1);
  const end = new Date(); end.setUTCHours(23,59,59,999);
  const vocabulary = words.filter(w=>w.language===language);
  const ids = new Set(vocabulary.map(w=>w.word));
  const selected = attempts.filter(a=>a.language===language && ids.has(a.word) && new Date(a.date)>=start && new Date(a.date)<=end && types.includes(a.type) && typeof a.correct==='boolean');
  const accuracy = rows=>rows.length ? Math.round(1000*rows.filter(a=>a.correct).length/rows.length)/10 : null;
  const timeline = Array.from({length:days},(_,i)=>{const date=new Date(start);date.setUTCDate(date.getUTCDate()+i);const key=date.toISOString().slice(0,10); const rows=selected.filter(a=>a.date.slice(0,10)===key);return {date:key.slice(5),accuracy:accuracy(rows),attempts:rows.length};});
  const performance = types.map(name=>{const rows=selected.filter(a=>a.type===name);return {name,accuracy:accuracy(rows),attempts:rows.length};});
  const wordPerformance=vocabulary.map(w=>{const rows=selected.filter(a=>a.word===w.word);return {word:w.word,accuracy:accuracy(rows),attempts:rows.length};});
  return {language,days,totalWords:vocabulary.length,totalAttempts:selected.length,overallAccuracy:accuracy(selected),studyDays:new Set(selected.map(a=>a.date.slice(0,10))).size,timeline,performance,status:['LEARNED','LEARNING','NEW'].map(name=>({name,value:vocabulary.filter(w=>w.status===name).length})),weakWords:wordPerformance.filter(w=>w.accuracy!==null&&w.accuracy<60).sort((a,b)=>a.accuracy-b.accuracy)};
}
