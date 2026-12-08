import test from 'node:test'
import assert from 'node:assert/strict'
import {parseDateInput,formatDateInput} from './date-input.js'
test('type and paste formats',()=>{for(const s of ['12/07/2026','12/7/2026','12072026','2026-12-07','12-7-2026',' 12/07/2026 '])assert.equal(parseDateInput(s).value,'2026-12-07');assert.equal(formatDateInput('2026-12-07'),'12/07/2026')})
test('partial and impossible dates never commit',()=>{for(const s of ['1','12/','12/07/20','1207202','02/29/2027','04/31/2027','13/01/2027','00/01/2027','12/01/9999'])assert.equal(Boolean(parseDateInput(s).error),true);assert.equal(parseDateInput('02/29/2028').value,'2028-02-29')})
test('blank and bounds',()=>{assert.equal(parseDateInput('').value,'');assert.equal(Boolean(parseDateInput('',{required:true}).error),true);assert.equal(Boolean(parseDateInput('12/07/2026',{min:'2026-12-08'}).error),true);assert.equal(Boolean(parseDateInput('12/07/2026',{max:'2026-12-06'}).error),true);assert.equal(parseDateInput('12/07/2026',{min:'2026-12-07',max:'2026-12-07'}).value,'2026-12-07')})
