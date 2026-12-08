import test from 'node:test'
import assert from 'node:assert/strict'
import {estimateReservation,MAX_INPUT_BYTES,MAX_OUTPUT_TOKENS} from './ai-usage.js'
test('conservative full-output reservation',()=>{assert.equal(estimateReservation('',''),7024);assert.equal(estimateReservation('hello','world'),7034);assert.equal(estimateReservation('🐱',''),7028);assert.equal(MAX_OUTPUT_TOKENS,1200);assert.equal(estimateReservation('x'.repeat(MAX_INPUT_BYTES),''),127024);assert.equal(estimateReservation('x'.repeat(MAX_INPUT_BYTES+1),''),null)})
