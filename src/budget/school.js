import {budgetDraftCents,sum} from './engine.js'
import {validDate,addMonths} from './income.js'
export const MAX_SCHOOL_EVENTS=100
export const SCHOOL_KINDS={tuition:'Tuition',fees:'School fees / books',scholarship:'Scholarship',grant:'Grant',aid:'Other non-loan financial aid',income:'Other one-time income',expense:'Other one-time expense'}
export const isReceipt=kind=>['scholarship','grant','aid','income'].includes(kind)
export const validGraduation=v=>v===''||validDate(v)
export const loadSchoolEvents=p=>Array.isArray(p?.schoolEvents)?p.schoolEvents:[]
export function validSchoolEvents(events){
 return Array.isArray(events)&&events.length<=MAX_SCHOOL_EVENTS&&new Set(events.map(e=>e?.id)).size===events.length&&events.every(e=>e&&typeof e.id==='string'&&e.id.length>0&&e.id.length<=80&&typeof e.name==='string'&&e.name.length<=80&&Object.hasOwn(SCHOOL_KINDS,e.kind)&&validDate(e.date)&&Number.isSafeInteger(e.amount)&&e.amount>0&&e.amount<=1e11&&typeof e.confirmed==='boolean')
}
export function schoolCash(events,asOf,month){
 const from=addMonths(asOf,month-1),to=addMonths(asOf,month)
 return sum(events.filter(e=>e.confirmed&&e.date>from&&e.date<=to).map(e=>isReceipt(e.kind)?e.amount:-e.amount))
}
export function graduationPeriod(date,asOf){
 if(!validDate(date)||date<=asOf)return null
 for(let m=1;m<=48;m++)if(date<=addMonths(asOf,m))return m
 return null
}
export function schoolEventAmount(text){const n=budgetDraftCents(text);return n!==null&&n>0?n:null}
