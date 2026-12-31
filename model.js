"use strict";
const RECIPES=window.CE_RECIPES;
const SLOTS=["breakfast","lunch","dinner"];
const STORE="cleaneating.prototype.v1";
const GROUPS=["Produce","Fridge","Bakery","Pantry"];
const TRIAL_WEEK=window.CE_TRIAL_WEEK||[["CE-001","CE-002","CE-003"]];
const JAN_START="2027-01-04";
const menuFor=start=>start===JAN_START?window.CE_JAN_WEEK:TRIAL_WEEK;
const PRODUCT_CATALOG=window.CE_PRODUCTS||{};
const STORES=["Albert Heijn","Jumbo","Lidl"];
const STAPLES=new Set(["oil","paprika","cumin","cornflour","peanut","soy","sesame","mustard","seasoning","rice","oats"]);
const BUY_ONCE=new Set([...STAPLES,"walnuts","cocoa","turmeric","cinnamon","tuna","lentils","passata","spinach","beans","berries","carrots","potatoes","bread","salmon","whitefish"]);
const OMIT_SHOP=new Set(["water","herbs","chilli"]);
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
const trialPlan=(people,index=0,start=weekStart(today()))=>Object.fromEntries(SLOTS.map((slot,i)=>[slot,{recipeId:menuFor(start)[index%7][i],diners:people.map(p=>p.id)}]));
function trialWeekPlans(start,people){return Object.fromEntries(weeklyDays(start).map((day,i)=>[day,trialPlan(people,i,start)]))}
const defaultState=()=>{const people=defaultPeople();return {version:5,people,plans:{...trialWeekPlans(weekStart(today()),people),...trialWeekPlans(JAN_START,people)},reviews:{},checks:{},pantry:{},productChoices:{}}};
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
 for(const r of RECIPES){const v=x.reviews?.[r.id];if(v&&typeof v==="object")reviews[r.id]={rating:Math.max(0,Math.min(5,Math.round(Number(v.rating)||0))),notes:String(v.notes||"").slice(0,1000),accepted:!!v.accepted,rejected:!v.accepted&&v.rejected===true,date:validDate(v.date)?v.date:today()};}
 const checks={};for(const [k,v] of Object.entries(x.checks||{}).slice(0,2000)){if(typeof k==="string"&&k.length<160&&v===true)checks[k]=true;}
 const pantry={};for(const id of STAPLES)if(x.pantry?.[id]===true)pantry[id]=true;
 const productChoices={};for(const [id,url] of Object.entries(x.productChoices||{})){if(PRODUCT_CATALOG[id]?.some(p=>p.url===url))productChoices[id]=url;}
 if(Number(x.version||1)<3){
   const start=weekStart(today()),days=weeklyDays(start);
   // Only the six repeated slots in the previous default week are eligible.
   for(const [d,i,oldId] of [[3,0,"CE-004"],[4,0,"CE-001"],[4,1,"CE-007"],[5,1,"CE-008"],[6,0,"CE-005"],[6,1,"CE-009"]]){
     const day=days[d],meal=plans[day]?.[SLOTS[i]];
     if(meal?.recipeId!==oldId)continue;
     meal.recipeId=TRIAL_WEEK[d][i];
     for(const key of Object.keys(checks)){
       if(key.startsWith(day+"|")||["week","trip1","trip2"].some(scope=>key.startsWith(start+"-"+scope+"|")))delete checks[key];
     }
   }
 }
 if(Number(x.version||1)<4){
   for(const [day,plan] of Object.entries(trialWeekPlans(JAN_START,people))){
     for(const slot of SLOTS)if(plans[day]?.[slot])plan[slot].diners=plans[day][slot].diners;
     plans[day]=plan;
   }
   for(const key of Object.keys(checks))if(weeklyDays(JAN_START).some(day=>key.startsWith(day+"|"))||key.startsWith(JAN_START+"-"))delete checks[key];
 }
 if(Number(x.version)===4){
   // Keep saved swaps, diners and unrelated shopping checks.
   const changed=new Set("oats yoghurt walnuts bread rice courgette carrots lentils feta mushrooms oil orange tofu potatoes romaine eggs cottage-cheese salmon aubergine parmesan".split(" "));
   for(const key of Object.keys(checks)){
     const [scope,id]=key.split("|");
     if(changed.has(id)&&(weeklyDays(JAN_START).includes(scope)||scope.startsWith(JAN_START+"-")))delete checks[key];
   }
 }
 return {version:5,people,plans,reviews,checks,pantry,productChoices};
}
function loadState(){try{const raw=localStorage.getItem(STORE);if(!raw)return defaultState();const old=JSON.parse(raw),saved=cleanState(old);if(Number(old.version||1)<2){const start=weekStart(today());for(const [day,candidate] of Object.entries(trialWeekPlans(start,saved.people))){const existing=saved.plans[day]||{};if(SLOTS.some(slot=>!existing[slot])){saved.plans[day]={...candidate,...existing};for(const key of Object.keys(saved.checks))if(key.startsWith(day+"|")||["week","trip1","trip2"].some(s=>key.startsWith(start+"-"+s+"|")))delete saved.checks[key];}}}return saved;}catch{return defaultState();}}
let state=loadState();
function persist(){try{localStorage.setItem(STORE,JSON.stringify(state));return true;}catch{return false;}}
function planAt(day){return state.plans[day]||{}}
function mealAt(day,slot){return planAt(day)[slot]}
function invalidateShopping(day){if(!day){state.checks={};return;}const week=weekStart(day);for(const k of Object.keys(state.checks))if(k.startsWith(day+"|")||["week","trip1","trip2"].some(s=>k.startsWith(week+"-"+s+"|")))delete state.checks[k];}
function applyTrialWeek(start,replace=false){let changed=0;for(const [day,candidate] of Object.entries(trialWeekPlans(start,state.people))){const old=planAt(day),next={...old};let dayChanged=false;for(const slot of SLOTS){if(!old[slot]||replace){next[slot]={...candidate[slot],diners:old[slot]?.diners?.length?old[slot].diners:candidate[slot].diners};if(old[slot]?.recipeId!==next[slot].recipeId){changed++;dayChanged=true;}}}state.plans[day]=next;if(dayChanged)invalidateShopping(day);}return changed;}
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
function recipeStatus(id){return state.reviews[id]?.accepted?"Accepted":state.reviews[id]?.rejected?"Rejected":"Candidate"}
function recipeDecisions(){
 return Object.fromEntries(RECIPES.map(({id})=>[id,recipeStatus(id).toLowerCase()]));
}
function acceptedCount(){return RECIPES.filter(r=>state.reviews[r.id]?.accepted).length}
function shoppingItems(days){const map=new Map();
 for(const day of days){for(const slot of SLOTS){const m=mealAt(day,slot);if(!m)continue;const r=getRecipe(m.recipeId);if(!r)continue;for(const it of scaledIngredients(r,peopleFor(m))){
   if(OMIT_SHOP.has(it.id))continue;
   const key=it.id+"|"+it.unit;const old=map.get(key);
   if(old){if(old.amount!=null&&it.amount!=null)old.amount+=it.amount;}
   else map.set(key,{...it,key});
 }}}
 return [...map.values()].sort((a,b)=>GROUPS.indexOf(a.group)-GROUPS.indexOf(b.group)||a.name.localeCompare(b.name));
}
function weeklyDays(start){return Array.from({length:7},(_,i)=>offsetDate(start,i))}
function shoppingForScope(start,day,scope){
 const week=weeklyDays(start),days=scope==="day"?[day]:scope==="trip1"?week.slice(0,3):scope==="trip2"?week.slice(3):week;
 let items=shoppingItems(days);
 if(scope==="trip1")items=[...items.filter(i=>!BUY_ONCE.has(i.id)),...shoppingItems(week).filter(i=>BUY_ONCE.has(i.id))];
 if(scope==="trip2")items=items.filter(i=>!BUY_ONCE.has(i.id));
 return {days,scope:scope==="day"?day:start+"-"+scope,items};
}
function productOptions(item,store="all"){return (PRODUCT_CATALOG[item.id]||[]).filter(p=>(store==="all"||p.store===store)&&p.unit===item.unit&&item.amount!=null);}
function packCount(item,p){return Math.ceil(Math.max(0,item.amount)/p.size-1e-9);}
function selectedProduct(item,store="all"){const options=productOptions(item,store);if(!options.length)return null;return options.find(p=>state.productChoices[item.id]===p.url)||options.slice().sort((a,b)=>(packCount(item,a)*a.size-item.amount)-(packCount(item,b)*b.size-item.amount)||packCount(item,a)-packCount(item,b))[0];}
const plannedCount=start=>weeklyDays(start).reduce((n,d)=>n+SLOTS.filter(s=>mealAt(d,s)).length,0);
let ui={view:"today",day:today(),week:weekStart(today()),recipeId:null,context:null,returnView:"today",previewCount:3,step:0,filter:"accepted",query:"",shopScope:"day",shopMode:"ingredients",shopStore:"all",hideChecked:false,reviewRating:0,timer:null};
function activeRecipe(){return getRecipe(ui.recipeId)}
function activePeople(){return ui.context?peopleFor(mealAt(ui.context.day,ui.context.slot)):null}
function activeCount(){return ui.context?activePeople().length:ui.previewCount}
function chooseRecipe(id,context=null){ui.returnView=ui.view;ui.recipeId=id;ui.context=context;ui.previewCount=state.people.length;ui.view="recipe";ui.step=0;ui.timer=null;}
const timerSeconds=()=>ui.timer?Math.max(0,Math.ceil(ui.timer.running?(ui.timer.deadline-Date.now())/1000:ui.timer.remaining)):0;
persist();
