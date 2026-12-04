"use strict";
(() => {
  const $ = selector => document.querySelector(selector);
  const art = window.FarmArt;
  const key = "clover-and-creek-v1";
  const phases = ["Morning","Afternoon","Dusk","Night"];
  const seasons = ["Spring","Summer","Autumn","Winter"];
  const phaseLength = 180;
  const dayLength = phaseLength * phases.length;
  const seasonDays = 7;
  const crops = {Carrot:[3,32,9],Wheat:[3,38,8],Pumpkin:[6,64,17],Berry:[5,50,14]};
  const kinds = {
    cow:["Clover",65,"Cow milk","Cream"],goat:["Biscuit",55,"Goat milk","Cream"],
    chicken:["Peep",28,"Egg","Cream"],duck:["Puddle",34,"Duck egg","Honey"],
    sheep:["Cloud",48,"Wool","Cream"],cat:["Miso",38,null,"Peach"],dog:["Scout",44,null,"Cocoa"]
  };
  const recipes = {"Carrot cake":{"Carrot":1,"Flour":1,"Egg":1,"Cow milk":1},"Berry sponge":{"Berry":1,"Flour":1,"Duck egg":1,"Goat milk":1},"Pumpkin cake":{"Pumpkin":1,"Flour":1,"Egg":1,"Goat milk":1}};
  const salePrices = {"Cow milk":12,"Goat milk":16, Egg:7,"Duck egg":9,Wool:15,Flour:9,"Carrot cake":52,"Berry sponge":62,"Pumpkin cake":68,...Object.fromEntries(Object.entries(crops).map(([crop,[,,price]])=>[crop,price]))};
  const coats = ["Cream","Honey","Silver","Cocoa","Midnight","Peach"];
  const accessories = ["None","Ribbon","Bell","Flower","Scarf","Star pin"];
  const locations = {
    home:["Farmhouse",77,49], herd:["Pasture",204,76], market:["Market",72,119],
    garden:["Crop Farm",163,177], bakery:["Bakery",245,191], adopt:["Animal shop",412,48],
    woods:["Woodland",413,183]
  };
  const digAreas = [[408,208],[442,193],[435,238],[394,244],[453,174],[402,225],[429,261]];
  const pick = items => items[Math.floor(Math.random()*items.length)];
  const blankAnimal = (kind,id=kind) => ({id,kind,name:kinds[kind][0],coat:kinds[kind][3],accessory:"None",bond:0,lastPet:-30,readyAt:0});
  function initial(){
    return {elapsed:0,coins:32,earned:0,sold:0,pets:0,baked:0,harvested:0,treasure:0,nextAnimal:1,
      inventory:{Hay:5,"Carrot seeds":2,"Wheat seeds":2},animals:[blankAnimal("cow"),blankAnimal("goat")],
      plots:Array(9).fill(null),flowerBeds:Array(6).fill(null),spots:[],nextSearch:0};
  }
  let state=initial(), storageError=false;
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved?.version===2 && Array.isArray(saved.state?.animals))state=saved.state;
    if(saved?.version===1 && saved.state?.animals?.cow && saved.state?.animals?.goat){
      const old=saved.state;
      const scale=phaseLength/45;
      for(const field of ["coins","earned","sold","pets"]) state[field]=old[field];
      state.elapsed=old.elapsed*scale;
      state.inventory.Hay=old.hay;
      state.animals=Object.values(old.animals).map(a=>{
        if(a.milk)state.inventory[kinds[a.kind][2]]=a.milk;
        return {...blankAnimal(a.kind),name:a.name,coat:a.coat,accessory:a.accessory,bond:a.bond,
          lastPet:state.elapsed-Math.max(0,old.elapsed-a.lastPet),
          readyAt:a.readyAt ? state.elapsed+Math.max(0,a.readyAt-old.elapsed) : 0};
      });
    }
  }catch{storageError=true;}
  state.flowerBeds ??= Array(6).fill(null);
  let started=performance.now();
  const now=()=>state.elapsed+(performance.now()-started)/1000;
  const day=()=>1+Math.floor(now()/dayLength);
  const season=()=>seasons[Math.floor((day()-1)/seasonDays)%4];
  const phase=()=>phases[Math.floor(now()/phaseLength)%4];
  const weather=()=> {
    const pattern=["Clear","Breezy","Rain","Clear","Clear","Rain","Breezy"];
    const current=pattern[(Math.floor((day()-1)/2)+Math.floor((day()-1)/seasonDays))%pattern.length];
    return season()==="Winter" && current==="Rain" ? "Snow" : current;
  };
  const count=item=>state.inventory[item]||0;
  const add=(item,amount=1)=>{state.inventory[item]=count(item)+amount;};
  const money=price=>state.coins>=price;
  const canvas=$("#farm"), ctx=canvas.getContext("2d"), dialog=$("#panel"), content=$("#panel-content");
  let active=null, returnFocus=null;
  const movement=new Map(), markers=new Map();
  function save(){
    try{
      localStorage.setItem(key,JSON.stringify({version:2,state:{...state,elapsed:now()}}));
      return true;
    }catch{return false;}
  }
  function notify(message){
    $("#notice").textContent=message;
    $("#feedback").textContent=message;
    $("#flower-notice").textContent=message;
  }
  function hud(){
    $("#time").textContent=`Day ${day()} · ${phase()}`;
    $("#weather").textContent=`${season()} · ${weather()}`;
    $("#flower-coins").textContent=state.coins+" coins";
    $("#coins").textContent=`${state.coins} coins`;
  }
  function transact(message,rebuild=true){
    hud();
    if(rebuild && dialogueOpen())renderPanel();
    notify(save()?message:"Your browser could not save the farm.");
  }
  const dialogueOpen=()=>dialog.open && active!==null;
  function el(tag,text="",className=""){
    const element=document.createElement(tag);
    element.className=className;element.textContent=text;
    return element;
  }
  function button(text,handler,disabled=false){
    const b=el("button",text);b.disabled=disabled;b.addEventListener("click",handler);return b;
  }
  function select(label,items,value){
    const wrapper=el("label",label),control=el("select");
    items.forEach(item=>control.add(new Option(item,item,false,item===value)));
    wrapper.append(control);return [wrapper,control];
  }
  function picture(draw,w=72,h=54){
    const c=el("canvas","","portrait");c.width=w;c.height=h;c.setAttribute("aria-hidden","true");draw(c.getContext("2d"));return c;
  }
  function card(grid,title,detail,...children){
    const tile=el("article","","card");tile.append(el("h3",title),el("p",detail),...children);grid.append(tile);
  }
  function cards(){const grid=el("div","","cards");content.append(grid);return grid;}
  function buy(item,price){
    if(!money(price))return;
    state.coins-=price;add(item);transact(`Bought ${item.toLowerCase()} for ${price} coins.`);
  }
  function open(view,trigger=document.activeElement){
    if(!dialog.open){returnFocus=trigger;dialog.showModal();}
    active=view;$("#feedback").textContent="";renderPanel();
  }
  function renderPanel(){
    const previous=document.activeElement;
    const focusText=content.contains(previous)&&previous.tagName==="BUTTON"?previous.textContent:null;
    content.refresh=null;
    content.replaceChildren();
    $("#panel-title").textContent=locations[active]?.[0]||{inventory:"Inventory",gallery:"Pixel art gallery","flower-shop":"Seed Shop","flower-mix":"Seed Mixing Bench","flower-sale":"Sell Flowers"}[active]||"";
    if(active.startsWith("flower:"))flowers.bed(Number(active.slice(7)));
    else if(active.startsWith("animal:"))animalPanel(state.animals.find(a=>a.id===active.slice(7)));
    else if(active.startsWith("plot:"))plotPanel(Number(active.slice(5)));
    else panels[active]?.();
    if(focusText){
      const match=[...content.querySelectorAll("button")].find(b=>b.textContent===focusText&&!b.disabled);
      (match||$("#close")).focus();
    }else if(!dialog.contains(document.activeElement))$("#close").focus();
  }
  function home(){
    const milestones=[
      ["First friend",state.pets,1],["First sale",state.sold,1],["Creekside merchant",state.earned,50],
      ["Best friends",Math.min(...state.animals.filter(a=>["cow","goat"].includes(a.kind)).map(a=>a.bond)),5],
      ["A new dawn",day()-1,1],["Green thumb",state.harvested,5],["Fresh from the oven",state.baked,1],
      ["Buried fortune",state.treasure,1],["Full house",new Set(state.animals.map(a=>a.kind)).size,7]
    ];
    const list=el("ul","","achievements");
    for(const [title,total,target] of milestones)list.append(el("li",`${title} · ${total>=target?"Unlocked":`${total}/${target}`}`));
    content.append(list,button("Sleep until morning",()=>{
      state.elapsed=day()*dayLength;started=performance.now();
      transact("Morning breaks over the valley.");
    }));
  }
  function herd(){
    const grid=cards();
    for(const a of state.animals)card(grid,a.name,`${a.kind} · Bond ${a.bond}`,picture(c=>art.animal(c,34,29,a)),button("Visit "+a.name,()=>open("animal:"+a.id)));
    content.append(button("Visit animal shop",()=>open("adopt")));
  }
  function animalPanel(a){
    $("#panel-title").textContent=a.name;
    const [, ,product]=kinds[a.kind];
    const next=()=>Math.max(0,Math.ceil(a.readyAt-now()));
    const info=el("p");
    const pet=button("Pet",()=>{
      if(now()-a.lastPet<12)return;
      a.lastPet=now();a.bond++;state.pets++;refresh();transact(`${a.name} comes a little closer.`,false);
    });
    const feed=button(product?"Feed 1 hay":"Give 1 pet treat",()=>{
      const food=product?"Hay":"Pet treat";
      if(!count(food)||(product&&a.readyAt))return;
      add(food,-1);a.bond++;
      if(product)a.readyAt=now()+20;
      refresh();transact(product?`${a.name} will produce ${product.toLowerCase()} in 20 seconds.`:`${a.name} enjoys the treat.`,false);
    });
    const collect=button("Collect "+(product||""),()=>{
      if(!product||!a.readyAt||next())return;
      add(product);a.readyAt=0;refresh();transact(`Collected ${product.toLowerCase()}.`,false);
    });
    const [cl,coat]=select("Coat",coats,a.coat),[al,accessory]=select("Accessory",accessories,a.accessory);
    const nameLabel=el("label","Name"),name=el("input");name.value=a.name;name.maxLength=20;nameLabel.append(name);
    const portrait=picture(()=>{});
    function preview(){
      const p=portrait.getContext("2d");p.clearRect(0,0,72,54);art.animal(p,34,30,{...a,coat:coat.value,accessory:accessory.value});
    }
    function refresh(){
      pet.disabled=now()-a.lastPet<12;
      feed.disabled=!count(product?"Hay":"Pet treat")||Boolean(product&&a.readyAt);
      collect.disabled=!a.readyAt||next()>0;
      info.textContent=`Bond ${a.bond} · ${product?`Hay ${count("Hay")} · ${product} ${count(product)}`:`Treats ${count("Pet treat")}`}`+
        (a.readyAt ? next()?` · Ready in ${next()}s`:" · Ready to collect":"");
    }
    const actions=el("div","","actions");actions.append(pet,feed);
    if(product)actions.append(collect);
    const back=button("Back to animals",()=>open("herd"));
    content.append(portrait,info,actions,nameLabel,cl,al,button("Save look",()=>{
      a.coat=coat.value;a.accessory=accessory.value;a.name=name.value.trim()||a.name;name.value=a.name;
      $("#panel-title").textContent=a.name;preview();transact(`Saved ${a.name}’s look.`,false);
    }),back);
    coat.addEventListener("change",preview);accessory.addEventListener("change",preview);
    preview();refresh();
    content.refresh=refresh;
  }
  function adopt(){
    content.append(el("p",`${state.animals.length}/14 animals · ${state.coins} coins`));
    const grid=cards();
    for(const [kind,[name,price,product]] of Object.entries(kinds)){
      card(grid,name,`${kind} · ${product||"Companion"}`,picture(c=>art.animal(c,34,29,blankAnimal(kind))),
        button(`Buy ${kind} · ${price} coins`,()=>{
          if(state.animals.length>=14||!money(price))return;
          state.coins-=price;
          const a=blankAnimal(kind,`animal-${state.nextAnimal++}`);
          state.animals.push(a);open("animal:"+a.id);transact(`${a.name} joined the farm.`,false);
        },!money(price)||state.animals.length>=14));
    }
  }
  function market(){
    content.append(el("p",`Wallet · ${state.coins} coins`));
    const grid=cards();
    for(const [item,price] of Object.entries({Hay:4,"Pet treat":3,...Object.fromEntries(Object.entries(crops).map(([crop,[cost]])=>[crop+" seeds",cost]))})){
      card(grid,item,`${count(item)} in stock`,button(`Buy · ${price}`,()=>buy(item,price),!money(price)));
    }
    const stock=Object.entries(salePrices).filter(([item])=>count(item));
    content.append(el("h3","Sell goods"));
    if(!stock.length)content.append(el("p","Harvest crops or collect animal products to sell here."));
    for(const [item,price] of stock){
      const row=el("div","","trade");
      row.append(el("span",`${item} · ${count(item)}`),button(`Sell ${item} · ${price}`,()=>{
        if(!count(item))return;
        add(item,-1);state.coins+=price;state.earned+=price;state.sold++;
        transact(`Sold ${item.toLowerCase()} for ${price} coins.`);
      }));
      content.append(row);
    }
  }
  function garden(){
    const grid=cards();
    state.plots.forEach((plot,i)=>card(grid,`Plot ${i+1}`,plot?plot.crop:"Empty",button(`Open plot ${i+1}`,()=>open("plot:"+i))));
  }
  function plotPanel(i){
    $("#panel-title").textContent=`Garden plot ${i+1}`;
    const plot=state.plots[i];
    if(plot){
      const info=el("p"),harvest=button("Harvest "+plot.crop,()=>{
        if(now()<plot.readyAt)return;
        add(plot.crop,2);state.harvested+=2;state.plots[i]=null;transact(`Picked 2 ${plot.crop.toLowerCase()} from the garden.`);
      });
      function refresh(){
        const wait=Math.max(0,Math.ceil(plot.readyAt-now()));
        harvest.disabled=Boolean(wait);info.textContent=wait?`${plot.crop} will be ready in ${wait}s.`:`${plot.crop} is ready to harvest.`;
      }
      content.append(info,harvest);content.refresh=refresh;refresh();
    }else{
      const grid=cards();
      for(const [crop,[,seconds]] of Object.entries(crops)){
        const seed=crop+" seeds";
        card(grid,crop,`${count(seed)} seeds · Grows in ${seconds}s`,button("Plant "+crop,()=>{
          if(state.plots[i]||!count(seed))return;
          add(seed,-1);state.plots[i]={crop,readyAt:now()+seconds};transact(`Planted ${crop.toLowerCase()}.`);
        },!count(seed)));
      }
    }
    content.append(button("All garden plots",()=>open("garden")),button("Buy seeds",()=>open("market")));
  }
  function bakery(){
    content.append(el("p","Mill wheat into flour. Use flour, produce, eggs, and milk to bake cakes for the market."));
    const grid=cards();
    card(grid,"Flour",`Wheat ${count("Wheat")}/1 · Flour ${count("Flour")}`,button("Mill flour",()=>{
      if(!count("Wheat"))return;
      add("Wheat",-1);add("Flour");transact("Milled one bag of flour.");
    },!count("Wheat")));
    for(const [cake,ingredients] of Object.entries(recipes)){
      const items=Object.entries(ingredients),ready=()=>items.every(([item,amount])=>count(item)>=amount);
      card(grid,cake,items.map(([item,amount])=>`${item} ${count(item)}/${amount}`).join(" · "),
        button("Bake "+cake,()=>{
          if(!ready())return;
          items.forEach(([item,amount])=>add(item,-amount));add(cake);state.baked++;
          transact(`Baked a ${cake.toLowerCase()}. Market value ${salePrices[cake]} coins.`);
        },!ready()));
    }
  }
  function search(){
    if(now()<state.nextSearch||state.spots.length)return;
    const choices=[...digAreas],number=2+Math.floor(Math.random()*2);
    const chest=Math.floor(Math.random()*number);
    for(let i=0;i<number;i++){
      const [x,y]=choices.splice(Math.floor(Math.random()*choices.length),1)[0];
      state.spots.push({id:i,x,y,coins:i===chest?18+Math.floor(Math.random()*33):0});
    }
    state.nextSearch=now()+110;transact("Fresh patches of loose soil appeared in the woods.");
  }
  function dig(id){
    const i=state.spots.findIndex(spot=>spot.id===id);
    if(i<0)return;
    const [spot]=state.spots.splice(i,1);
    if(spot.coins){
      state.coins+=spot.coins;state.earned+=spot.coins;state.treasure++;
      transact(`You uncovered a buried chest with ${spot.coins} gold coins!`);
    }else{
      const seed=pick(Object.keys(crops))+" seeds";add(seed);
      transact(`You found ${seed.toLowerCase()} in the loose soil.`);
    }
  }
  function woods(){
    const info=el("p"),searchButton=button("Look for loose soil",search);
    function refresh(){
      const wait=Math.max(0,Math.ceil(state.nextSearch-now()));
      searchButton.disabled=Boolean(wait||state.spots.length);
      info.textContent=state.spots.length?`${state.spots.length} patches to dig. One hides a chest.`:wait?`Check for fresh soil in ${wait}s.`:"Look for disturbed soil near the creek.";
    }
    content.append(info,searchButton);
    state.spots.forEach((spot,i)=>content.append(button(`Dig patch ${i+1}`,()=>dig(spot.id))));
    content.refresh=refresh;refresh();
  }
  function inventory(){
    const entries=Object.entries(state.inventory).filter(([,amount])=>amount>0);
    if(!entries.length)content.append(el("p","Your basket is empty."));
    const grid=cards();
    entries.sort(([a],[b])=>a.localeCompare(b)).forEach(([item,amount])=>card(grid,item,`Quantity ${amount}`));
  }
  function gallery(){
    const grid=cards();
    for(const kind of Object.keys(kinds))card(grid,kinds[kind][0],kind,picture(c=>art.animal(c,34,29,blankAnimal(kind))));
    for(const [label,draw] of [
      ["Farmhouse",c=>art.house(c,37,37)],["Stable",c=>art.house(c,37,37,true)],
      ["Market stall",c=>art.stall(c,36,32)],["Bakery",c=>art.house(c,37,37)],
      ["Valley in autumn",c=>c.scale(.15,.1875)],["Winter night",c=>c.scale(.15,.1875)]
    ]){
      const thumbnail=picture(c=>{
        draw(c);
        if(label==="Valley in autumn"||label==="Winter night"){
          art.world(c,{phase:label==="Winter night"?"Night":"Morning",season:label==="Winter night"?"Winter":"Autumn",weather:"Clear",animals:[],plots:[],spots:[],tick:0});
        }
      },72,64);
      card(grid,label,"",thumbnail);
    }
  }
  const flowers=window.FlowerGarden({
    state,now,count,add,el,button,cards,card,content,open,transact,phase,season
  });
  const panels={home,herd,adopt,market,garden,bakery,woods,inventory,gallery,...flowers.panels};
  function switchScreen(inFlowers){
    $("#farm-screen").hidden=inFlowers;
    $("#flower-screen").hidden=!inFlowers;
    if(inFlowers){flowers.draw();$("#back-farm").focus();}
    else $("#open-flowers").focus();
  }
  const flowerButton=button("Flower Garden",()=>switchScreen(true));
  flowerButton.id="open-flowers";
  $("#locations").append(flowerButton);
  $("#back-farm").addEventListener("click",()=>switchScreen(false));
  const scene=$(".scene");
  function place(id,label,x,y,onClick,style=""){
    let marker=markers.get(id);
    if(!marker){
      marker=button(label,onClick);markers.set(id,marker);scene.append(marker);
      marker.className="map "+style;
    }
    if(marker.textContent!==label)marker.textContent=label;
    marker.style.left=`${x/4.8}%`;marker.style.top=`${y/2.88}%`;
  }
  for(const [id,[label,x,y]] of Object.entries(locations)){
    place(id,label,x,y,()=>open(id));
    $("#locations").append(button(label,()=>open(id)));
  }
  for(let i=0;i<9;i++)place("plot"+i,`${i+1}`,145+(i%3)*23,190+Math.floor(i/3)*20,()=>open("plot:"+i),"plot-marker");
  document.querySelectorAll("button[data-open]").forEach(b=>b.addEventListener("click",()=>open(b.dataset.open,b)));
  $("#close").addEventListener("click",()=>dialog.close());
  dialog.addEventListener("close",()=>{active=null;content.refresh=null;returnFocus?.focus();});
  $("#save").addEventListener("click",()=>notify(save()?"Farm saved in this browser.":"Your browser could not save the farm."));
  window.addEventListener("pagehide",save);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)save();});
  setInterval(save,15000);
  setInterval(()=>{hud();if(!$("#flower-screen").hidden)flowers.draw();if(dialogueOpen())content.refresh?.();},400);
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  let previous=0;
  function frame(stamp){
    if(!$("#farm-screen").hidden && stamp-previous>=40){
      const delta=Math.min(.12,(stamp-previous)/1000);previous=stamp;
      let herdIndex=0,petIndex=0;
      const animals=state.animals.map(a=>{
        const pet=!kinds[a.kind][2],i=pet?petIndex++:herdIndex++;
        const x=pet?48+i%3*21:150+i%5*27, y=pet?104+Math.floor(i/3)*14:88+Math.floor(i/5)*15;
        if(!movement.has(a.id))movement.set(a.id,{x,y,tx:x,ty:y,next:stamp+Math.random()*3000,flip:false});
        const m=movement.get(a.id);
        if(!dialogueOpen()&&!motion.matches){
          if(stamp>m.next){m.tx=x+Math.random()*10;m.ty=y+Math.random()*7;m.flip=m.tx<m.x;m.next=stamp+2800+Math.random()*4000;}
          m.x+=(m.tx-m.x)*delta;m.y+=(m.ty-m.y)*delta;
        }
        place(a.id,a.name,m.x,m.y-9,()=>open("animal:"+a.id),"animal-marker");
        return {...a,...m};
      });
      const spots=new Set(state.spots.map(s=>"dig"+s.id));
      for(const [id,marker] of markers)if(id.startsWith("dig")&&!spots.has(id)){marker.remove();markers.delete(id);}
      state.spots.forEach(s=>place("dig"+s.id,"Dig",s.x,s.y+1,()=>dig(s.id),"dig-marker"));
      art.world(ctx,{phase:phase(),season:season(),weather:weather(),animals,spots:state.spots,
        plots:state.plots.map(p=>p&&({...p,ready:now()>=p.readyAt})),tick:motion.matches?0:stamp/1000});
    }
    requestAnimationFrame(frame);
  }
  hud();
  if(storageError)notify("The farm could not load its local save.");
  if(!state.spots.length&&!state.nextSearch){
    const [x,y]=pick(digAreas);
    state.spots.push({id:0,x,y,coins:22});
    state.nextSearch=now()+110;
  }
  requestAnimationFrame(frame);
})();



