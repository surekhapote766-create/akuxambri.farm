"use strict";
window.FarmArt = (() => {
  function painter(ctx) {
    return (x,y,w,h,color) => { ctx.fillStyle=color; ctx.fillRect(x,y,w,h); };
  }
  function polygon(ctx, color, points) {
    ctx.fillStyle=color;
    ctx.beginPath();
    points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.closePath();
    ctx.fill();
  }
  function animal(ctx,x,y,a,flip=false) {
    ctx.save();
    ctx.translate(Math.round(x),Math.round(y));
    if(flip) ctx.scale(-1,1);
    const r=painter(ctx), cow=a.kind==="cow", ink="#493738";
    const coat={Cream:"#f4e2BD",Honey:"#d7a365",Silver:"#c0bdc9", Cocoa:"#98705e", Midnight:"#6a6077", Peach:"#e7a888"}[a.coat] || "#f4e2bd";
    if(!["cow","goat"].includes(a.kind)){
      r(-13,9,27,2,"#617b48");
      if(a.kind==="chicken" || a.kind==="duck"){
        const duck=a.kind==="duck";
        r(-10,-3,19,10,ink);r(-8,-4,15,10,coat);r(-10,-5,5,5,coat);
        r(3,-11,10,12,ink);r(4,-10,8,10,coat);r(9,-8,2,2,ink);
        r(12,-5,duck?6:4,3,"#e5a34e");r(-3,6,2,4,"#b57942");r(4,6,2,4,"#b57942");
        if(!duck){r(5,-14,5,4,"#bf5559");r(10,-1,3,3,"#bf5559");}
      }else{
        r(-11,-5,21,13,ink);r(-9,-4,17,10,coat);r(-9,6,3,5,ink);r(4,6,3,5,ink);
        r(4,-10,13,14,ink);r(5,-9,11,11,coat);r(8,-6,2,2,ink);r(14,-6,1,2,ink);
        if(a.kind==="cat"){r(4,-13,3,5,ink);r(14,-13,3,5,ink);r(-15,-10,3,8,coat);r(-13,-4,5,3,coat);r(10,-1,3,1,"#b86d79");}
        if(a.kind==="dog"){r(3,-9,4,9,"#805847");r(15,-8,4,7,"#805847");r(12,-1,6,4,"#e8c99d");r(16,-1,2,2,ink);r(-14,-7,5,4,coat);}
        if(a.kind==="sheep"){r(-11,-5,18,10,"#fff0d9");r(-8,-8,14,6,coat);r(-7,-7,4,5,"#fff0d9");r(1,-7,4,5,"#fff0d9");r(7,-7,8,8,"#856960");r(12,-6,2,2,ink);}
      }
      decorate(r,a);
      ctx.restore();
      return;
    }
    r(-15,8,31,3,"#617b48"); r(-12,11,23,1,"#617b48");
    r(-12,-5,24,13,ink); r(-10,-7,19,16,ink);
    r(-10,-5,20,12,coat); r(-8,-6,15,2,"#fff0ce");
    r(-10,7,4,5,ink); r(4,7,4,5,ink);
    r(7,-10,12,15,ink); r(9,-8,9,11,coat);
    r(10,-6,2,2,ink); r(16,-6,2,2,ink);
    if(cow){
      r(-9,-5,6,6,"#81594e"); r(-5,-3,4,6,"#81594e"); r(2,2,6,5,"#81594e");
      r(5,-8,4,3,"#81594e"); r(18,-8,3,3,"#81594e");
      r(10,-2,10,5,"#dd9b92"); r(12,0,1,1,ink); r(17,0,1,1,ink);
      r(-15,-4,4,2,ink); r(-16,-2,2,4,ink);
    }else{
      r(9,-14,3,5,"#a57549"); r(16,-14,3,5,"#a57549"); r(10,-15,2,2,"#e5b77c");
      r(6,-7,3,3,"#ab8f83"); r(18,-7,4,2,"#ab8f83");
      r(13,2,4,5,"#9d826f"); r(-15,-7,4,4,coat);
    }
    decorate(r,a);
    ctx.restore();
  }
  function decorate(r,a){
    if(a.accessory==="Flower"){r(6,-12,5,5,"#e47f93");r(7,-11,3,3,"#ffd461");}
    if(a.accessory==="Scarf"){r(5,2,12,3,"#597eab");r(6,5,4,5,"#87b6cb");}
    if(a.accessory==="Star pin"){r(6,3,7,2,"#eaba50");r(8,1,3,6,"#ffd67a");}
    if(a.accessory==="Ribbon"){r(7,4,9,2,"#c54e68");r(8,6,4,3,"#ee8493");}
    if(a.accessory==="Bell"){r(8,4,9,2,"#874a3e");r(13,5,4,4,"#f4c157");}
  }
  function tree(ctx,x,y){
    const r=painter(ctx);
    r(x-8,y+10,18,3,"#607f4e");r(x-2,y+1,5,12,"#866045");
    r(x-10,y-10,21,15,"#365d4e");r(x-6,y-16,14,21,"#365d4e");
    r(x-10,y-10,19,11,"#53845a");r(x-6,y-15,13,14,"#679865");r(x-3,y-13,7,3,"#88aa6c");
  }
  function house(ctx,x,y,barn=false,night=false){
    ctx.save();ctx.translate(x,y);
    const r=painter(ctx), roof=barn?"#824b56":"#a94e49", light=night?"#ffc870":"#94b8af";
    r(-34,20,70,6,"#627e4a");
    r(-29,-12,58,35,"#6d4742");r(-27,-12,54,32,barn?"#bd8462":"#f0ce95");
    for(let row=-6;row<20;row+=5)r(-27,row,54,1,barn?"#ad7158":"#daae79");
    if(!barn){r(16,-38,7,20,"#794c48");r(15,-39,9,3,"#cc7962");}
    for(let i=0;i<14;i++){
      r(-4-i*2,-36+i*2,8+i*4,2,i%3===0?"#bd6558":roof);
    }
    r(-33,-10,66,4,"#6d4148");r(-30,-8,60,2,"#da8270");
    r(-7,2,14,22,"#744d48");r(-5,4,10,18,barn?"#72544e":"#876358");r(2,13,2,2,"#efc079");
    for(const wx of [-23,12]){r(wx,0,11,10,"#79554a");r(wx+1,1,9,8,light);r(wx+5,1,1,8,"#79554a");r(wx,10,11,2,"#f4d6a5");}
    r(-8,23,16,2,"#ba9877");ctx.restore();
  }
  function stall(ctx,x,y){
    const r=painter(ctx);
    r(x-21,y+13,44,4,"#917d52");r(x-17,y-12,3,27,"#805745");r(x+15,y-12,3,27,"#805745");
    r(x-19,y+4,38,10,"#a9764f");r(x-19,y+2,38,3,"#dcb079");
    r(x-20,y-14,41,9,"#f7dda4");
    for(let i=-20;i<21;i+=12)r(x+i,y-14,6,9,"#bc665b");
    r(x-8,y-1,5,4,"#e2b64d");r(x+1,y-2,7,5,"#8eab5d");
  }
  function fence(ctx,x,y,width){
    const r=painter(ctx);
    r(x,y+2,width,2,"#9a694f"); r(x,y+7,width,2,"#9a694f");
    r(x,y+1,width,2,"#e5c08b"); r(x,y+6,width,2,"#d3a770");
    for(let i=0;i<width;i+=12){r(x+i,y-2,3,13,"#92664b");r(x+i,y-2,2,11,"#e5c08b");}
  }
  function world(ctx,{phase,season,weather,animals,plots,spots,tick}){
    const r=painter(ctx);
    const palettes={
      Spring:["#8eae69","#a9bd77","#779b61"],
      Summer:["#91a951","#a9bc64","#789747"],
      Autumn:["#a7a05a","#c0ad6b","#8d914f"],
      Winter:["#bbc7ba","#dae0cf","#a5b9b2"]
    };
    const [grass,light,shade]=palettes[season];
    r(0,0,480,288,grass);
    for(let i=0;i<720;i++){
      const x=(i*79+i%11*17)%480,y=(i*47+i%13*11)%288;
      r(x,y,i%4===0?5:2,1,i%3?shade:light);
      if(i%11===0){r(x,y-2,1,3,shade);r(x,y-3,2,1,i%2?"#e9b88b":"#eed1a6");}
    }
    polygon(ctx,"#647f52",[[327,0],[358,0],[341,43],[367,82],[359,125],[337,158],[361,193],[355,225],[384,288],[348,288],[326,231],[332,196],[307,160],[328,120],[337,82],[312,45]]);
    polygon(ctx,"#528b91",[[332,0],[352,0],[335,44],[361,83],[353,124],[329,158],[354,193],[348,224],[377,288],[355,288],[332,229],[339,195],[315,160],[335,121],[344,82],[319,45]]);
    for(let i=0;i<20;i++){
      const y=i*14+2;
      const x=[332,328,321,322,331,343,345,342,338,328,319,316,323,332,339,337,338,345,351,357][i];
      r(x+((i+Math.floor(tick/3))%4),y,7,1,"#a0c4ae");
    }
    polygon(ctx,"#d6b781",[[75,83],[89,83],[115,116],[143,138],[275,138],[319,145],[365,145],[405,167],[413,276],[400,276],[393,175],[358,157],[315,157],[270,151],[144,153],[115,135],[95,175],[92,220],[79,224],[81,169],[104,125]]);
    for(let x=309;x<354;x+=3)r(x,145,2,14,x%2?"#a77752":"#c29364");
    r(308,143,47,2,"#734e46");r(308,159,47,2,"#734e46");
    const treeline=[[13,24],[36,16],[62,21],[98,13],[131,23],[153,13],[180,21],[206,13],[236,16],[259,21],[289,17],[379,27],[418,23],[449,15],[468,36],[17,65],[19,110],[18,145],[30,245],[51,264],[86,267],[113,272],[141,261],[168,268],[195,265],[244,269],[283,256],[319,261],[378,252],[461,251],[468,212],[451,109],[467,140],[438,86],[462,71],[387,70],[397,112]];
    treeline.forEach(([x,y])=>{
      tree(ctx,x,y);
      if(season==="Autumn"||season==="Winter")r(x-5,y-14,10,4,season==="Autumn"?"#c1834e":"#ebecdb");
    });
    r(130,62,154,70,"#a8b66a");r(135,70,144,60,grass);
    fence(ctx,130,62,155);
    for(let y=72;y<132;y+=7){r(130,y,3,8,"#b68c5a");r(281,y,3,8,"#b68c5a");}
    house(ctx,77,68,false,phase==="Night");house(ctx,204,53,true,phase==="Night");
    stall(ctx,72,126);
    house(ctx,245,206,false,phase==="Night");
    r(218,203,15,5,"#8b5556");for(let x=218;x<233;x+=4)r(x,203,2,4,"#f6d3a7");
    r(229,183,31,8,"#754d48");r(230,184,29,6,"#efbf79");r(239,186,10,2,"#9a624d");
    house(ctx,412,59,true,phase==="Night");r(391,76,12,4,"#e5bb62");
    r(436,78,12,6,"#765647");r(438,76,8,5,"#a96d53");r(440,81,4,3,"#e5c78f");
    for(const [x,y] of [[47,88],[105,94],[224,226],[260,228],[382,80],[443,89]]){
      r(x,y,7,5,"#805943");r(x,y,7,2,"#ad7550");r(x+2,y-3,1,3,"#527150");r(x+4,y-4,2,4,"#699153");r(x+1,y-4,2,1,"#e6a2a1");
    }
    r(125,174,81,69,"#9a7b54");r(128,177,75,63,"#bc925d");
    plots.forEach((plot,i)=>{
      const x=136+(i%3)*23,y=185+Math.floor(i/3)*20;
      r(x,y,18,14,"#87624b");for(let row=2;row<14;row+=4)r(x+1,y+row,16,1,"#aa7b56");
      if(plot)for(let j=0;j<3;j++){
        const px=x+3+j*5,py=y+8+j%2*2;
        r(px,py-4,2,5,"#54754a");r(px-1,py-5,4,2,"#87a64e");
        if(plot.ready)r(px-1,py,4,3,{Carrot:"#e38a4b",Wheat:"#edc370",Pumpkin:"#d47547",Berry:"#c46181"}[plot.crop]);
      }
    });
    for(const spot of spots){r(spot.x-4,spot.y,9,3,"#9d7957");r(spot.x-2,spot.y-1,5,2,"#bc986f");}
    animals.slice().sort((a,b)=>a.y-b.y).forEach(a=>animal(ctx,a.x,a.y,a,a.flip));
    fence(ctx,130,130,60);fence(ctx,203,130,82);
    if(phase==="Dusk")r(0,0,480,288,"#a2504b36");
    if(phase==="Night"){
      r(0,0,480,288,"#2025489b");
      for(const [x,y] of [[56,70],[91,70],[183,55],[218,55],[224,208],[259,208],[391,61],[426,61]])r(x,y,7,5,"#ffcc79");
      for(let i=0;i<26;i++)r((i*83+23)%480,(i*67+17)%288,1,1,"#e8d58c");
    }
    if(weather==="Rain"||weather==="Snow"){
      const snow=weather==="Snow";
      for(let i=0;i<100;i++){
        const x=(i*83+Math.floor(tick*(snow?2:8)))%480;
        const y=(i*41+Math.floor(tick*(snow?6:70)))%288;
        r(x,y,snow?2:1,snow?2:4,snow?"#fffcdfbd":"#ccedfb86");
      }
    }
  }
  return {animal, house, stall, world};
})();




