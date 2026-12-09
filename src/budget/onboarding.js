export const SETUP_STEPS=[
 {title:'Welcome to your space',path:'setup',text:'A little more breathing room for school, work, money and everything in between. Start with what you know. You can come back to the rest whenever you’re ready.'},
 {title:'Meet Chanel',path:'setup',text:'Financial clarity, moral support and occasionally questionable cat commentary. Ask about your budget, school, work or something you’re looking forward to.'},
 {title:'Your accounts',path:'accounts',text:'Enter the balances you know, then select Save balances below. Checking and savings are cash; credit card balances are money owed. No bank connection or transaction tracking needed.'},
 {title:'Your income',path:'income',text:'Add a job or another income source. Simplified mode is enough to start; exact payment dates are optional.'},
 {title:'Your monthly expenses',path:'budget',text:'Give rent, groceries, mental health and everything else a starting amount. Estimates are okay. Don’t guess at bills you don’t know yet.'},
 {title:'Your debts & loans',path:'debts',text:'Add what you owe and your usual monthly payments. Student loans can be added here, even if repayment hasn’t started.'},
 {title:'School & your future',path:'school',text:'Add a graduation date, tuition or expected aid if you know them. Select Add event for each one-time amount.'},
 {title:'Room for your goals',path:'outlook',text:'Choose a savings cushion that feels useful. You can also explore travel or other things to look forward to in Plans & experiences.'},
 {title:'Make yourself at home',path:'setup',text:'This is your starting point, not a test. You can change your numbers, add skipped sections or just come back for a weekly check-in.'}
]
export const LAST_SETUP_STEP=SETUP_STEPS.length-1
export const newOnboarding=()=>({version:1,step:0,paused:false,finished:false,reviewed:[],skipped:[]})
export function validOnboarding(x){
 const list=v=>Array.isArray(v)&&v.length<=LAST_SETUP_STEP&&new Set(v).size===v.length&&v.every(n=>Number.isInteger(n)&&n>=0&&n<LAST_SETUP_STEP)
 return !!x&&x.version===1&&Number.isInteger(x.step)&&x.step>=0&&x.step<=LAST_SETUP_STEP&&typeof x.paused==='boolean'&&typeof x.finished==='boolean'&&(!x.finished||(!x.paused&&x.step===LAST_SETUP_STEP))&&list(x.reviewed)&&list(x.skipped)&&x.reviewed.every(n=>!x.skipped.includes(n))
}
export function loadOnboarding(seed,revision){return validOnboarding(seed?.onboarding)?seed.onboarding:revision===0?newOnboarding():null}
export function setupPath(step){return '/budget/'+SETUP_STEPS[step].path}
export function setupTransition(state,action){
 if(!validOnboarding(state))return null
 if(action==='pause')return {...state,paused:true,finished:false}
 if(action==='resume')return {...state,paused:false,finished:false}
 if(action==='review')return {...state,step:0,paused:false,finished:false}
 if(state.paused||state.finished)return null
 if(action==='back')return {...state,step:Math.max(0,state.step-1)}
 if(action!=='next'&&action!=='skip')return null
 if(action==='skip'&&(state.step<2||state.step>=LAST_SETUP_STEP))return null
 if(state.step===LAST_SETUP_STEP)return {...state,finished:true,paused:false}
 const n=state.step
 return {...state,step:n+1,reviewed:[...state.reviewed.filter(i=>i!==n),...(action==='next'?[n]:[])],skipped:[...state.skipped.filter(i=>i!==n),...(action==='skip'?[n]:[])]}
}
export function hasPlanInputs(onboarding,incomeEntered,expenseEntered,hasNonzero){
 if(!hasNonzero)return false
 if(!onboarding)return true
 return (incomeEntered||onboarding.reviewed.includes(3))&&(expenseEntered||onboarding.reviewed.includes(4))
}
