"use strict";
(() => {
  const $ = selector => document.querySelector(selector);
  const art = window.FarmArt;
  const key = "clover-and-creek-v1";
  const species = ["cow","goat"];
  const phases = ["Morning","Afternoon","Dusk","Night"];
  const phaseLength = 45;
  const coats = ["Cream","Honey","Silver"];
  const accessories = ["None","Ribbon","Bell"];
  const prices = {cow:12,goat:16};
  const initial = () => ({
    elapsed:0, coins:20, hay:4, earned:0, sold:0, pets:0,
    animals:Object.fromEntries(species.map((kind,i)=>[kind,{
      kind,name:i?"Biscuit":"Clover",coat:"Cream",accessory:"None",bond:0,lastPet:-30,readyAt:0,milk:0
    }]))
  });
  let state = initial();
  let storageError = false;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if(saved?.version===1 && saved.state?.animals?.cow && saved.state?.animals?.goat) state=saved.state;
  } catch { storageError=true; }
  const canvas = $("#farm"), ctx = canvas.getContext("2d");
  const dialog = $("#panel"), content = $("#panel-content");
  let panel = "", returnFocus, started=performance.now();
  const positions = species.map((kind,i)=>({kind,x:165+i*53,y:108+i*14,tx:165+i*53,ty:108+i*14,flip:false,next:0}));
  const now = () => state.elapsed + (performance.now()-started)/1000;
  const day = () => 1+Math.floor(now()/(phaseLength*4));
  const phase = () => phases[Math.floor(now()/phaseLength)%4];
  function save(manual=false){
    const elapsed=now();
    try{
      localStorage.setItem(key,JSON.stringify({version:1,state:{...state,elapsed}}));
      storageError=false;
      if(manual) notify("Farm saved on this browser.");
    }catch{
      storageError=true;
      notify("Your browser could not save the farm.");
    }
    return !storageError;
  }
  function notify(message){
    $("#notice").textContent=message;
    const feedback=$(".feedback");
    if(feedback) feedback.textContent=message;
  }
  function hud(){
    $("#time").textContent=`Day ${day()} · ${phase()}`;
    $("#coins").textContent=`${state.coins} coins`;
  }
  function button(text,handler){
    const el=document.createElement("button");
    el.textContent=text;
    el.addEventListener("click",handler);
    return el;
  }
  function paragraph(text, className=""){
    const p=document.createElement("p");
    p.className=className;p.textContent=text;
    return p;
  }
  function picture(draw,w=72,h=50){
    const canvas=document.createElement("canvas");
    canvas.width=w;canvas.height=h;canvas.className="portrait";
    canvas.setAttribute("aria-hidden","true");
    draw(canvas.getContext("2d"));
    return canvas;
  }
  function field(label, input){
    const el=document.createElement("label");
    el.append(label,input);
    return el;
  }
  function select(values,current){
    const el=document.createElement("select");
    values.forEach(value=>el.add(new Option(value,value,false,value===current)));
    return el;
  }
  function act(message){
    hud();
    if(save())notify(message);
  }
  function animalPanel(kind){
    const a=state.animals[kind];
    const name=document.createElement("input");
    name.value=a.name;name.maxLength=20;
    const coat=select(coats,a.coat), accessory=select(accessories,a.accessory);
    let portrait;
    function draw(){
      const updated=picture(c=>art.animal(c,34,27,{...a,coat:coat.value,accessory:accessory.value}));
      portrait?.replaceWith(updated);
      portrait=updated;
    }
    draw();
    coat.addEventListener("change",draw);accessory.addEventListener("change",draw);
    const stats=paragraph("");
    const actions=document.createElement("div");
    actions.className="actions";
    const pet=button("Pet",()=>{
      if(now()-a.lastPet<12)return;
      a.lastPet=now();a.bond++;state.pets++;
      refresh();act(`${a.name} leans into your hand.`);
    });
    const feed=button("Feed 1 hay",()=>{
      if(state.hay<1 || a.readyAt>0)return;
      state.hay--;a.bond++;a.readyAt=now()+10;
      refresh();act(`${a.name} is munching. Milk will be ready in 10 seconds.`);
    });
    const collect=button("Collect milk",()=>{
      if(!a.readyAt || now()<a.readyAt)return;
      a.readyAt=0;a.milk++;
      refresh();act(`Collected ${kind} milk from ${a.name}.`);
    });
    const customize=button("Save look",()=>{
      a.name=name.value.trim()||a.name;name.value=a.name;a.coat=coat.value;a.accessory=accessory.value;
      $("#panel-title").textContent=a.name;
      refresh();act(`Saved ${a.name}’s look.`);
    });
    function refresh(){
      pet.disabled=now()-a.lastPet<12;
      feed.disabled=state.hay<1 || a.readyAt>0;
      collect.disabled=!a.readyAt || now()<a.readyAt;
      stats.textContent=`Bond ${a.bond} · Hay ${state.hay} · Milk in basket ${a.milk}`+
        (a.readyAt ? collect.disabled ? ` · Ready in ${Math.ceil(a.readyAt-now())}s` : " · Milk ready" : "");
    }
    actions.append(pet,feed,collect);
    content.append(portrait,stats,actions,field("Name",name),field("Coat",coat),field("Accessory",accessory),customize,paragraph("","feedback"));
    refresh();
    return refresh;
  }
  function marketPanel(){
    const rows=[];
    function trade(label,action){
      const row=document.createElement("div"), text=document.createElement("span");
      row.className="trade";row.append(text,action);content.append(row);rows.push(()=>{text.textContent=label();});
    }
    for(const kind of species){
      const a=state.animals[kind];
      const sell=button(`Sell · ${prices[kind]} coins`,()=>{
        if(!a.milk)return;
        a.milk--;state.coins+=prices[kind];state.earned+=prices[kind];state.sold++;
        refresh();act(`Sold ${kind} milk for ${prices[kind]} coins.`);
      });
      trade(()=>`${kind==="cow"?"Cow":"Goat"} milk · ${a.milk} in basket`,sell);
      rows.push(()=>{sell.disabled=!a.milk;});
    }
    const buy=button("Buy · 4 coins",()=>{
      if(state.coins<4)return;
      state.coins-=4;state.hay++;
      refresh();act("Bought one bundle of hay.");
    });
    trade(()=>`Hay · ${state.hay} in stock`,buy);
    rows.push(()=>{buy.disabled=state.coins<4;});
    const balance=paragraph("");content.prepend(balance);content.append(paragraph("","feedback"));
    function refresh(){balance.textContent=`Wallet · ${state.coins} coins`;rows.forEach(update=>update());}
    refresh();
  }
  function homePanel(){
    const milestones=[
      ["First friend",state.pets,1],["First sale",state.sold,1],
      ["Creekside merchant",state.earned,50],
      ["Best friends",Math.min(...species.map(kind=>state.animals[kind].bond)),5],
      ["A new dawn",day()-1,1]
    ];
    const list=document.createElement("ul");list.className="achievements";
    milestones.forEach(([title,count,target])=>{
      const item=document.createElement("li");
      item.textContent=`${title} · ${count>=target?"Unlocked":`${Math.min(count,target)}/${target}`}`;
      list.append(item);
    });
    content.append(paragraph("Your farm achievements"),list,button("Sleep until morning",()=>{
      state.elapsed=(Math.floor(now()/(phaseLength*4))+1)*phaseLength*4;
      started=performance.now();content.replaceChildren();homePanel();act("Morning breaks over the creek.");
    }),paragraph("","feedback"));
  }
  function gallery(){
    const grid=document.createElement("div");grid.className="gallery";
    const entries=[
      ...species.map(kind=>[`${state.animals[kind].name} · ${kind}`,c=>art.animal(c,34,30,state.animals[kind])]),
      ["Farmhouse · Day",c=>art.house(c,36,37)],["Farmhouse · Night",c=>art.house(c,36,37,false,true)],
      ["Pasture stable",c=>art.house(c,36,37,true)],["Market stall",c=>art.stall(c,36,32)],
      ["Creek and woodland",c=>{c.scale(.225,.32);art.scene(c,"Morning",[]);}],
      ["Farm after dark",c=>{c.scale(.225,.32);art.scene(c,"Night",positions);}]
    ];
    entries.forEach(([label,draw])=>{
      const figure=document.createElement("figure"), caption=document.createElement("figcaption");
      caption.textContent=label;figure.append(picture(draw,72,58),caption);grid.append(figure);
    });
    content.append(grid);
  }
  let refreshPanel;
  function open(id,trigger){
    panel=id;returnFocus=trigger;refreshPanel=null;
    content.replaceChildren();
    $("#panel-title").textContent=state.animals[id]?.name||{home:"Farmhouse",market:"Creekside market",gallery:"Pixel art gallery"}[id];
    if(species.includes(id))refreshPanel=animalPanel(id);
    if(id==="home")homePanel();
    if(id==="market")marketPanel();
    if(id==="gallery")gallery();
    dialog.showModal();
  }
  document.querySelectorAll("[data-open]").forEach(el=>el.addEventListener("click",()=>open(el.dataset.open,el)));
  $("#close").addEventListener("click",()=>dialog.close());
  dialog.addEventListener("close",()=>{panel="";refreshPanel=null;returnFocus?.focus();});
  $("#save").addEventListener("click",()=>save(true));
  document.addEventListener("visibilitychange",()=>{if(document.hidden)save();});
  window.addEventListener("pagehide",()=>save());
  setInterval(()=>save(),15000);
  let previous=performance.now();
  const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
  function frame(stamp){
    const delta=Math.min((stamp-previous)/1000,.1);
    previous=stamp;
    positions.forEach((p,i)=>{
      if(!panel && !reducedMotion.matches && stamp>p.next){
        p.tx=158+i*47+Math.random()*18;p.ty=104+Math.random()*24;
        p.flip=p.tx<p.x;p.next=stamp+2500+Math.random()*3500;
      }
      if(!panel && !reducedMotion.matches){
        p.x+=(p.tx-p.x)*delta*.8;p.y+=(p.ty-p.y)*delta*.8;
      }
      const marker=$(`.map.${p.kind}`);
      marker.style.left=`${p.x/3.2}%`;marker.style.top=`${(p.y-12)/1.8}%`;
      marker.textContent=state.animals[p.kind].name;
    });
    art.scene(ctx,phase(),positions.map(p=>({...state.animals[p.kind],...p})));
    requestAnimationFrame(frame);
  }
  hud();
  if(storageError)notify("The farm could not load its local save.");
  setInterval(()=>{hud();refreshPanel?.();},500);
  requestAnimationFrame(frame);
})();
