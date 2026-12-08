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
 return {id,name:'',type,amount:'',hours:'',deductions:'0',basis:type==='fixed'?'net':'gross',frequency:type==='hourly'?'weekly':'monthly',payday:'',semimonthlyPattern:'15-end',activeFrom:'',activeThrough:''}
}
export function validIncomeSources(value){
 return Array.isArray(value)&&value.length<=MAX_INCOME_SOURCES&&new Set(value.map(s=>s?.id)).size===value.length&&value.every(s=>s&&typeof s.id==='string'&&s.id.length>0&&s.id.length<=80&&typeof s.name==='string'&&s.name.length<=80&&Object.hasOwn(INCOME_TYPES,s.type)&&Object.hasOwn(FREQUENCIES,s.frequency)&&['gross','net'].includes(s.basis)&&typeof s.amount==='string'&&decimal(s.amount)!==null&&typeof s.hours==='string'&&decimal(s.hours,168)!==null&&typeof s.deductions==='string'&&decimal(s.deductions,100)!==null&&(s.payday===undefined||s.payday===''||validDate(s.payday))&&(s.semimonthlyPattern===undefined||['1-15','15-end'].includes(s.semimonthlyPattern))&&validIncomeDates(s))
}
export function loadIncomeSources(p){
 if(Array.isArray(p?.incomeSources))return p.incomeSources.map(s=>({...s,frequency:s.type==='hourly'&&s.payday===undefined?'weekly':s.frequency,payday:s.payday??'',semimonthlyPattern:s.semimonthlyPattern??'15-end',activeFrom:s.activeFrom??'',activeThrough:s.activeThrough??''}))
 const defaults=p?{wage:'0',hours:'0',tax:'0'}:{wage:'25',hours:'30',tax:'15'}
 return [{...newIncomeSource('legacy-hourly'),name:'Employment',amount:decimal(p?.wage??defaults.wage)??'0',hours:decimal(p?.hours??defaults.hours,168)??'0',deductions:decimal(p?.tax??defaults.tax,100)??'0'}]
}
export function loadScenarioHours(p){
 if(p?.scenarioHours&&typeof p.scenarioHours==='object'&&!Array.isArray(p.scenarioHours))return Object.fromEntries(Object.entries(p.scenarioHours).filter(([id,v])=>id.length<=80&&typeof v==='string'&&decimal(v,168)!==null))
 if(p&& !Array.isArray(p.incomeSources)&&p.scenario!=null&&decimal(p.scenario,168)!==null&&Number(p.scenario)!==Number(p.hours))return {'legacy-hourly':String(p.scenario)}
 return {}
}
export const INCOME_METHODS={average:'Monthly average',conservative:'Conservative',calendar:'Calendar-based'}
export function incomeMethod(value){return Object.hasOwn(INCOME_METHODS,value)?value:'average'}
export function validDate(s){
 if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false
 const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s&&s>='1900-01-01'&&s<='2200-12-31'
}
export function validIncomeDates(s){
 const a=s.activeFrom??'',b=s.activeThrough??''
 return (!a||validDate(a))&&(!b||validDate(b))&&(!a||!b||a<=b)
}
export function localBudgetDate(){
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date())
 const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day
}
function dateParts(s){return s.split('-').map(Number)}
function dayString(y,m,d){return new Date(Date.UTC(y,m-1,d)).toISOString().slice(0,10)}
function monthEnd(y,m){return new Date(Date.UTC(y,m,0)).getUTCDate()}
export function addMonths(s,n){
 const [y,m,d]=dateParts(s),base=new Date(Date.UTC(y,m-1+n,1)),yy=base.getUTCFullYear(),mm=base.getUTCMonth()+1
 return dayString(yy,mm,Math.min(d,monthEnd(yy,mm)))
}
const DAY=86400000
function dayNumber(s){return Date.parse(s+'T00:00:00Z')/DAY}
const conservativeCounts={weekly:4,biweekly:2,semimonthly:2,monthly:1,quarterly:0,annual:0}
export function sourceFrequency(s){return s.frequency|| (s.type==='hourly'?'weekly':'monthly')}
export function scheduleReady(s){
 if(!validDate(s.payday))return false
 if(sourceFrequency(s)!=='semimonthly')return true
 const [y,m,d]=dateParts(s.payday)
 return s.semimonthlyPattern==='1-15'?d===1||d===15:d===15||d===monthEnd(y,m)
}
export function countPaydays(s,from,to){
 if(!scheduleReady(s)||!validDate(from)||!validDate(to)||to<=from)return null
 const anchor=s.payday,f=sourceFrequency(s)
 if(anchor>to)return 0
 const a=dayNumber(anchor),lo=dayNumber(from),hi=dayNumber(to)
 if(f==='weekly'||f==='biweekly'){
   const step=f==='weekly'?7:14
   return Math.max(0,Math.floor((hi-a)/step)-Math.max(-1,Math.floor((lo-a)/step)))
 }
 const [ay,am,ad]=dateParts(anchor),[fy,fm]=dateParts(from),[ty,tm]=dateParts(to)
 let count=0
 const start=Math.max(ay*12+am-1,fy*12+fm-1),end=ty*12+tm-1
 for(let i=start;i<=end;i++){
   const y=Math.floor(i/12),m=i%12+1
   let days=[]
   if(f==='semimonthly')days=s.semimonthlyPattern==='1-15'?[1,15]:[15,monthEnd(y,m)]
   else {const step=f==='quarterly'?3:f==='annual'?12:1;if((i-(ay*12+am-1))%step===0)days=[Math.min(ad,monthEnd(y,m))]}
   for(const d of days){const date=dayString(y,m,d);if(date>=anchor&&date>from&&date<=to)count++}
 }
 return count
}
export function sourceMonthly(source,overrideHours,method='average',from,to){
 const amount=budgetDraftCents(source.amount)??0
 const hours=Math.max(0,Math.min(168,Number(overrideHours??source.hours)||0))
 const deductions=source.basis==='net'?0:Math.max(0,Math.min(100,Number(source.deductions)||0))
 const frequency=sourceFrequency(source),annualCount=FREQUENCIES[frequency]??12
 const annual=(source.type==='hourly'?amount*hours*52:source.type==='salary'?amount:amount*annualCount)*(1-deductions/100)
 let fraction=1,lo=from,hi=to
 if(validDate(from)&&validDate(to)&&to>from){
   if(!validIncomeDates(source))return 0
   if(source.activeFrom){const before=new Date(Date.parse(source.activeFrom+'T00:00:00Z')-DAY).toISOString().slice(0,10);if(before>lo)lo=before}
   if(source.activeThrough&&source.activeThrough<hi)hi=source.activeThrough
   if(hi<=lo)return 0
   fraction=(dayNumber(hi)-dayNumber(lo))/(dayNumber(to)-dayNumber(from))
 }
 if(method==='conservative')return Math.round(annual/annualCount*(conservativeCounts[frequency]??1)*fraction)
 if(method==='calendar'){const count=countPaydays(source,lo,hi);if(count!==null)return Math.round(annual/annualCount)*count}
 return Math.round(annual/12*fraction)
}
export function incomeMonthly(sources,overrides={},method='average',from,to){
 return sources.reduce((total,s)=>total+sourceMonthly(s,s.type==='hourly'&&Object.hasOwn(overrides,s.id)?overrides[s.id]:undefined,method,from,to),0)
}
export function periodIncome(sources,overrides,method,asOf,month=1){
 return incomeMonthly(sources,overrides,method,addMonths(asOf,month-1),addMonths(asOf,month))
}

// Simplified is a no-payday workflow. Keep the saved calendar preference so
// switching back to Advanced restores it unless the user chooses another method.
export function incomeView(p){
 if(p?.incomeView==='advanced'||p?.incomeView==='simplified')return p.incomeView
 // Preserve an already fully configured legacy calendar plan.
 if(p?.incomeMethod==='calendar'){
  const positive=loadIncomeSources(p).filter(s=>sourceMonthly(s)>0)
  if(positive.length&&positive.every(scheduleReady))return 'advanced'
 }
 return 'simplified'
}
export function effectiveIncomeMethod(preferred,view){
 const method=incomeMethod(preferred)
 return view!=='advanced'&&method==='calendar'?'average':method
}
