// GPT-6.1 Terra standard rates verified 2026-12-08: $1/M input, $5/M output.
// Reserve conservatively: UTF-8 byte count + framing allowance, full output limit,
// no cache discount. This is an estimate, not an invoice or guarantee.
export const MAX_OUTPUT_TOKENS=1200
export const MAX_INPUT_BYTES=120000
export function utf8Bytes(s){let n=0;for(const ch of s){const c=ch.codePointAt(0);n+=c<=127?1:c<=2047?2:c<=65535?3:4}return n}
export function estimateReservation(instructions,input){
 const bytes=utf8Bytes(instructions)+utf8Bytes(input)
 if(bytes>MAX_INPUT_BYTES)return null
 return bytes+1024+MAX_OUTPUT_TOKENS*5
}
export const reservationMessages={
 rate:'A lot of messages came in at once. Give Chanel a moment and try again.',
 budget:'Chanel has reached the app’s monthly AI allowance. Your saved chats and budget are still available. Contact the administrator if you need more access.',
 denied:'Account privacy settings changed or AI access is unavailable. Reload your privacy settings.'
}
