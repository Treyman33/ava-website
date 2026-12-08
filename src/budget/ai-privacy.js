export const CONSENT_VERSION=1
export const defaultPrivacy=()=>({ai_consent:false,include_finances:false,consent_version:CONSENT_VERSION,revision:0})
export function normalizePrivacy(row){
 if(!row||row.consent_version!==CONSENT_VERSION||!Number.isSafeInteger(row.revision)||row.revision<1)return defaultPrivacy()
 return {ai_consent:row.ai_consent===true,include_finances:row.ai_consent===true&&row.include_finances===true,consent_version:CONSENT_VERSION,revision:row.revision}
}
export function privacyPermits(row,body){
 const p=normalizePrivacy(row)
 return p.ai_consent&&body?.consent===true&&body.privacyRevision===p.revision&&typeof body.includeFinances==='boolean'&&body.includeFinances===p.include_finances
}
