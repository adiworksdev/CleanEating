"use strict";
const ICONS={
 home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v6H4a1 1 0 0 1-1-1z"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 11h18M8 15h2m4 0h2m-8 3h2"/>',
 book:'<path d="M4 5c3-1 5-.7 8 1v15c-3-1.6-5-2-8-1V5Zm16 0c-3-1-5-.7-8 1v15c3-1.6 5-2 8-1V5Z"/>',
 basket:'<path d="M3 9h18l-2 11H5L3 9Z"/><path d="M7 9 10 3m7 6-3-6M9 13v3m6-3v3"/>',
 users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.3a3 3 0 0 1 0 5.7M21 20v-1a5 5 0 0 0-4-4.9"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
 left:'<path d="m15 18-6-6 6-6"/>',
 right:'<path d="m9 18 6-6-6-6"/>',
 back:'<path d="M19 12H5m6-6-6 6 6 6"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 minus:'<path d="M5 12h14"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.5 1.5m11.2 11.2 1.5 1.5m0-14.2-1.5 1.5M6.4 17.6l-1.5 1.5"/>',
 lunch:'<circle cx="12" cy="12" r="6"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.5 1.5m12.6 12.6 1.5 1.5m0-15-1.5 1.5M5.7 18.3l-1.5 1.5"/>',
 moon:'<path d="M20 15.2A9 9 0 0 1 8.8 4 9 9 0 1 0 20 15.2Z"/>',
 search:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
 chef:'<path d="M7 14a4 4 0 1 1 1-7.9 4 4 0 0 1 8 0 4 4 0 1 1 1 7.9v5H7zM7 17h10"/>',
 protein:'<path d="M3 9h3v6H3zm15 0h3v6h-3zM6 12h12m-9-5v10m6-10v10"/>',
 spark:'<path d="M12 2 9.5 9.5 2 12l7.5 2.5L12 22l2.5-7.5L22 12l-7.5-2.5z"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
 upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5"/>',
 play:'<path d="m8 5 12 7-12 7z"/>',
 pause:'<path d="M9 5v14m6-14v14"/>',
 reset:'<path d="M3 12a9 9 0 1 1 3 7m-3-7V5m0 7h7"/>',
 heart:'<path d="M12 20 4.5 12.6A5 5 0 0 1 12 6a5 5 0 0 1 7.5 6.6z"/>'
};
const icon=(name)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(ICONS[name]||ICONS.arrow)+'</svg>';
const action=(name,attrs={})=>'data-action="'+esc(name)+'" '+Object.entries(attrs).map(([k,v])=>'data-'+k+'="'+esc(v)+'"').join(" ");
function btn(label,actionName,attrs={},cls="button",ico=""){return '<button class="'+cls+'" '+action(actionName,attrs)+'>'+ (ico?icon(ico):"")+esc(label)+'</button>';}
const iconBtn=(label,actionName,attrs,ico,cls="icon-button")=>'<button class="'+cls+'" aria-label="'+esc(label)+'" '+action(actionName,attrs)+'>'+icon(ico)+'</button>';
const stat=(ico,label)=>'<span class="stat">'+icon(ico)+esc(label)+'</span>';
const meta=(ico,label)=>'<span class="meta-chip">'+icon(ico)+esc(label)+'</span>';
function statusPill(id){const s=recipeStatus(id);return '<span class="pill '+(s==="Accepted"?"accepted":"candidate")+'"><span class="dot"></span>'+s+'</span>'}
function mealTile(id){
 const index=Number(id.slice(3))-1;
 if(!Number.isInteger(index)||index<0||index>=42)return null;
 const revised=[24,27,30,33,34,38].indexOf(index+1);
 if(revised>=0)return {x:revised%3,y:Math.floor(revised/3),rows:2,file:"jan-revised.jpg"};
 if(index>=21)return {x:index%3,y:Math.floor((index>=33?index-33:index-21)/3),rows:index>=33?3:4,file:index>=33?"jan1.jpg":"jan0.jpg"};
 const extra=index>=15;
 return {x:index%3,y:Math.floor((extra?index-15:index)/3),rows:extra?2:5,file:extra?"extra.jpg":"week.jpg"};
}
function photo(r,label=null,attrs=null){
 const tag=attrs?"button":"div", tile=mealTile(r.id);
 const mealIcon=r.slot==="breakfast"?"sun":r.slot==="lunch"?"lunch":"moon";
 const props=attrs?action("open-recipe",attrs)+' aria-label="View '+esc(r.title)+'"':tile?'role="img" aria-label="Illustration of '+esc(r.title)+'"':'aria-hidden="true"';
 // Inset the square crop slightly to hide seams between adjacent meals.
 const image=tile?'<svg class="dish-photo" aria-hidden="true" viewBox="'+(tile.x*100+1)+' '+(tile.y*100+1)+' 98 98" preserveAspectRatio="xMidYMid slice"><image href="./assets/'+tile.file+'" width="300" height="'+(tile.rows*100)+'" preserveAspectRatio="none"/></svg>':'<div class="meal-illustration">'+icon("chef")+'</div>';
 return '<'+tag+' class="photo '+r.slot+(tile?'':' photo-pending')+'" '+props+'>'+image+(label?'<span class="photo-label">'+icon(mealIcon)+esc(label)+'</span>':"")+'</'+tag+'>';
}
function heading(title,sub="",eyebrow="",right=""){return '<div class="page-heading"><div>'+(eyebrow?'<p class="eyebrow">'+icon("calendar")+esc(eyebrow)+'</p>':"")+'<h1 class="page-title">'+esc(title)+'</h1>'+(sub?'<p>'+esc(sub)+'</p>':"")+'</div>'+right+'</div>'}
function empty(title,sub,button=""){return '<div class="empty">'+icon("calendar")+'<h2>'+esc(title)+'</h2><p>'+esc(sub)+'</p>'+button+'</div>'}
function navMarkup(){return '<div class="nav-inner">'+[["today","home","Today"],["week","calendar","Plan"],["cookbook","book","Cookbook"],["shopping","basket","Shopping"],["family","users","Family"]].map(([view,ico,label])=>{let current=ui.view==="recipe"||ui.view==="cook"?ui.returnView:ui.view;return '<button class="nav-button '+(current===view?"active":"")+'" '+action("nav",{view})+(current===view?' aria-current="page"':'')+'>'+icon(ico)+'<span class="nav-label">'+label+'</span></button>';}).join("")+'</div>'}
function mealCard(r,context=null){
 const people=context?peopleFor(mealAt(context.day,context.slot)):null;
 const attrs={id:r.id,...(context?{day:context.day,slot:context.slot}:{})};
 return '<article class="meal-card">'+photo(r,titleCase(r.slot),attrs)+'<div class="card-body"><div class="meal-meta"><span>'+esc(r.cuisine)+'</span><span class="status" style="'+(recipeStatus(r.id)==="Accepted"?"color:#32683f":"")+'"><span class="dot"></span>'+recipeStatus(r.id)+'</span></div><button class="full-card-button" '+action("open-recipe",attrs)+'><h3>'+esc(r.title)+'</h3><p class="desc">'+esc(r.subtitle)+'</p></button><div class="card-footer">'+meta("clock",r.time+" min")+(people?meta("users",people.length+" diners"):meta("protein","~"+Math.round(Nutrition.serving(r).protein)+" g / serving"))+iconBtn("Open recipe","open-recipe",attrs,"arrow","arrow-button")+'</div></div></article>';
}
function todayView(){
 const d=ui.day,plan=planAt(d),meals=SLOTS.filter(s=>plan[s]&&getRecipe(plan[s].recipeId));
 const isToday=d===today();
 return heading(isToday?"What do we eat today?":"Your menu",isToday?"":"Shared meals for "+displayDate(d,{weekday:"long",day:"numeric",month:"long"}),displayDate(d),btn("Week","nav",{view:"week"},"secondary","calendar"))+
 (meals.length?'<div class="plan-summary"><div><strong>'+ (meals.every(s=>state.reviews[plan[s].recipeId]?.accepted)?"Favourite menu":"Trial menu")+'</strong><div class="summary-sub">'+icon("users")+state.people.length+' household members · '+meals.length+' meals</div></div>'+btn("Shopping list","nav",{view:"shopping"},"light-button","basket")+'</div><div class="meal-grid">'+meals.map(s=>mealCard(getRecipe(plan[s].recipeId),{day:d,slot:s})).join("")+'</div>':empty("No menu for this day","Start with the three candidate recipes from our first trial.",btn("Use trial menu","set-trial",{day:d},"button","plus")))+
 (meals.length?nutritionPanel(d):"")+'<div class="mini-status week-ready"><div><strong>7-day winter menu</strong><p>'+plannedCount(weekStart(d))+' of 21 meals planned · two shopping trips</p></div>'+btn("Plan week","nav",{view:"week"},"secondary","calendar")+'</div><div class="mini-status"><div><strong>Your family cookbook</strong><p>'+RECIPES.length+' recipes ready to explore. Accept them after testing.</p></div><button class="text-button count" '+action("nav",{view:"cookbook"})+'>'+acceptedCount()+' / 100 '+icon("right")+'</button></div>';
}
function recipeView(){
 const r=activeRecipe();if(!r)return empty("Recipe not found","Return to your cookbook.",btn("Cookbook","nav",{view:"cookbook"},"button"));
 const people=activePeople(),count=activeCount(),ings=scaledIngredients(r,people,count);
 const portion=nutritionPanel(null,r,people);
 const serveControl=ui.context?btn(count+" diners","edit-diners",ui.context,"secondary","users"):'<div class="stepper">'+iconBtn("Fewer servings","servings",{delta:-1},"minus")+'<b>'+count+'</b>'+iconBtn("More servings","servings",{delta:1},"plus")+'</div>';
 return '<button class="breadcrumb" '+action("back-recipe")+'>'+icon("back")+'Back to '+(ui.returnView==="cookbook"?"cookbook":"menu")+'</button>'+
 '<section class="recipe-hero">'+photo(r)+'<div class="recipe-hero-content">'+statusPill(r.id)+'<h1>'+esc(r.title)+'<br>'+esc(r.subtitle)+'</h1><p>'+esc(r.description)+'</p><div class="stats">'+stat("clock",r.time+" min total")+stat("chef",r.prep+" min prep")+stat("users",count+" "+(count===1?"serving":"servings"))+stat("protein","~"+Math.round(Nutrition.serving(r).protein)+" g protein / standard serving")+'</div><div class="action-row">'+btn("Start cooking","start-cook",{},"button","chef")+btn("Review","review",{id:r.id},"secondary","heart")+'</div></div></section>'+
 '<div class="recipe-columns"><div><section class="panel"><div class="serving-control"><strong>Ingredients</strong>'+serveControl+'</div><ul class="ingredients-list">'+ings.map(it=>'<li class="ingredient"><span class="ingredient-qty">'+esc(qty(it.amount,it.unit))+'</span><span>'+esc(it.name)+(it.note?'<small>'+esc(it.note)+'</small>':"")+'</span></li>').join("")+'</ul><div class="notice">'+esc(r.note)+'</div></section>'+portion+'</div>'+
 '<section class="panel"><h2>Preparation</h2><p>'+esc(r.equipment)+'</p><ol class="steps-list">'+r.steps.map((s,i)=>'<li class="step"><span class="step-no">'+(i+1)+'</span><div class="step-content"><strong>'+esc(s.title)+'</strong><p>'+esc(s.body)+'</p>'+(s.minutes?'<div class="step-time">'+icon("clock")+s.minutes+' min · approx.</div>':"")+'</div></li>').join("")+'</ol><div class="action-row">'+btn("Start cooking","start-cook",{},"button","chef")+'</div></section></div>';
}
function cookView(){
 const r=activeRecipe();if(!r)return empty("Choose a recipe","Open a recipe to start cooking.",btn("Cookbook","nav",{view:"cookbook"}));
 const i=ui.step,s=r.steps[i],last=i===r.steps.length-1,progress=r.steps.map((_,n)=>'<span class="'+(n<=i?"on":"")+'"></span>').join("");
 const seconds=ui.timer?timerSeconds():(s.minutes||0)*60;
 let timer=s.minutes?'<div class="timer"><div><span class="timer-label">Step timer</span><strong id="timer-display">'+formatTime(seconds)+'</strong></div><div class="timer-controls">'+btn(ui.timer?.running?"Pause":"Start",ui.timer?.running?"pause-timer":"start-timer",{},"button",ui.timer?.running?"pause":"play")+iconBtn("Reset timer","reset-timer",{},"reset")+'</div></div>':"";
 return '<button class="breadcrumb" '+action("stop-cook")+'>'+icon("back")+'Recipe details</button><div class="cook-card"><div class="cook-progress">'+progress+'</div><span class="cook-count">STEP '+(i+1)+' OF '+r.steps.length+'</span><h2>'+esc(s.title)+'</h2><p>'+esc(s.body)+'</p>'+timer+'<div class="cook-controls">'+(i?btn("Previous","cook-step",{delta:-1},"secondary","left"):"")+btn(last?"Finish & review":"Next step",last?"finish-cook":"cook-step",last?{}:{delta:1},"button",last?"check":"arrow")+'</div><div class="section-heading"><small>'+esc(r.title)+' · '+activeCount()+' servings</small>'+btn("Ingredients","stop-cook",{},"text-button")+'</div></div>';
}
function formatTime(s){return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
function weeklyMeal(id,day,slot){
 const recipe=getRecipe(id);
 const tile=mealTile(id);
 const position=tile ? tile.x*50+"% "+tile.y*100/(tile.rows-1)+"%;background-image:url(./assets/"+tile.file+");background-size:300% "+tile.rows*100+"%" : "";
 const thumb=tile ? '<span aria-hidden="true" class="week-thumb" style="background-position:'+position+'"></span>' : "";
 return '<button class="weekly-recipe" '+action("open-recipe",{id,day,slot})+'>'+thumb+'<span>'+esc(recipe.title)+'</span></button>';
}
function weekView(){
 const start=ui.week,days=weeklyDays(start),end=days[6],range=displayDate(start,{day:"numeric",month:"short"})+" – "+displayDate(end,{day:"numeric",month:"short",year:"numeric"});
 const selected=days.includes(ui.day)?ui.day:start,p=planAt(selected),count=plannedCount(start),has=SLOTS.some(s=>p[s]);
 return heading("Weekly plan","A variety of shared meals, with ingredients used across the week.")+'<div class="week-controls">'+iconBtn("Previous week","week-offset",{delta:-7},"left")+'<span>'+esc(range)+'</span>'+iconBtn("Next week","week-offset",{delta:7},"right")+'</div>'+
 '<div class="plan-summary"><div><strong>'+count+' / 21 meals planned</strong><div class="summary-sub">'+(start===JAN_START?'4–10 January · 21 lower-carb meals':'Winter menu · 21 meals')+'</div></div>'+btn("Shopping","weekly-shop",{start},"light-button","basket")+'</div><div class="action-row">'+(count<21?btn(count?"Fill missing meals":"Load winter week","apply-week",{start,replace:"no"},"button","calendar"):"")+btn("Use full trial week","apply-week",{start,replace:"yes"},"secondary","reset")+'</div>'+
 '<div class="week-strip">'+days.map(d=>'<button class="day-tile '+(d===selected?"selected":"")+'" '+action("choose-day",{day:d})+'><span>'+displayDate(d,{weekday:"short"})+'</span><b>'+displayDate(d,{day:"numeric"})+'</b>'+(Object.keys(planAt(d)).length?'<span class="day-dot"></span>':'<span style="height:5px"></span>')+'</button>').join("")+'</div><section class="panel"><div class="section-heading" style="margin-top:0"><h2>'+esc(displayDate(selected))+'</h2><small>'+(has?"Planned":"Not planned")+'</small></div>'+
 '<ul class="day-list">'+SLOTS.map(s=>'<li><span class="day-name">'+titleCase(s)+'</span>'+(p[s]?weeklyMeal(p[s].recipeId,selected,s)+iconBtn("Edit diners","edit-diners",{day:selected,slot:s},"users"):'<span class="muted">Not planned</span>')+iconBtn(p[s]?"Swap meal":"Choose meal","swap-meal",{day:selected,slot:s},"reset")+'</li>').join("")+'</ul><div class="action-row">'+(has?btn("View daily menu","view-day",{day:selected},"button","arrow")+btn("Clear day","clear-day",{day:selected},"secondary"):btn("Add trial menu","set-trial",{day:selected},"button","plus"))+'</div></section>'+nutritionPanel(selected)+'<div class="section-heading"><h2>Week at a glance</h2><small>Tap a meal to view its recipe</small></div><div class="week-overview">'+days.map(d=>'<article class="panel overview-day '+(d===selected?"selected":"")+'"><button class="overview-date" '+action("choose-day",{day:d})+'>'+esc(displayDate(d,{weekday:"long",day:"numeric",month:"short"}))+'</button>'+SLOTS.map(s=>{const m=mealAt(d,s);return '<div class="overview-meal"><span>'+titleCase(s)+'</span>'+(m?weeklyMeal(m.recipeId,d,s):'<span class="muted">—</span>')+'</div>';}).join("")+'</article>').join("")+'</div><div class="notice">These are trial recipes, not validated favourites or a medically tailored meal plan. Adjust for individual tolerance, appetite and medical guidance.</div><div class="action-row">'+btn("Weekly shopping list","weekly-shop",{start},"button","basket")+'</div>';
}
function cookbookList(){const q=ui.query.toLowerCase(),rs=RECIPES.filter(r=>recipeStatus(r.id).toLowerCase()===ui.filter&&[r.title,r.subtitle,r.slot,r.cuisine,...r.ingredients.map(i=>i[1])].join(" ").toLowerCase().includes(q));return rs.length?'<div class="meal-grid">'+rs.map(r=>mealCard(r)).join("")+'</div>':empty("No matching recipes","Try another filter or search term.");}
function cookbookView(){
 return heading("Cookbook","Test, rate and keep the meals you really enjoy.")+'<div class="mini-status" style="margin-top:0"><div><strong>Family favourites</strong><p>Recipes marked accepted after trying.</p></div><span class="count">'+acceptedCount()+' / 100</span></div><div class="search-box">'+icon("search")+'<input id="recipe-search" type="search" placeholder="Search recipes or ingredients" aria-label="Search recipes" value="'+esc(ui.query)+'"></div><div class="filters">'+[["accepted","Cookbook"],["candidate","Candidates"],["rejected","Rejected"]].map(([v,l])=>btn(l,"filter",{filter:v},"filter "+(ui.filter===v?"on":""))).join("")+'</div><div id="cookbook-list">'+cookbookList()+'</div>';
}
function shoppingScope(){return shoppingForScope(ui.week,ui.day,ui.shopScope);}
function shoppingRow(it,scope,idx,pantry=false){
 const checked=!!state.checks[scope+"|"+it.key],stock=!!state.pantry[it.id],id="shop-"+idx,p=ui.shopMode==="products"?selectedProduct(it,ui.shopStore):null,options=ui.shopMode==="products"?productOptions(it,ui.shopStore):[];
 const product=p?'<div class="product-match"><span class="store-badge">'+esc(p.store)+'</span><a href="'+esc(p.url)+'" target="_blank" rel="noopener noreferrer">'+esc(p.name)+'</a><small>'+esc(p.variable?'Variable weight · select at least '+qty(it.amount,it.unit):packCount(it,p)+' × '+p.pack+' · '+qty(packCount(it,p)*p.size-it.amount,it.unit)+' extra')+'</small>'+(options.length>1?'<select aria-label="Choose product for '+esc(it.name)+'" '+action("choose-product",{id:it.id})+'>'+options.map(op=>'<option value="'+esc(op.url)+'" '+(op.url===p.url?'selected':'')+'>'+esc(op.store+' — '+op.name+' ('+op.pack+')')+'</option>').join("")+'</select>':'')+'</div>':ui.shopMode==="products"?'<small class="unmatched">No verified pack match'+(ui.shopStore!=="all"?' at '+esc(ui.shopStore):'')+'; choose in store.</small>':'';
 return '<li class="shop-item shop-extended '+(checked||stock?"checked":"")+'"><div class="shop-line"><input id="'+id+'" type="checkbox" '+(checked||stock?'checked':'')+(stock?' disabled':'')+' '+action("check-shop",{key:it.key,scope})+'><label for="'+id+'"><span>'+esc(it.name)+'</span><span class="qty">'+esc(qty(it.amount,it.unit))+'</span></label></div>'+product+(pantry?'<label class="pantry-have"><input type="checkbox" '+(stock?'checked':'')+' '+action("pantry-stock",{id:it.id})+'>Already have enough</label>':'')+'</li>';
}
function shoppingView(){
 const {scope,days,items}=shoppingScope(),done=items.filter(i=>state.checks[scope+"|"+i.key]||state.pantry[i.id]).length,staples=items.filter(i=>STAPLES.has(i.id)),others=items.filter(i=>!STAPLES.has(i.id)),ready=staples.filter(i=>state.pantry[i.id]||state.checks[scope+"|"+i.key]).length;
 const shown=others.filter(i=>!ui.hideChecked||!state.checks[scope+"|"+i.key]),keyFor=i=>ui.shopMode==="products"?(selectedProduct(i,ui.shopStore)?.store||"Choose in store"):i.group,groups=ui.shopMode==="products"?[...STORES,"Choose in store"]:GROUPS;
 const period=ui.shopScope==="day"?displayDate(ui.day,{weekday:"short",day:"numeric",month:"short"}):displayDate(days[0],{weekday:"short",day:"numeric",month:"short"})+" – "+displayDate(days[days.length-1],{weekday:"short",day:"numeric",month:"short"});
 return heading("Shopping list","Quantities combined across planned meals and diners.")+'<div class="filters">'+[["day","Day"],["week","Week"],["trip1","Trip 1"],["trip2","Trip 2"]].map(([s,l])=>btn(l,"shop-scope",{scope:s},"filter "+(ui.shopScope===s?"on":""))).join("")+'</div><div class="shop-switch"><div class="filters">'+btn("Ingredients","shop-mode",{mode:"ingredients"},"filter "+(ui.shopMode==="ingredients"?"on":""))+btn("Store products","shop-mode",{mode:"products"},"filter "+(ui.shopMode==="products"?"on":""))+'</div>'+(ui.shopMode==="products"?'<label class="shop-store">Stores <select data-action="shop-store" aria-label="Choose supermarket">'+[["all","All supermarkets"],...STORES.map(s=>[s,s])].map(([v,l])=>'<option value="'+esc(v)+'" '+(ui.shopStore===v?'selected':'')+'>'+esc(l)+'</option>').join("")+'</select></label>':'')+'</div>'+
 '<section class="panel"><div class="shopping-summary"><div><h2 style="margin-bottom:4px">'+esc(period)+'</h2><small class="muted">'+done+' of '+items.length+' items ready · '+staples.length+' pantry staples</small></div>'+btn("Copy list","copy-shopping",{},"secondary","copy")+'</div><div class="progress-track"><span style="width:'+(items.length?Math.round(done/items.length*100):0)+'%"></span></div><label class="hide-checked"><input type="checkbox" data-action="hide-checked" '+(ui.hideChecked?'checked':'')+'>Hide checked items</label></section>'+
 (ui.shopScope.startsWith("trip")?'<div class="notice">'+(ui.shopScope==="trip1"?'First 3 days of fresh goods plus the full week of pantry, root vegetables and frozen/freezable items.':'Fresh goods for the final 4 days. Check remaining or frozen supplies from trip 1 before buying.')+' Buy fresh fish close to cooking; freeze meat and fish you will not use by their use-by date.</div>':'')+
 (ui.shopMode==="products"?'<div class="notice">Product and pack-size snapshot: '+esc(window.CE_PRODUCT_DATE||"not available")+'. No live prices or stock. Pack quantities round up; use extras later or freeze if suitable. Actual availability, weights and labels vary.</div>':'')+
 (items.length?'<div class="shop-grid">'+groups.filter(g=>shown.some(i=>keyFor(i)===g)).map((g,n)=>'<section class="panel"><h2>'+esc(g)+'</h2><ul class="shop-list">'+shown.filter(i=>keyFor(i)===g).map((it,i)=>shoppingRow(it,scope,'main-'+n+'-'+i)).join("")+'</ul></section>').join("")+'</div>'+(staples.length?'<details class="panel pantry-panel" '+(ui.pantryOpen?'open':'')+'><summary><strong>Pantry check</strong><span>'+ready+' / '+staples.length+' ready</span></summary><p>Mark staples you already have enough of. That applies to future lists until you uncheck them; check quantities before shopping.</p><ul class="shop-list">'+staples.map((it,i)=>shoppingRow(it,scope,'pantry-'+i,true)).join("")+'</ul></details>':'')+btn("Reset checked items","reset-shopping",{},"secondary","reset"):empty("Nothing to shop for","Plan meals first to generate your ingredient quantities.",btn("Weekly plan","nav",{view:"week"},"button","calendar")));
}
function familyView(){
 return heading("Your family","Profiles and preferences stay on this device.")+'<div class="profiles-grid">'+state.people.map((p,i)=>'<form class="panel" data-profile="'+esc(p.id)+'"><div class="profile-title"><span><span class="profile-avatar">'+esc(p.name.charAt(0).toUpperCase())+'</span>Diner '+(i+1)+'</span>'+(state.people.length>1?btn("Remove","remove-person",{id:p.id},"danger"):"")+'</div><div class="field"><label for="name-'+i+'">Name</label><input id="name-'+i+'" name="name" maxlength="48" value="'+esc(p.name)+'" required></div><div class="field"><label for="factor-'+i+'">Portion multiplier</label><select name="factor" id="factor-'+i+'">'+[.5,.75,1,1.25,1.5,1.75,2].map(n=>'<option value="'+n+'" '+(Math.abs(n-p.factor)<.01?"selected":"")+'>'+n+'× standard serving</option>').join("")+'</select><small>An editable starting portion, not a medical calculation.</small></div><div class="field"><label for="notes-'+i+'">Food preferences / private notes</label><textarea id="notes-'+i+'" maxlength="500" name="notes" placeholder="Optional">'+esc(p.notes)+'</textarea></div><button class="button block" type="submit">Save profile</button></form>').join("")+'</div><div class="action-row">'+btn("Add diner","add-person",{},"secondary","plus")+'</div><section class="panel"><h2>Recipe decisions</h2><p class="privacy-copy">Export before each deployment. Only recipe IDs and decisions are included. Rejected recipes will be excluded from the next release.</p>'+btn("Export recipe decisions","export-decisions",{},"secondary","download")+'</section><section class="panel"><h2>Private data</h2><p class="privacy-copy">The prototype stores profiles, meal plans, reviews and shopping checks in your browser. Local storage is not encrypted by the app. No family profiles are included in the published files. Notes are not yet evaluated for medical suitability. Keep backups private.</p><div class="action-row">'+btn("Export backup","export",{},"secondary","download")+btn("Import backup","import",{},"secondary","upload")+'<input id="import-file" class="hidden" type="file" accept=".json,application/json"></div>'+btn("Clear all local data","reset-all",{},"danger")+'</section>';
}
function dinerModal(day,slot){
 const m=mealAt(day,slot);if(!m)return;
 return '<div class="modal-head"><h2>Who is eating?</h2>'+iconBtn("Close","close-modal",{},"close")+'</div><p>'+titleCase(slot)+' · '+esc(displayDate(day))+'</p><form id="diner-form" data-day="'+esc(day)+'" data-slot="'+slot+'">'+state.people.map(p=>'<label class="checkline"><input type="checkbox" name="diner" value="'+esc(p.id)+'" '+(m.diners.includes(p.id)?"checked":"")+'><span>'+esc(p.name)+'</span><span class="right">'+p.factor+'× portion</span></label>').join("")+'<div class="action-row"><button type="submit" class="button block">Update quantities</button></div></form>';
}
function swapMealModal(day,slot){const current=mealAt(day,slot)?.recipeId;return '<div class="modal-head"><h2>Choose '+esc(slot)+'</h2>'+iconBtn("Close","close-modal",{},"close")+'</div><p>'+esc(displayDate(day))+'</p><div class="swap-options">'+RECIPES.filter(r=>r.slot===slot).map(r=>'<button class="swap-option" '+action("set-meal",{day,slot,id:r.id})+'><span><strong>'+esc(r.title)+'</strong><small>'+esc(r.subtitle)+'</small></span><span>'+esc(r.id===current?'Current':r.time+' min')+'</span></button>').join("")+'</div>'}
function reviewModal(id){
 const r=getRecipe(id),rev=state.reviews[id]||{rating:0,notes:"",accepted:false};ui.reviewRating=rev.rating;
 return '<div class="modal-head"><h2>Recipe feedback</h2>'+iconBtn("Close","close-modal",{},"close")+'</div><p>'+esc(r.title)+'</p><form id="review-form" data-id="'+esc(id)+'"><div class="field"><label>Taste rating</label><div class="stars">'+[1,2,3,4,5].map(n=>'<button type="button" class="star '+(rev.rating>=n?"on":"")+'" aria-label="Rate '+n+' of 5" aria-pressed="'+(rev.rating===n)+'" '+action("rate",{rating:n})+'>★</button>').join("")+'</div></div><div class="field"><label for="review-notes">Taste, tolerance, effort or changes</label><textarea id="review-notes" maxlength="1000" name="notes" placeholder="What did the family think?">'+esc(rev.notes)+'</textarea></div><fieldset class="field"><legend>After trying this recipe</legend><label class="checkline"><input type="radio" name="decision" required value="accepted" '+(rev.accepted?"checked":"")+'>Keep in Cookbook</label><label class="checkline"><input type="radio" name="decision" required value="rejected" '+(rev.rejected?"checked":"")+'>Reject for the next release</label></fieldset><button class="button block" type="submit" style="margin-top:16px">Save feedback</button></form>';
}
function renderView(){const views={today:todayView,week:weekView,cookbook:cookbookView,shopping:shoppingView,family:familyView,recipe:recipeView,cook:cookView};return (views[ui.view]||todayView)();}
function nutritionGrid(value){
 const metrics=[["kcal","Calories"],["protein","Protein"],["fat","Fat"],["carbs","EU carbs"],["fibre","Fibre"],["total","Carbs incl. fibre"]];
 return '<dl class="nut-grid">'+metrics.map(([key,label])=>'<div><dt>'+label+'</dt><dd>'+(key==="kcal"?Math.round(value[key])+' kcal':value[key].toFixed(1)+' g')+'</dd></div>').join("")+'</dl>';
}
function nutritionPanel(day,recipe=null,attendees=null){
 const people=recipe?attendees:state.people;
 const options=people||[{id:"standard",name:"Standard serving",factor:1}];
 const person=options.find(p=>p.id===ui.nutritionPerson)||options[0];
 const rows=recipe?[{label:recipe.title,value:Nutrition.serving(recipe,person.factor)}]:
   SLOTS.flatMap(slot=>{
     const meal=mealAt(day,slot);
     if(!meal?.diners.includes(person.id))return [];
     const r=getRecipe(meal.recipeId);
     return [{label:titleCase(slot)+" · "+r.title,value:Nutrition.serving(r,person.factor)}];
   });
 const totals=Nutrition.sum(rows.map(row=>row.value));
 const tabs=options.length>1?'<div class="nut-people" role="group" aria-label="Nutrition by person">'+options.map(p=>'<button '+action("nutrition-person",{id:p.id})+' aria-pressed="'+(person.id===p.id)+'">'+esc(p.name)+'</button>').join("")+'</div>':"";
 const portions=people?esc(person.name)+" · "+person.factor+"× portion":"One standard serving";
 const detail=recipe?"":rows.map(row=>'<details class="nut-meal"><summary>'+esc(row.label)+'<b>'+Math.round(row.value.kcal)+' kcal</b></summary>'+nutritionGrid(row.value)+'</details>').join("");
 return '<section class="panel nut-panel"><h2>'+(recipe?"Meal nutrition":"Daily nutrition")+'</h2>'+tabs+'<p class="nut-note">'+portions+(recipe?"":" · "+rows.length+" of 3 meals")+'</p>'+(rows.length?nutritionGrid(totals)+detail:'<p>No meals scheduled for this person.</p>')+'<p class="nut-note">Estimated from recipe ingredients. EU carbs exclude fibre. Portion settings are in Family. Counted items such as eggs stay fixed per diner.</p></section>';
}
 
