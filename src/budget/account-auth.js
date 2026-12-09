// The link itself is only a request; Supabase verifies the single-use token.
export function parseAuthLink(search='',hash=''){
 const q=new URLSearchParams(search),h=new URLSearchParams(hash.replace(/^#/,''))
 const mode=q.get('auth')
 if(!mode&&!h.has('token_hash')&&!h.has('access_token')&&!h.has('error')&&!q.has('code')&&!q.has('error'))return null
 const token=h.get('token_hash')
 if(!['invite','recovery'].includes(mode)||q.getAll('auth').length!==1||h.getAll('token_hash').length!==1||!token||!(/^[a-zA-Z0-9_-]{16,512}$/).test(token)||h.has('access_token')||q.has('code')||q.has('error')||h.has('error'))return {mode:'invalid'}
 return {mode,token}
}
export const MIN_PASSWORD_LENGTH=8
export function passwordIssue(password,confirm){
 if(typeof password!=='string'||password.length<MIN_PASSWORD_LENGTH)return 'Use at least '+MIN_PASSWORD_LENGTH+' characters.'
 if(password.length>128||new TextEncoder().encode(password).length>72)return 'Choose a password of at most 72 UTF-8 bytes.'
 if(password!==confirm)return 'Passwords do not match.'
 return ''
}
export function pendingPasswordFlow(value){
 if(!value||!['invite','recovery'].includes(value.mode)||typeof value.uid!=='string'||!(/^[0-9a-f-]{36}$/i).test(value.uid))return null
 return {mode:value.mode,uid:value.uid}
}
