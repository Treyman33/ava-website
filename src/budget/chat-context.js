// Conversation text is always untrusted, and never becomes privileged instructions.
export function boundedHistory(value){
 if(!Array.isArray(value))return []
 return value.slice(-8).filter(v=>v&&typeof v.question==='string'&&typeof v.answer==='string')
 .map(v=>({question:v.question.trim().slice(0,1600),answer:v.answer.trim().slice(0,2000)}))
 .filter(v=>v.question&&v.answer)
}

export const MAX_CHAT_TURNS=100
export function validSavedTurns(turns){
 return Array.isArray(turns)&&turns.length>0&&turns.length<=MAX_CHAT_TURNS&&turns.every(t=>t&&typeof t.question==='string'&&t.question.trim().length>0&&t.question.length<=1600&&typeof t.answer==='string'&&t.answer.trim().length>0&&t.answer.length<=12000)
}
export function canOpenConversation(scope,consent,includeFinances){
 return consent===true&&typeof scope==='boolean'&&scope===includeFinances
}

export const MAX_CHAT_TITLE=80
export function cleanChatTitle(value){
 if(typeof value!=='string')return ''
 return Array.from(value.replace(/\s+/g,' ').trim()).slice(0,MAX_CHAT_TITLE).join('').trim()
}
export function defaultChatTitle(turns){
 return cleanChatTitle(turns?.[0]?.question)||'Saved conversation'
}

// Presentation and voice preferences do not change the shared financial plan.
export function financialSnapshot(payload){const {dark,sarcasm,onboarding,...financial}=payload;return JSON.stringify(financial)}
