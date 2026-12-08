import { budgetDraftCents } from './engine.js'
export const MAX_INCOME_SOURCES=30
export const FREQUENCIES={"weekly":52,"biweekly":26,"semimonthly":24,"monthly":12,"quarterly":4,"annual":1}
export const FREQUENCY_LABELS={weekly:'Weekly',biweekly:'Every two weeks',semimonthly:'Twice a month',monthly:'Monthly',quarterly:'Quarterly',annual:'Annually'}
export const INCOME_TYPES={hourly:'Hourly',salary:'Salary',fixed:'Fixed recurring payment'}
export function decimal(value,max=1000000000){
 const s=String(value??'')
 const c=budgetDraftCents(s)
 return c!==null&&c<=max*100?s:null
}
export function newIncomeSource(id,type='hourly'){
 return {id,name:'',type,amount:'',hours:'',deductions:'0',basis:type==='fixed'?'net':'gross',frequency:'monthly'}
}
export function validIncomeSources(value){
 return Array.isArray(value)&&value.length<=MAX_INCOME_SOURCES&&new Set(value.map(s=>s?.id)).size===value.length&&value.every(s=>s&&typeof s.id==='string'&&s.id.length>0&&s.id.length<=80&&typeof s.name==='string'&&s.name.length<=80&&Object.hasOwn(INCOME_TYPES,s.type)&&Object.hasOwn(FREQUENCIES,s.frequency)&&['gross','net'].includes(s.basis)&&typeof s.amount==='string'&&decimal(s.amount)!==null&&typeof s.hours==='string'&&decimal(s.hours,168)!==null&&typeof s.deductions==='string'&&decimal(s.deductions,100)!==null)
}
export function loadIncomeSources(p){
 if(Array.isArray(p?.incomeSources))return p.incomeSources
 const defaults=p?{wage:'0',hours:'0',tax:'0'}:{wage:'25',hours:'30',tax:'15'}
 return [{...newIncomeSource('legacy-hourly'),name:'Employment',amount:decimal(p?.wage??defaults.wage)??'0',hours:decimal(p?.hours??defaults.hours,168)??'0',deductions:decimal(p?.tax??defaults.tax,100)??'0'}]
}
export function loadScenarioHours(p){
 if(p?.scenarioHours&&typeof p.scenarioHours==='object'&&!Array.isArray(p.scenarioHours))return Object.fromEntries(Object.entries(p.scenarioHours).filter(([id,v])=>id.length<=80&&typeof v==='string'&&decimal(v,168)!==null))
 if(p&& !Array.isArray(p.incomeSources)&&p.scenario!=null&&decimal(p.scenario,168)!==null&&Number(p.scenario)!==Number(p.hours))return {'legacy-hourly':String(p.scenario)}
 return {}
}
export function sourceMonthly(source,overrideHours){
 const amount=budgetDraftCents(source.amount)??0
 const hours=Math.max(0,Math.min(168,Number(overrideHours??source.hours)||0))
 const deductions=source.basis==='net'?0:Math.max(0,Math.min(100,Number(source.deductions)||0))
 const annual=source.type==='hourly'?amount*hours*52:source.type==='salary'?amount:amount*(FREQUENCIES[source.frequency]??12)
 return Math.round(annual/12*(1-deductions/100))
}
export function incomeMonthly(sources,overrides={}){
 return sources.reduce((total,s)=>total+sourceMonthly(s,s.type==='hourly'&&Object.hasOwn(overrides,s.id)?overrides[s.id]:undefined),0)
}
