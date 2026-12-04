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
    const coat={Cream:"#f4e2BD",Honey:"#d7a365",Silver:"#c0bdc9"}[a.coat] || "#f4e2bd";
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
    if(a.accessory==="Ribbon"){r(7,4,9,2,"#c54e68");r(8,6,4,3,"#ee8493");}
    if(a.accessory==="Bell"){r(8,4,9,2,"#874a3e");r(13,5,4,4,"#f4c157");}
    ctx.restore();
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
  function creek(ctx){
    polygon(ctx,"#667f52",[[259,0],[284,0],[272,26],[293,53],[300,79],[283,110],[288,135],[320,153],[320,180],[283,180],[260,147],[254,119],[270,80],[266,60],[247,30]]);
    polygon(ctx,"#568e93",[[264,0],[282,0],[267,28],[286,54],[293,79],[277,110],[281,137],[320,159],[320,180],[290,180],[266,144],[260,119],[275,81],[272,59],[252,29]]);
    const r=painter(ctx);
    [[263,24],[270,49],[277,65],[280,87],[269,110],[267,130],[280,151],[300,167],[308,172]].forEach(([x,y])=>{r(x,y,8,1,"#9cc6b6");r(x+3,y+2,4,1,"#75aaa4");});
  }
  function scene(ctx,phase,animals){
    const r=painter(ctx), night=phase==="Night";
    r(0,0,320,180,"#8cab64");
    r(0,0,320,34,"#b3c680");
    for(let i=0;i<170;i++){
      const x=(i*71+13)%320,y=(i*43+9)%180;
      r(x,y,3,1,i%3?"#779a59":"#b0c57a");
      if(i%7===0){r(x,y-2,1,2,"#68894e");r(x+1,y-3,2,1,i%2?"#f1d281":"#ead0b2");}
    }
    polygon(ctx,"#dabb82",[[72,69],[87,69],[95,99],[141,126],[144,145],[99,130],[81,113],[65,129],[51,180],[25,180],[49,128],[71,105]]);
    for(let i=0;i<30;i++)r(40+(i*7)%32,133+(i*11)%42,2,1,"#c5a674");
    creek(ctx);
    [[12,26],[36,21],[58,24],[113,20],[134,29],[154,19],[223,17],[243,27],[21,94],[12,151],[113,164],[134,170],[222,160],[238,152],[303,29],[315,65],[306,117]].forEach(([x,y])=>tree(ctx,x,y));
    r(142,73,103,66,"#a7ba72");r(145,79,98,55,"#9cb369");
    for(let i=0;i<25;i++)r(148+i*37%89,83+i*19%47,3,1,"#86a25b");
    fence(ctx,141,72,105);
    for(let y=80;y<135;y+=9){r(141,y,3,11,"#a67652");r(243,y,3,11,"#a67652");}
    house(ctx,80,67,false,night);
    house(ctx,199,57,true,night);
    stall(ctx,69,145);
    animals.slice().sort((a,b)=>a.y-b.y).forEach(a=>animal(ctx,a.x,a.y,a,a.flip));
    fence(ctx,141,138,48);fence(ctx,202,138,44);
    if(phase==="Dusk")r(0,0,320,180,"#ab505137");
    if(night){
      r(0,0,320,180,"#21244d92");
      for(const [x,y] of [[59,69],[94,69],[178,59],[213,59]])r(x,y,7,5,"#ffd07a");
      for(const [x,y] of [[20,60],[111,113],[235,102],[254,149],[96,40],[280,32]])r(x,y,1,2,"#f9e599");
    }
  }
  return {animal, house, stall, scene, tree};
})();
