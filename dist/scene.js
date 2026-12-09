/* The coastal scenery is painted in logical pixels so the horizon stays wide on a phone. */
(() => {
  const tau = Math.PI * 2;
  const clamp = n => Math.max(0, Math.min(1, n));
  const noise = n => { const x = Math.sin(n * 78.233 + 0.77) * 43758.5453; return x - Math.floor(x); };
  function blend(a,b,p) {
    const x = parseInt(a.slice(1),16), y = parseInt(b.slice(1),16);
    return 'rgb(' + [16,8,0].map(k => Math.round(((x >> k) & 255)*(1-p)+((y >> k) & 255)*p)).join(',') + ')';
  }
  function oval(c,x,y,rx,ry,col,ang=0) {
    c.fillStyle=col; c.beginPath(); c.ellipse(x,y,rx,ry,ang,0,tau); c.fill();
  }
  function poly(c,col,pts) {
    c.fillStyle=col; c.beginPath(); c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]); c.closePath(); c.fill();
  }
  function line(c,color,size,pts) {
    c.strokeStyle=color; c.lineWidth=size; c.lineCap='round'; c.lineJoin='round'; c.beginPath(); c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]); c.stroke();
  }
  function rect(c,col,x,y,w,h) {c.fillStyle=col; c.fillRect(x,y,w,h);}
  function cloud(c,x,y,s,opacity=1) {
    c.save(); c.translate(x,y); c.scale(s,s); c.globalAlpha*=opacity;
    c.fillStyle='#fffcf1'; c.beginPath(); c.moveTo(-64,0);
    c.bezierCurveTo(-60,-7,-47,-9,-39,-8); c.bezierCurveTo(-38,-22,-14,-26,-4,-13);
    c.bezierCurveTo(8,-31,32,-24,33,-10); c.bezierCurveTo(49,-12,50,-6,56,-4);
    c.quadraticCurveTo(76,-1,62,1); c.quadraticCurveTo(4,5,-64,0); c.fill(); c.restore();
  }
  function gull(c,x,y,s,t) {
    c.save(); c.translate(x,y); c.scale(s,s);
    c.strokeStyle='#687f87'; c.lineCap='round'; c.lineWidth=2.2; c.beginPath(); c.moveTo(-12,-4);
    c.quadraticCurveTo(-7,-6+Math.sin(t)*2,0,1);
    c.quadraticCurveTo(7,-7+Math.sin(t)*2,13,-5); c.stroke(); c.restore();
  }
  function boat(c,x,y,s,flip=1) {
    c.save(); c.translate(x,y); c.scale(s*flip,s);
    oval(c,1,4,25,1.6,'#85bebd'); poly(c,'#ad8266',[-23,-4,24,-4,15,1,-14,1]);
    line(c,'#ae866b',1.6,[0,-42,0,-4]); poly(c,'#fff7df',[-2,-40,-20,-7,-2,-8]); poly(c,'#e6a28d',[2,-35,17,-8,2,-8]);
    c.restore();
  }
  function cypress(c,x,y,s) {
    rect(c,'#8e8a66',x-1*s,y-5*s,2*s,6*s);
    oval(c,x,y-13*s,3.4*s,13*s,'#759985',.045);
  }
  function coast(c,w,y) {
    c.save(); c.translate(w,y); c.scale(-1,1);
    poly(c,'#b5c8b0',[0,-101,w*.09,-110,w*.18,-90,w*.26,-66,w*.31,-57,w*.37,-35,w*.43,-21,w*.49,-19,w*.53,-7,w*.57,0,0,0]);
    poly(c,'#9fb8a2',[0,-65,w*.14,-75,w*.23,-53,w*.31,-32,w*.39,-22,w*.46,-6,w*.55,0,0,0]);
    for(let i=0;i<46;i++) {
      const x=(i+noise(i))*.0105*w, foot= -Math.max(0,1-x/(w*.51))*28*noise(i+88), s=.24+noise(i+144)*.35;
      if(i%5===0) {cypress(c,x,foot,1.1*s);continue;}
      const width=12+13*noise(i+22), high=10+noise(i+34)*19;
      rect(c,['#f5dfbd','#eac3a7','#f2d6b5','#fff1d4'][i%4],x,foot-high,width,high);
      poly(c,'#c7967e',[x-1,foot-high,x+width*.47,foot-high-5,x+width+2,foot-high]);
      for(let j=0;j<2;j++) rect(c,'#abac93',x+3+j*width*.43,foot-high+4,2.1,3.3);
    }
    c.restore();
  }
  function shutters(c,x,y,s,tone,balcony) {
    c.save(); c.translate(x,y); c.scale(s,s);
    rect(c,'rgba(126,91,71,.1)',-20,2,45,53); rect(c,'#fff0d5',-22,-2,44,52);
    rect(c,'#527b78',-17,2,34,45); rect(c,'#b9d4c5',-14,5,12,17);
    rect(c,'#a4c6bc',2,5,12,17); rect(c,'#98b9ae',-14,25,12,19); rect(c,'#b4c9b7',2,25,12,19);
    for(const side of [-1,1]) {
      let q=side===-1?-37:21; rect(c,tone,q,0,16,48);
      for(let j=0;j<9;j++)line(c,'rgba(40,75,64,.25)',1.3,[q+2,5+j*4.6,q+14,4+j*4.6]);
    }
    rect(c,'#f5ddbc',-24,47,48,4);
    if(balcony) {
      for(let j=-26;j<=26;j+=7)line(c,'#71877a',2,[j,39,j,53]);
      line(c,'#6e8779',3,[-29,38,29,38]); rect(c,'#cfab8e',-31,53,62,4);
      for(let k=0;k<9;k++) {const px=-18+noise(k+33)*22;
        oval(c,px,38-noise(k+38)*4,4,2.5,'#759175',noise(k)); if(k%2===0)oval(c,px,32+noise(k)*4,2,1.9,'#dd8879');}
    }
    c.restore();
  }
  function house(c,x,y,s,side,warm) {
    c.save(); c.translate(x,y); c.scale(s*side,s);
    const wall=warm?'#edbc9d':'#f3d39b', shade=warm?'#daa58d':'#e3bd8b';
    rect(c,wall,-210,0,210,380);
    poly(c,shade,[0,0,25,12,25,380,0,380]); rect(c,'rgba(170,116,79,.16)',-210,0,212,9);
    rect(c,'#f5dac3',-218,-6,222,7);
    poly(c,warm?'#c68473':'#c7987d',[-225,-7,-197,-33,-32,-33,4,-7]);
    poly(c,warm?'#b77d6b':'#b68874',[4,-7,-32,-33,-6,-22,31,8]);
    for(let i=0;i<16;i++) line(c,'rgba(137,86,65,.28)',2,[-204+i*13,-8,-184+i*10,-30]);
    rect(c,'#dfb298',-70,-53,20,26);rect(c,'#bd907a',-73,-57,26,5);
    for(let row=0;row<4;row++)for(let col=0;col<2;col++)
      shutters(c,-53-col*104,26+row*84,.84,warm?'#8aa691':'#8ea99b',row%2===1);
    for(let i=0;i<46;i++) {
      const xx=-210+noise(i+500)*205,yy=12+noise(i+180)*325;
      line(c,'rgba(151,109,81,.1)',1.5,[xx,yy,xx+2+noise(i)*3,yy]);
    }
    c.restore();
  }
  function rail(c,w,y) {
    const spacing=79;
    for(let i=-1;i<=w/spacing;i++){
      let x=i*spacing;rect(c,'#96aaa0',x,y+3,4,34);
      line(c,'#9fb4a7',2,[x+4,y+8,x+spacing-1,y+35]);
      line(c,'#a5b8ad',2,[x+4,y+35,x+spacing-1,y+8]);
      oval(c,x+2,y+1,4,4,'#8fa89e');
    }
    rect(c,'#9cb1a7',0,y+4,w,3);rect(c,'#ccdac9',0,y+3,w,1.4);
  }
  function marble(c,w,y) {
    rect(c,'#d8c5ad',0,y-4,w,5); rect(c,'#fff7e8',0,y,w,360);
    for(let k=0;k<17;k++){
      const x=noise(k+66)*w, yy=y+8+noise(k+119)*260;
      c.strokeStyle=k%3?'#eaded0':'#e5d9ca';c.lineWidth=.8+noise(k)*.7;
      c.beginPath(); c.moveTo(x-76,yy+20);c.bezierCurveTo(x-39,yy+20,x-65,yy+7,x-22,yy+8);
      c.quadraticCurveTo(x+4,yy+12,x+18,yy+2);c.quadraticCurveTo(x+29,yy-4,x+63,yy-5);c.stroke();
      if(k%2===0){c.beginPath();c.moveTo(x-22,yy+8);c.quadraticCurveTo(x-9,yy+5,x-3,yy-2);c.stroke();}
    }
  }
  function landmark(c,n,x,y,t) {
    c.save();c.translate(x,y);
    if(n===16){
      house(c,-19,8,.63,1,true);
      c.strokeStyle='#a8987d';c.lineWidth=1.5;c.beginPath();c.moveTo(-22,14);c.quadraticCurveTo(44,43,118,16);c.stroke();
      for(let i=0;i<5;i++){const px=i*21,py=23+Math.sin(i*.7)*6;poly(c,['#f7abba','#fbf0ce','#9bc6ba'][i%3],[px,py,px+14,py+1,px+15+Math.sin(t)*2,py+21,px-1,py+19]);}
    }else if(n===25){
      poly(c,'#cb8d79',[-102,65,-20,10,58,65]);line(c,'#8d9996',2,[25,45,25,-26]);line(c,'#8d9996',2,[10,-20,40,-24]);
      oval(c,-13,8,8,13,'#806f65');oval(c,-12,-4,7,6,'#806f65');poly(c,'#806f65',[-19,-7,-19,-15,-13,-9,-6,-15,-5,-7]);
      c.strokeStyle='#806f65';c.lineWidth=4;c.beginPath();c.moveTo(-18,16);c.quadraticCurveTo(-35,21,-29,4);c.stroke();
    }else if(n===40){
      rect(c,'#eac7a5',-22,-5,44,132);rect(c,'#fff0d5',-26,-7,52,6);
      poly(c,'#c79583',[-27,-8,0,-45,27,-8]);line(c,'#ac9a81',2,[0,-46,0,-55]);
      c.fillStyle='#987e6b';c.beginPath();c.arc(0,14,9,Math.PI,0);c.lineTo(9,28);c.lineTo(-9,28);c.fill();
      oval(c,0,52,14,14,'#c59f85');oval(c,0,52,11,11,'#fff0d2');
      const now=new Date();for(const [angle,len] of [[(now.getHours()+now.getMinutes()/60)*tau/12,6],[now.getMinutes()*tau/60,9]])line(c,'#827769',1.6,[0,52,Math.sin(angle)*len,52-Math.cos(angle)*len]);
    }else if(n===49){for(let i=0;i<3;i++)gull(c,i*23,-i%2*11,1-i*.13,t+i);}
    else if(n===58){c.rotate(Math.sin(t*.8)*.1);poly(c,'#efa495',[-17,0,0,-19,19,-2,2,28]);poly(c,'#ffd48e',[0,-19,19,-2,2,28]);c.strokeStyle='#b5a18a';c.lineWidth=1;c.beginPath();c.moveTo(2,27);c.bezierCurveTo(22,47,-19,55,-3,83);c.stroke();}
    else if(n===72){for(let i=0;i<3;i++)oval(c,0,-8,32-i*10,37,['#e6a08f','#ffe1a3','#df938a'][i]);line(c,'#a99476',1.3,[-10,26,-6,38,6,38,10,26]);rect(c,'#b99171',-7,38,14,9);}
    else if(n===86){cloud(c,0,0,.95,.8);cloud(c,52,-21,.5,.8);}
    else if(n===100){
      poly(c,'#f8ecd4',[-120,5,-56,-1,-58,15,-122,21,-117,12]);line(c,'#aeb3aa',1,[-57,6,-14,1]);
      c.fillStyle='#9d8178';c.font='italic 11px Georgia';c.fillText('Belmonte',-110,13);oval(c,6,0,24,5,'#c79783');poly(c,'#d9b6a3',[-5,0,-14,-15,-7,-16,10,1]);poly(c,'#b99281',[-15,0,-26,-10,-23,1]);line(c,'#8d989d',2,[29,-7,29,7]);
    }else if(n===116){c.fillStyle='#ffebbe';c.beginPath();c.arc(0,0,23,.85,4.8);c.bezierCurveTo(-12,-5,-4,15,15.2,17.3);c.fill();}
    else if(n===132){c.rotate(-.35);rect(c,'#d1c2a2',-8,-9,16,18);for(const s of [-1,1]){rect(c,'#9ebbd6',s===-1?-40:11,-7,29,13);for(let j=1;j<4;j++)rect(c,'#d6dddf',(s===-1?-40:11)+j*7,-7,1,13);}line(c,'#dad8ce',2,[0,-9,4,-21]);}
    c.restore();
  }
  const labels=[[12,'Higher than the awning'],[16,'Washing lines'],[25,'Rooftop cats'],[40,'Bell tower'],[49,'The gulls'],[58,'A paper kite'],[72,'Hot-air balloon'],[86,'Thin clouds'],[100,'Banner plane'],[116,'Crescent moon'],[132,'Satellite']];
  window.scenerySun=t=>clamp((Math.abs(Math.sin(t*.085))-.13)*2.4);
  window.drawScenery=function(c,width,height,camera,time,baseY,scale,rise=49*scale) {
    const s=Math.max(.4,scale),w=width/s,h=height/s,cam=camera/s,base=baseY/s,r=rise/s;
    const level=cam/r, dusk=clamp((level-83)/46);
    c.save(); c.scale(s,s);
    const grad=c.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,blend('#a9d6e4','#313e62',dusk));grad.addColorStop(.72,blend('#f4ebd8','#73789b',dusk));grad.addColorStop(1,blend('#fff1db','#b2a2ae',dusk));
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    if(dusk>.02){for(let i=0;i<84;i++){c.globalAlpha=dusk*(.6+.3*Math.sin(i+time));oval(c,noise(i+63)*w,((noise(i+80)*h+cam*.11)%h),1+noise(i)*.8,1+noise(i)*.8,'#fff1d5');}c.globalAlpha=1;}
    const sy=h*.29+cam*.12,sx=w*.69;
    if(sy<h+60){
      let halo=c.createRadialGradient(sx,sy,20,sx,sy,100);halo.addColorStop(0,'rgba(255,229,166,.54)');halo.addColorStop(1,'rgba(255,232,180,0)');oval(c,sx,sy,100,100,halo);
      oval(c,sx,sy,32,32,'#ffe4a6');cloud(c,sx+Math.sin(time*.085)*145,sy+7,.65,.87);
      cloud(c,w*.25+Math.sin(time*.04)*12,h*.34+cam*.17,.88,.66);cloud(c,w*.83,h*.46+cam*.22,.62,.7);
    }
    const horizon=base-h*.187+cam*.72;
    if(horizon<h+116){
      coast(c,w,horizon);rect(c,'#95cacc',0,horizon,w,h*.43+50);rect(c,'#d5e5d6',0,horizon,w,2);
      for(let i=0;i<83;i++){
        let x=noise(i+11)*w,y=horizon+3+noise(i+60)*h*.25;
        line(c,i%4?'#b6dbd5':'#d2e7d9',.8+noise(i)*1.2,[x+Math.sin(time*.3+i)*1.4,y,x+5+noise(i+22)*24,y]);
      }
      boat(c,w*.335+Math.sin(time*.09)*4,horizon+22,.79,-1);
      boat(c,w*.76+Math.sin(time*.08)*3,horizon+9,.46);
      gull(c,w*.41+Math.sin(time*.12)*14,horizon-81,.77,time);
      gull(c,w*.435+Math.sin(time*.12)*14,horizon-91,.43,time+.7);
    }
    const street=base+cam;
    if(street<h+475){
      const sideWidth=Math.min(w*.16,210),houseScale=Math.min(1.17,h*.00099);
      house(c,sideWidth,street-318*houseScale,houseScale,1,true);
      house(c,w-sideWidth*.77,street-281*houseScale,houseScale*.91,-1,false);
      rail(c,w,street-39);rect(c,'#e8d7b9',0,street-6,w,6);
      marble(c,w,street);
    }
    for(let i=0;i<labels.length;i++) {
      const [n,title]=labels[i], y=base-102-n*r+cam;
      if(y < -145 || y>h+75)continue;
      c.save();c.strokeStyle=dusk>.5?'rgba(237,232,218,.4)':'rgba(94,134,143,.42)';c.lineWidth=1;c.setLineDash([4,7]);
      c.beginPath();c.moveTo(w*.13,y);c.lineTo(w*.87,y);c.stroke();c.setLineDash([]);
      c.fillStyle=dusk>.5?'#fff1da':'#557b83'; c.font='bold 12px Trebuchet MS';c.fillText(n+' SCOOPS  ·  '+title,w*.14,y-8);c.restore();
      landmark(c,n,(i%2?w*.24:w*.77)+Math.sin(time*.16)*((n>=49)?10:0),y+32,time);
    }
    c.restore();
  };
})();
