"use strict";
window.FlowerGarden = ({
  state,now,count,add,el,button,cards,card,content,open,transact,phase,season
}) => {
  const varieties = {
    Daisy:{petal:"#fff0cd",center:"#e9ad47",cost:3,sale:7,seconds:25,icon:"✿"},
    Tulip:{petal:"#f19d9e",center:"#d2637c",cost:4,sale:9,seconds:32,icon:"❀"},
    Lavender:{petal:"#b59cdb",center:"#745e9b",cost:5,sale:11,seconds:38,icon:"✾"},
    "Peach Star":{petal:"#ffc38f",center:"#e18d61",sale:24,seconds:48,icon:"✷"},
    "Moon Daisy":{petal:"#c8d7fa",center:"#8883bd",sale:26,seconds:52,icon:"✺"},
    "Orchid Flame":{petal:"#eb9dde",center:"#a3559d",sale:28,seconds:56,icon:"✹"}
  };
  const hybrids = [
    {parents:["Daisy","Tulip"],result:"Peach Star"},
    {parents:["Daisy","Lavender"],result:"Moon Daisy"},
    {parents:["Tulip","Lavender"],result:"Orchid Flame"}
  ];
  const basics=Object.keys(varieties).filter(name=>varieties[name].cost);
  const seed=name=>name+" seeds";
  const map=document.querySelector(".flower-map");
  const ctx=document.querySelector("#flower-map").getContext("2d");
  const beds=Array.from({length:6},(_,i)=>[62+(i%3)*118,91+Math.floor(i/3)*71]);
  const r=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};

  function task(label,icon,x,y,handler){
    const marker=button("",handler);
    const glyph=el("span",icon,"flower-task-icon"),caption=el("small",label);
    glyph.setAttribute("aria-hidden","true");
    marker.className="flower-task";
    marker.style.left=x/3.6+"%";
    marker.style.top=y/2.46+"%";
    marker.append(glyph,caption);
    map.append(marker);
    return {marker,caption,glyph};
  }
  task("Seed Shop","♧",63,221,()=>open("flower-shop"));
  task("Mix Seeds","⚗",180,221,()=>open("flower-mix"));
  task("Sell Flowers","✿",298,221,()=>open("flower-sale"));
  const controls=beds.map(([x,y],i)=>task("Plant","♧",x,y-22,()=>open("flower:"+i)));

  function plantSprite(x,y,name,full){
    const {petal,center}=varieties[name];
    r(x,y,2,8,"#50774c");r(x-3,y+3,4,2,"#679956");r(x+2,y+2,4,2,"#8bad59");
    if(!full){r(x-1,y-2,4,3,"#79a25d");return;}
    if(name==="Lavender"){
      r(x-2,y-8,5,7,petal);r(x-1,y-9,2,3,center);r(x-3,y-5,3,2,center);
    }else if(name==="Tulip"){
      r(x-4,y-7,9,5,petal);r(x-4,y-9,2,3,center);r(x+3,y-9,2,4,petal);r(x-2,y-3,5,2,center);
    }else{
      r(x-2,y-9,6,10,petal);r(x-4,y-7,10,6,petal);r(x-1,y-6,4,4,center);
    }
  }
  function draw(){
    const palette={Spring:"#a7ba77",Summer:"#9fb36b",Autumn:"#baab6e",Winter:"#c0cec3"};
    r(0,0,360,246,palette[season()]);
    for(let i=0;i<260;i++)r((i*47+13)%360,(i*79+7)%246,2,1,i%3?"#90a66d":"#c2ca8b");
    r(8,12,344,29,"#7e9f86");r(11,13,338,24,"#b5c8ac");
    for(let x=16;x<343;x+=23){r(x,15,15,17,"#c9ddd0");r(x+2,17,11,1,"#e0ecda");r(x+17,13,3,24,"#89a69b");}
    r(8,11,344,3,"#617f74");r(8,37,344,3,"#617f74");
    r(2,49,356,7,"#deca96");r(2,124,356,10,"#deca96");r(2,193,356,12,"#deca96");
    for(const x of [5,117,235,349])r(x,47,7,158,"#deca96");
    for(let i=0;i<26;i++)r(10+(i*41)%339,198+i%4,2,1,"#c5ad83");
    beds.forEach(([x,y],i)=>{
      r(x-40,y-10,81,33,"#77533f");r(x-38,y-8,77,28,"#a47759");
      for(let row=0;row<3;row++)r(x-35,y-3+row*8,70,1,"#ba8862");
      r(x-40,y-10,81,2,"#e2b07d");
      const bed=state.flowerBeds[i];
      const full=Boolean(bed&&now()>=bed.readyAt);
      if(bed){
        for(let n=0;n<8;n++)plantSprite(x-28+n%4*18,y+Math.floor(n/4)*11,bed.name,full);
      }
      const {marker,caption,glyph}=controls[i];
      const label=full?"Harvest":bed?"Growing":"Plant";
      if(caption.textContent!==label)caption.textContent=label;
      const icon=bed?varieties[bed.name].icon:"♧";
      if(glyph.textContent!==icon)glyph.textContent=icon;
      marker.dataset.ready=full;
      marker.setAttribute("aria-label",`${label} · Flower bed ${i+1}`);
    });
    for(const x of [63,180,298]){
      r(x-38,221,76,16,"#8e624d");r(x-40,218,80,5,"#cd9b6d");
      r(x-34,234,4,8,"#765446");r(x+28,234,4,8,"#765446");
    }
    for(const [x,y,name] of [[26,30,"Tulip"],[100,31,"Daisy"],[140,28,"Lavender"],[216,31,"Orchid Flame"],[261,28,"Moon Daisy"],[326,30,"Peach Star"]]){
      r(x-3,y+5,9,5,"#b9795e");plantSprite(x,y,name,true);
    }
    if(phase()==="Night")r(0,0,360,246,"#25274380");
    if(phase()==="Dusk")r(0,0,360,246,"#c36d5550");
  }

  function bed(i){
    const current=state.flowerBeds[i];
    document.querySelector("#panel-title").textContent=`Flower bed ${i+1}`;
    if(current){
      const info=el("p");
      const harvest=button("Harvest "+current.name,()=>{
        if(now()<current.readyAt||state.flowerBeds[i]!==current)return;
        add(current.name,2);
        state.flowerBeds[i]=null;
        transact(`Picked 2 ${current.name} blooms.`);
      });
      function refresh(){
        const remaining=Math.max(0,Math.ceil(current.readyAt-now()));
        harvest.disabled=remaining>0;
        info.textContent=remaining?`${current.name} will bloom in ${remaining}s.`:`${current.name} is ready to pick.`;
      }
      content.append(info,harvest);
      content.refresh=refresh;
      refresh();
      return;
    }
    const grid=cards();
    for(const [name,{seconds,icon}] of Object.entries(varieties)){
      card(grid,icon+" "+name,`${count(seed(name))} seeds · Blooms in ${seconds}s`,button("Plant "+name,()=>{
        if(!count(seed(name))||state.flowerBeds[i])return;
        add(seed(name),-1);
        state.flowerBeds[i]={name,readyAt:now()+seconds};
        transact(`Planted ${name} in flower bed ${i+1}.`);
      },!count(seed(name))));
    }
    content.append(button("Open Seed Shop",()=>open("flower-shop")));
  }
  function shop(){
    const grid=cards();
    for(const name of basics){
      const {cost,icon}=varieties[name];
      card(grid,icon+" "+name,`${count(seed(name))} seeds in your basket`,button(`Buy ${name} seed · ${cost} coins`,()=>{
        if(state.coins<cost)return;
        state.coins-=cost;
        add(seed(name));
        transact(`Bought a ${name} seed.`);
      },state.coins<cost));
    }
  }
  function mix(){
    content.append(el("p","Cross two different seeds to make a hybrid. Each mix uses one seed of each parent."));
    const grid=cards();
    for(const {parents:[first,second],result} of hybrids){
      const available=()=>count(seed(first))>0&&count(seed(second))>0;
      card(grid,varieties[result].icon+" "+result,`${first} (${count(seed(first))}) + ${second} (${count(seed(second))})`,
        button("Mix "+result+" seed",()=>{
          if(!available())return;
          add(seed(first),-1);
          add(seed(second),-1);
          add(seed(result));
          transact(`Mixed a ${result} seed. Plant it in any empty flower bed.`);
        },!available()));
    }
    content.append(button("Open Seed Shop",()=>open("flower-shop")));
  }
  function sell(){
    const available=Object.keys(varieties).filter(name=>count(name));
    if(!available.length){content.append(el("p","Harvest flowers to sell them here."));return;}
    const grid=cards();
    for(const name of available){
      const {sale,icon}=varieties[name];
      card(grid,icon+" "+name,`In your basket · ${count(name)}`,button(`Sell ${name} · ${sale} coins`,()=>{
        if(!count(name))return;
        add(name,-1);
        state.coins+=sale;state.earned+=sale;state.sold++;
        transact(`Sold ${name} for ${sale} coins.`);
      }));
    }
  }
  return {draw,bed,panels:{"flower-shop":shop,"flower-mix":mix,"flower-sale":sell}};
};

