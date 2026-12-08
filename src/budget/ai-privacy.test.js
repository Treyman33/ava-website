import test from 'node:test'
import assert from 'node:assert/strict'
import {defaultPrivacy,normalizePrivacy,privacyPermits} from './ai-privacy.js'
const p={ai_consent:true,include_finances:true,consent_version:1,revision:2}
test('defaults and version mismatch deny',()=>{assert.equal(defaultPrivacy().ai_consent,false);assert.equal(normalizePrivacy(null).include_finances,false);assert.equal(normalizePrivacy({...p,consent_version:2}).ai_consent,false);assert.equal(normalizePrivacy({...p,ai_consent:false}).include_finances,false)})
test('server requires current explicit consent and scope',()=>{const body={consent:true,includeFinances:true,privacyRevision:2};assert.equal(privacyPermits(p,body),true);assert.equal(privacyPermits(p,{...body,privacyRevision:1}),false);assert.equal(privacyPermits(p,{...body,includeFinances:false}),false);assert.equal(privacyPermits(p,{...body,consent:false}),false);assert.equal(privacyPermits(null,body),false);assert.equal(privacyPermits({...p,ai_consent:false},body),false);assert.equal(privacyPermits({...p,include_finances:false},{...body,includeFinances:false}),true)})
