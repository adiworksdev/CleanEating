"use strict";
// Per 100 g edible weight: kcal, protein, fat, available carbs, fibre.
// Optional final columns: recipe unit and grams/unit. Sources in README.md.
const Nutrition=(()=>{
const table={
  "eggs":[149,13,10.7,0.3,0,"pc",50],
  "cottage-cheese":[97,13,4.3,1.5,0],
  "spinach":[17,2.8,0,0.1,3],
  "bread":[248,8.4,2.4,44.4,7],
  "oil":[892,0.2,99,0,0,"tbsp",13.5],
  "paprika":[316,14.1,12.9,18.3,35,"tsp",2.3],
  "cumin":[428,17.8,22.3,33.7,11,"tsp",2.1],
  "chives":[26,2.7,0.4,1.3,3,"bunch",20],
  "lemon":[8,0.3,0,1.6,0.1,"pc",40],
  "mandarins":[40,0.9,0.2,8.1,1,"pc",80],
  "rice":[343,7.8,0.7,75.9,1],
  "carrots":[25,0,0,5.3,2],
  "beans":[27,1.7,0.1,3.4,3],
  "cornflour":[355,0,0,88.8,0,"tbsp",8],
  "peanut":[621,22.8,51.8,13.1,5],
  "soy":[84,3,0,17.9,0,"tbsp",16],
  "lime":[17,0.7,0.2,1.7,3,"pc",30],
  "ginger":[50,1.8,0.8,8.1,2],
  "sesame":[898,0.2,99.7,0,0,"tsp",4.5],
  "kiwi":[51,0.9,0.7,8.6,3,"pc",75],
  "salmon":[223,19.9,15.9,0,0],
  "potatoes":[80,1.9,0.1,17.1,2],
  "witlof":[13,1,0.1,1,2],
  "orange":[41,0.9,0.1,8.2,2,"pc",130],
  "dill":[48,3.5,1.1,4.9,2,"bunch",20],
  "thyme":[107,5.6,1.7,10.4,14,"bunch",20],
  "chicken":[111,23,2.1,0,0],
  "tuna":[105,24.1,1,0,0],
  "thigh":[147,18,8.3,0,0],
  "broccoli":[26,2.9,0,2.2,3],
  "beef":[123,20.7,4.5,0,0],
  "whitefish":[79,17.7,0.9,0,0],
  "pork":[124,23,3.5,0.2,0],
  "cinnamon":[246,4,1.2,28.1,53,"tsp",2.6],
  "walnuts":[680,14.1,66.5,2.8,7],
  "cucumber":[9,0.8,0,1.3,0.4],
  "courgette":[17,1.3,0.1,2.2,1],
  "mushrooms":[17,2.3,0.1,0.1,4],
  "feta":[260,18.1,20.8,0.2,0],
  "romaine":[15,1.2,0,1.4,3],
  "peppers":[26,0.8,0.2,4.2,2,"pc",160],
  "parmesan":[414,31.1,32.2,0,0],
  "turmeric":[291,9.7,3.3,44.4,23,"tsp",3],
  "tomatoes":[17,0.6,0.2,2.5,1],
  "aubergine":[26,0.9,0.1,2.5,6],
  "cocoa":[379,22.5,21.9,11,24],
  "lentils":[89,6.3,0.5,13,3.8],
  "passata":[33,1.7,0.4,5,1.5],
  "tofu":[93,10,5.2,0.9,1.5],
  "oats":[375,14,7,59,10],
  "yoghurt":[60,10,0,4,0],
  "mustard":[151,7,11,3.5,2,"tbsp",15],
  "berries":[38.33,0.4,0.3,7,3.33]
};
const keys=["kcal","protein","fat","carbs","fibre","total"];
function sum(rows){
 return Object.fromEntries(keys.map(key=>[key,rows.reduce((n,r)=>n+r[key],0)]));
}
function serving(recipe,factor=1){
 if(!Number.isFinite(factor)||factor<=0||!Number.isFinite(recipe.servings)||recipe.servings<=0||!recipe.ingredients?.length)throw Error("Invalid portions for "+recipe.id);
 const rows=recipe.ingredients.map(([id,,amount,unit,,,fixed])=>{
   if(amount===null&&["water","seasoning","herbs","chilli"].includes(id))return sum([]);
   const entry=table[id];
   if(!Array.isArray(entry)||!Number.isFinite(amount)||amount<=0)throw Error(recipe.id+" missing nutrition or quantity for "+id);
   const [energy,protein,fat,carbs,fibre,measure="g",weight=1]=entry;
   if(measure!==unit||![energy,protein,fat,carbs,fibre,weight].every(v=>Number.isFinite(v)&&v>=0)||weight===0)throw Error(recipe.id+" invalid nutrition or unit for "+id);
   const grams=weight*amount*(fixed?1:factor)/recipe.servings;
   return Object.fromEntries([energy,protein,fat,carbs,fibre,carbs+fibre].map((value,i)=>[keys[i],value*grams/100]));
 });
 const result=sum(rows);
 if(!keys.every(k=>Number.isFinite(result[k]))||result.kcal<=0)throw Error("Invalid nutrition for "+recipe.id);
 return result;
}
function validate(data){
 const recipes=new Map(data.CE_RECIPES.map(r=>[r.id,r]));
 for(const r of recipes.values())for(const multiplier of [0.5,1,2])serving(r,multiplier);
 const weeks=Object.keys(data).filter(k=>k.endsWith("_WEEK"));
 if(!weeks.length)throw Error("Missing menus");
 return weeks.map(key=>{
   if(data[key].length!==7)throw Error(key+" requires seven days");
   const days=data[key].map(row=>{
     if(row.length!==3)throw Error("Missing meal in "+key);
     return sum(row.map((id,i)=>{
       const recipe=recipes.get(id);
       if(recipe?.slot!==["breakfast","lunch","dinner"][i])throw Error("Invalid slot "+id);
       return serving(recipe);
     }));
   });
   return {key,days};
 });
}
return {serving,sum,validate};
})();
if(typeof module!=="undefined")module.exports=Nutrition;

