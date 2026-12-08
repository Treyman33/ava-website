import {validDate} from './income.js'
export function formatDateInput(value){
 if(!validDate(value))return ''
 const [y,m,d]=value.split('-')
 return m+'/'+d+'/'+y
}
// Never interpret a partial entry or roll an invalid day into the next month.
export function parseDateInput(text,{required=false,min='1900-01-01',max='2200-12-31'}={}){
 const raw=String(text??'').trim()
 if(!raw)return required?{error:'Enter a date.'}:{value:''}
 let iso
 if(/^\d{4}-\d{2}-\d{2}$/.test(raw))iso=raw
 else {
   const parts=raw.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/)
   if(parts)iso=parts[3]+'-'+parts[1].padStart(2,'0')+'-'+parts[2].padStart(2,'0')
   else if(/^\d{8}$/.test(raw))iso=raw.slice(4)+'-'+raw.slice(0,2)+'-'+raw.slice(2,4)
   else return {error:'Enter MM/DD/YYYY or eight digits.'}
 }
 if(!validDate(iso))return {error:'Enter a valid calendar date.'}
 if(iso<min)return {error:'Choose '+formatDateInput(min)+' or later.'}
 if(iso>max)return {error:'Choose '+formatDateInput(max)+' or earlier.'}
 return {value:iso}
}
