import {useEffect,useId,useRef} from 'react'
import {formatDateInput,parseDateInput} from './date-input.js'
export function DateField({label,value,onChange,draft,onDraft,required=false,min='1900-01-01',max='2200-12-31'}){
 const id=useId(),ref=useRef(null)
 const text=draft?.text??formatDateInput(value)
 const result=parseDateInput(text,{required,min,max})
 const error=result.error
 useEffect(()=>{ref.current?.setCustomValidity(error??'')},[error])
 function edit(raw){
   const next=parseDateInput(raw,{required,min,max})
   onDraft({text:raw,error:next.error??''})
   ref.current?.setCustomValidity(next.error??'')
   if(!next.error)onChange(next.value)
 }
 function finish(){if(!error)onDraft(null)}
 return <div className="ab-date-field"><label htmlFor={id}>{label}</label><div className="ab-date-control"><input ref={ref} id={id} type="text" inputMode="numeric" autoComplete="off" placeholder="MM/DD/YYYY" maxLength={20} value={text} required={required} aria-invalid={!!error&&!!draft} aria-describedby={id+'-hint'} onChange={e=>edit(e.target.value)} onBlur={finish}/><span className="ab-date-picker-button"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></svg><input type="date" aria-label={'Choose '+label+' using calendar'} value={value??''} min={min} max={max} onChange={e=>{const next=parseDateInput(e.target.value,{required,min,max});if(!next.error){onChange(next.value);onDraft(null);ref.current?.setCustomValidity('')}}}/></span></div><small id={id+'-hint'} className={error&&draft?'ab-date-error':''}>{error&&draft?error+' Previous valid date remains in the plan until corrected.':'Type MM/DD/YYYY or eight digits, or use the calendar.'}</small></div>
}
