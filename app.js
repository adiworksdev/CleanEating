"use strict";
const root=document.getElementById("app"),nav=document.getElementById("nav"),modal=document.getElementById("modal"),toastEl=document.getElementById("toast");
let toastTimer;
function notify(msg){toastEl.textContent=msg;toastEl.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove("show"),2400)}
function render(goTop=false){root.innerHTML=renderView();nav.innerHTML=navMarkup();if(goTop)window.scrollTo({top:0,behavior:"instant"});}
function save(){if(!persist())notify("Local storage unavailable; export a backup to keep changes.")}
function showModal(html){modal.innerHTML=html;if(!modal.open)modal.showModal()}
function closeModal(){if(modal.open)modal.close()}
function navTo(view){if(view==="cookbook"){ui.filter="accepted";ui.query=""}closeModal();ui.timer=null;if(view==="today"){ui.day=today();ui.week=weekStart(ui.day)}if(view==="week"){ui.week=weekStart(ui.day)}if(view==="shopping"){ui.shopScope="day";}ui.view=view;render(true)}
function addTrial(day){if(!validDate(day))return;state.plans[day]=trialPlan(state.people,weeklyDays(weekStart(day)).indexOf(day),weekStart(day));invalidateShopping(day);save();ui.day=day;ui.week=weekStart(day);render();notify("Trial menu added")}
function setTimerRunning(){const step=activeRecipe()?.steps[ui.step];if(!step?.minutes)return;let remaining=ui.timer?timerSeconds():step.minutes*60;if(remaining<=0)remaining=step.minutes*60;ui.timer={remaining,deadline:Date.now()+remaining*1000,running:true};render()}
function pauseTimer(){if(ui.timer){ui.timer.remaining=timerSeconds();ui.timer.running=false;render()}}
function resetTimer(){ui.timer=null;render()}
function showReview(id){if(getRecipe(id))showModal(reviewModal(id))}
function shoppingText(){const {items,scope}=shoppingScope(),needed=items.filter(i=>!state.pantry[i.id]&&(!ui.hideChecked||!state.checks[scope+"|"+i.key])),product=ui.shopMode==="products",key=i=>product?(selectedProduct(i,ui.shopStore)?.store||"Choose in store"):STAPLES.has(i.id)?"Check pantry":i.group,groups=[...new Set(needed.map(key))];return "CleanEating shopping list\n"+groups.map(g=>g+"\n"+needed.filter(i=>key(i)===g).map(i=>{const p=product?selectedProduct(i,ui.shopStore):null;return "- "+i.name+": "+qty(i.amount,i.unit)+(p?" | "+p.name+" ("+(p.variable?p.pack:packCount(i,p)+" × "+p.pack)+")":"");}).join("\n")).join("\n\n")}
async function copyText(str){try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(str)}else{const t=document.createElement("textarea");t.value=str;t.style.position="fixed";t.style.left="-9999px";document.body.appendChild(t);t.select();const ok=document.execCommand("copy");t.remove();if(!ok)throw new Error("Copy unavailable")}notify("Shopping list copied")}catch{notify("Copy unavailable in this browser")}}
function downloadJSON(data,filename){const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function exportBackup(){downloadJSON(state,"CleanEating-backup-"+today()+".json");notify("Backup exported — keep it private")}
async function importBackup(file){if(!file)return;try{if(file.size>2e6)throw new Error("Backup exceeds 2 MB");const x=cleanState(JSON.parse(await file.text()));if(!confirm("Replace all current local profiles, plans and reviews with this backup?"))return;state=x;save();ui.day=today();ui.week=weekStart(ui.day);render(true);notify("Backup imported");}catch(e){notify("Cannot import: "+(e.message||"invalid file"));}}
function removePerson(id){if(state.people.length<=1)return;if(!confirm("Remove this diner and their attendance from your local plans?"))return;state.people=state.people.filter(p=>p.id!==id);for(const plan of Object.values(state.plans))for(const slot of SLOTS){if(!plan[slot])continue;plan[slot].diners=plan[slot].diners.filter(x=>x!==id);if(!plan[slot].diners.length)delete plan[slot];}invalidateShopping();save();render();notify("Diner removed")}
document.addEventListener("click",e=>{
 const b=e.target.closest("button[data-action]");if(!b)return;e.preventDefault();const d=b.dataset;
 switch(d.action){
 case "nutrition-person":ui.nutritionPerson=d.id;render();break;
 case "nav":navTo(d.view);break;
 case "open-recipe":if(getRecipe(d.id)){const context=d.day&&d.slot&&mealAt(d.day,d.slot)?{day:d.day,slot:d.slot}:null;chooseRecipe(d.id,context);render(true)}break;
 case "back-recipe":ui.timer=null;ui.view=ui.returnView;render(true);break;
 case "set-trial":if(Object.keys(planAt(d.day)).length&&!confirm("Replace this day's menu with the three candidate dishes?"))return;addTrial(d.day);break;
 case "apply-week":{if(!validDate(d.start))return;const replace=d.replace==="yes";if(replace&&plannedCount(d.start)&&!confirm("Replace the week's meal choices with the 21 trial meals? Existing diner selections and feedback will be preserved."))return;const n=applyTrialWeek(d.start,replace);save();render();notify(n?`${n} meals updated`:"Week already planned");break;}
 case "swap-meal":if(validDate(d.day)&&SLOTS.includes(d.slot))showModal(swapMealModal(d.day,d.slot));break;
 case "set-meal":{const r=getRecipe(d.id);if(!validDate(d.day)||!r||r.slot!==d.slot)return;const plan=planAt(d.day),old=plan[d.slot];state.plans[d.day]={...plan,[d.slot]:{recipeId:r.id,diners:old?.diners?.length?old.diners:state.people.map(p=>p.id)}};if(old?.recipeId!==r.id)invalidateShopping(d.day);save();closeModal();render();notify("Meal updated");break;}
 case "clear-day":if(confirm("Clear this day's planned meals?")){delete state.plans[d.day];invalidateShopping(d.day);save();render();notify("Day cleared")}break;
 case "view-day":ui.day=d.day;ui.view="today";render(true);break;
 case "week-offset":ui.week=offsetDate(ui.week,Number(d.delta));ui.day=ui.week;render();break;
 case "choose-day":ui.day=d.day;render();break;
 case "weekly-shop":ui.week=d.start;ui.shopScope="week";ui.view="shopping";render(true);break;
 case "shop-scope":ui.shopScope=d.scope;render();break;
 case "shop-mode":ui.shopMode=d.mode;render();break;
 case "edit-diners":showModal(dinerModal(d.day,d.slot));break;
 case "close-modal":closeModal();break;
 case "servings":ui.previewCount=Math.min(8,Math.max(1,ui.previewCount+Number(d.delta)));render();break;
 case "start-cook":ui.step=0;ui.timer=null;ui.view="cook";render(true);break;
 case "stop-cook":ui.timer=null;ui.view="recipe";render(true);break;
 case "cook-step":ui.step=Math.min(activeRecipe().steps.length-1,Math.max(0,ui.step+Number(d.delta)));ui.timer=null;render(true);break;
 case "finish-cook":ui.timer=null;ui.view="recipe";render(true);showReview(ui.recipeId);break;
 case "start-timer":setTimerRunning();break;
 case "pause-timer":pauseTimer();break;
 case "reset-timer":resetTimer();break;
 case "filter":ui.filter=d.filter;render();break;
 case "review":showReview(d.id);break;
 case "rate":ui.reviewRating=Number(d.rating);modal.querySelectorAll(".star").forEach(st=>{st.classList.toggle("on",Number(st.dataset.rating)<=ui.reviewRating);st.setAttribute("aria-pressed",Number(st.dataset.rating)===ui.reviewRating)});break;
 case "reset-shopping":{const {scope}=shoppingScope();Object.keys(state.checks).forEach(k=>{if(k.startsWith(scope+"|"))delete state.checks[k]});save();render();notify("Checklist reset");break}
 case "copy-shopping":copyText(shoppingText());break;
 case "add-person":if(state.people.length>=8){notify("Maximum 8 diners in this prototype");break}state.people.push({id:uid(),name:"Diner "+(state.people.length+1),factor:1,notes:""});save();render();notify("Diner added");break;
 case "remove-person":removePerson(d.id);break;
 case "export-decisions":downloadJSON(recipeDecisions(),"CleanEating-decisions.json");notify("Recipe decisions exported");break;
 case "export":exportBackup();break;
 case "import":document.getElementById("import-file")?.click();break;
 case "reset-all":if(confirm("Delete profiles, meal plans, feedback and checklists from this device? Export a backup first if you need one.")){state=defaultState();save();ui.day=today();ui.week=weekStart(ui.day);render();notify("Local data reset")}break;
 }
});
document.addEventListener("submit",e=>{
 const f=e.target;if(!(f instanceof HTMLFormElement))return;e.preventDefault();const form=new FormData(f);
 if(f.id==="diner-form"){const m=mealAt(f.dataset.day,f.dataset.slot);if(!m)return;const diners=form.getAll("diner").filter(x=>state.people.some(p=>p.id===x));if(!diners.length){notify("Select at least one diner");return}if(m.diners.join("|")!==diners.join("|"))invalidateShopping(f.dataset.day);m.diners=diners;save();closeModal();render();notify("Recipe quantities updated")}
 else if(f.id==="review-form"){const id=f.dataset.id;const decision=form.get("decision");if(!getRecipe(id)||!["accepted","rejected"].includes(decision))return;state.reviews[id]={rating:ui.reviewRating,notes:String(form.get("notes")||"").slice(0,1000),accepted:decision==="accepted",rejected:decision==="rejected",date:today()};save();closeModal();render();notify(state.reviews[id].accepted?"Added to accepted recipes":"Rejected. Export decisions before the next release.")}
 else if(f.dataset.profile){const p=state.people.find(x=>x.id===f.dataset.profile);if(p){p.name=String(form.get("name")||"Diner").trim().slice(0,48)||"Diner";const factor=Math.max(.5,Math.min(2,Number(form.get("factor"))||1));if(p.factor!==factor)invalidateShopping();p.factor=factor;p.notes=String(form.get("notes")||"").slice(0,500);save();render();notify("Profile saved")}}
});
document.addEventListener("change",e=>{const el=e.target;if(el.dataset?.action==="check-shop"){const k=el.dataset.scope+"|"+el.dataset.key;el.checked?state.checks[k]=true:delete state.checks[k];if(STAPLES.has(el.dataset.key.split("|")[0]))ui.pantryOpen=true;save();render()}else if(el.dataset?.action==="pantry-stock"){if(STAPLES.has(el.dataset.id)){el.checked?state.pantry[el.dataset.id]=true:delete state.pantry[el.dataset.id];ui.pantryOpen=true;save();render()}}else if(el.dataset?.action==="shop-store"){if(el.value==="all"||STORES.includes(el.value)){ui.shopStore=el.value;render()}}else if(el.dataset?.action==="choose-product"){const options=PRODUCT_CATALOG[el.dataset.id]||[];if(options.some(p=>p.url===el.value)){state.productChoices[el.dataset.id]=el.value;if(STAPLES.has(el.dataset.id))ui.pantryOpen=true;save();render()}}else if(el.dataset?.action==="hide-checked"){ui.hideChecked=el.checked;render()}else if(el.id==="import-file"){importBackup(el.files?.[0]);el.value=""}});
document.addEventListener("input",e=>{if(e.target.id==="recipe-search"){ui.query=e.target.value;const list=document.getElementById("cookbook-list");if(list)list.innerHTML=cookbookList()}});
modal.addEventListener("click",e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}});
setInterval(()=>{if(ui.view!=="cook"||!ui.timer?.running)return;const rem=timerSeconds(),el=document.getElementById("timer-display");if(el)el.textContent=formatTime(rem);if(rem<=0){ui.timer.running=false;ui.timer.remaining=0;render();notify("Step timer finished");}},250);
render();
if("serviceWorker" in navigator&&location.protocol!=="file:")navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).then(reg=>reg.update().catch(()=>{})).catch(e=>console.warn("Offline setup unavailable",e.message));
