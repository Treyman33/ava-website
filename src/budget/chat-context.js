// Conversation text is always untrusted, and never becomes privileged instructions.
export function boundedHistory(value){
 if(!Array.isArray(value))return []
 return value.slice(-4).filter(v=>v&&typeof v.question==='string'&&typeof v.answer==='string')
 .map(v=>({question:v.question.trim().slice(0,1600),answer:v.answer.trim().slice(0,2000)}))
 .filter(v=>v.question&&v.answer)
}
