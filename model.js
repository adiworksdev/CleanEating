"use strict";
const RECIPES=window.CE_RECIPES;
const SLOTS=["breakfast","lunch","dinner"];
const STORE="cleaneating.prototype.v1";
const GROUPS=["Produce","Fridge","Bakery","Pantry"];
const titleCase=s=>String(s).charAt(0).toUpperCase()+String(s).slice(1);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const getRecipe=id=>RECIPES.find(r=>r.id===id);
const dayKey=d=>{const x=d instanceof Date?d:new Date(d+"T12:00:00");return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")};
const today=()=>dayKey(new Date());
const offsetDate=(key,days)=>{const d=new Date(key+"T12:00:00");d.setDate(d.getDate()+days);return dayKey(d)};
const weekStart=key=>{const d=new Date(key+"T12:00:00");return offsetDate(key,-((d.getDay()+6)%7))};
const displayDate=(key,opts={weekday:"long",day:"numeric",month:"long"})=>new Intl.DateTimeFormat("en-GB",opts).format(new Date(key+"T12:00:00"));
const validDate=key=>typeof key==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(key)&&!isNaN(new Date(key+"T12:00:00"));
const uid=()=>globalThis.crypto?.randomUUID?.()??("p"+Date.now().toString(36)+Math.random().toString(36).slice(2,7));
const defaultPeople=()=>[1,2,3].map(n=>({id:"p"+n,name:"Diner "+n,factor:1,notes:""}));
const trialPlan=people=>Object.fromEntries(SLOTS.map((slot,i)=>[slot,{recipeId:RECIPES[i].id,diners:people.map(p=>p.id)}]));
const defaultState=()=>{const people=defaultPeople();return {version:1,people,plans:{[today()]:trialPlan(people)},reviews:{},checks:{}}};
function cleanState(x){
 if(!x||typeof x!=="object"||!Array.isArray(x.people)||!x.plans||typeof x.plans!=="object")throw new Error("Not a CleanEating backup");
 const seen=new Set(),people=x.people.slice(0,8).filter(p=>p&&typeof p.id==="string"&&p.id.length<70&&!seen.has(p.id)&&(seen.add(p.id),true)).map(p=>({id:p.id,name:String(p.name||"Diner").trim().slice(0,48)||"Diner",factor:Math.max(.5,Math.min(2,Number(p.factor)||1)),notes:String(p.notes||"").slice(0,500)}));
 if(!people.length)throw new Error("No diners in backup");
 const plans={};
 for(const [key,plan] of Object.entries(x.plans).slice(0,500)){
   if(!validDate(key)||!plan||typeof plan!=="object")continue;
   const safe={};
   for(const slot of SLOTS){const m=plan[slot];if(!m||getRecipe(m.recipeId)?.slot!==slot)continue;const diners=Array.isArray(m.diners)?[...new Set(m.diners.filter(id=>seen.has(id)))]:[];if(diners.length)safe[slot]={recipeId:m.recipeId,diners};}
   plans[key]=safe;
 }
 const reviews={};
 for(const r of RECIPES){const v=x.reviews?.[r.id];if(v&&typeof v==="object")reviews[r.id]={rating:Math.max(0,Math.min(5,Math.round(Number(v.rating)||0))),notes:String(v.notes||"").slice(0,1000),accepted:!!v.accepted,date:validDate(v.date)?v.date:today()};}
 const checks={};for(const [k,v] of Object.entries(x.checks||{}).slice(0,2000)){if(typeof k==="string"&&k.length<160&&v===true)checks[k]=true;}
 return {version:1,people,plans,reviews,checks};
}
function loadState(){try{const raw=localStorage.getItem(STORE);return raw?cleanState(JSON.parse(raw)):defaultState();}catch{return defaultState();}}
let state=loadState();
function persist(){try{localStorage.setItem(STORE,JSON.stringify(state));return true;}catch{return false;}}
function planAt(day){return state.plans[day]||{}}
function mealAt(day,slot){return planAt(day)[slot]}
function peopleFor(meal){return meal?state.people.filter(p=>meal.diners.includes(p.id)):[]}
const unitSum=people=>people.reduce((s,p)=>s+p.factor,0);
function scaledIngredients(recipe,people,previewCount=3){
 const n=people?people.length:previewCount,total=people?unitSum(people):previewCount;
 return recipe.ingredients.map(([id,name,amount,unit,group,note,countBased])=>({id,name,unit,group,note,amount:amount==null?null:amount*(countBased?n:total)/recipe.servings}));
}
function qty(amount,unit){
 if(amount==null)return "As needed";
 const n=unit==="g"?Math.round(amount):Math.round(amount*100)/100;
 if(unit==="pc"||unit==="bunch")return String(n)+(unit==="bunch"?(n===1?" bunch":" bunches"):"");
 return n+" "+unit;
}
function recipeStatus(id){return state.reviews[id]?.accepted?"Accepted":state.reviews[id]?"Tried":"Candidate"}
function acceptedCount(){return RECIPES.filter(r=>state.reviews[r.id]?.accepted).length}
function shoppingItems(days){const map=new Map();
 for(const day of days){for(const slot of SLOTS){const m=mealAt(day,slot);if(!m)continue;const r=getRecipe(m.recipeId);if(!r)continue;for(const it of scaledIngredients(r,peopleFor(m))){
   const key=it.id+"|"+it.unit;const old=map.get(key);
   if(old){if(old.amount!=null&&it.amount!=null)old.amount+=it.amount;}
   else map.set(key,{...it,key});
 }}}
 return [...map.values()].sort((a,b)=>GROUPS.indexOf(a.group)-GROUPS.indexOf(b.group)||a.name.localeCompare(b.name));
}
function weeklyDays(start){return Array.from({length:7},(_,i)=>offsetDate(start,i))}
let ui={view:"today",day:today(),week:weekStart(today()),recipeId:null,context:null,returnView:"today",previewCount:3,step:0,filter:"all",query:"",shopScope:"day",reviewRating:0,timer:null};
function activeRecipe(){return getRecipe(ui.recipeId)}
function activePeople(){return ui.context?peopleFor(mealAt(ui.context.day,ui.context.slot)):null}
function activeCount(){return ui.context?activePeople().length:ui.previewCount}
function chooseRecipe(id,context=null){ui.returnView=ui.view;ui.recipeId=id;ui.context=context;ui.previewCount=state.people.length;ui.view="recipe";ui.step=0;ui.timer=null;}
const timerSeconds=()=>ui.timer?Math.max(0,Math.ceil(ui.timer.running?(ui.timer.deadline-Date.now())/1000:ui.timer.remaining)):0;
persist();
