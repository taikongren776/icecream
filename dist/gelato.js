/* Original, procedural illustrations for Gelateria Belmonte. */
window.GelatoArt = (() => {
  const recipes = [
    ['Fragola','#f4a3a9','#cc6d77','#be4f61'],
    ['Pistacchio','#b9d598','#849f77','#66834e'],
    ['Limone','#ffdf93','#e5ac62','#d29541'],
    ['Cioccolato','#99684e','#69483a','#503a30'],
    ['Stracciatella','#f2e6ce','#c9ae91','#674b43'],
    ['Nocciola','#d7b699','#b18a6a','#916e50'],
    ['Fior di latte','#fff0d9','#d9c6a9','#b79b80'],
    ['Amarena','#f1c3cb','#cc909d','#a64962'],
    ['Menta','#abddbd','#79ad9a','#719a7e'],
    ['Zabaione','#ffcf88','#d9a16c','#c99660'],
    ['Doppio','#c6977e','#956b5b','#6d493c'],
    ['Sorbetto','#ffae90','#df806e','#c96860'],
    ['Cialda','#e7b97c','#c08958','#99704e']
  ];
  const flavors = recipes.map(([name,color]) => ({name,color}));
  function rand(seed) {
    let state = seed >>> 0;
    return () => { state=(Math.imul(1664525,state)+1013904223)>>>0; return state/4294967296; };
  }
  function ellipse(g,x,y,a,b,color,angle=0){
    g.beginPath(); g.ellipse(x,y,a,b,angle,0,Math.PI*2);g.fillStyle=color;g.fill();
  }
  function shape(g, d, fill, stroke, width=1) {
    const path=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(path);}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(path);}
  }
  function gradient(g,x,y,endX,endY,...colors){
    const grad=g.createLinearGradient(x,y,endX,endY);
    colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));return grad;
  }
  function crosshatch(g,extent,spacing){
    for(let i=-extent*3;i<extent*3;i+=spacing){
      for(const direction of [-1,1]){
        const slope=direction*.85;
        const lineY=x=>i+slope*x;
        g.beginPath();g.moveTo(-extent,lineY(-extent)+1.3);g.lineTo(extent,lineY(extent)+1.3);
        g.strokeStyle='#ffe0a3';g.lineWidth=2.2;g.stroke();
        g.beginPath();g.moveTo(-extent,lineY(-extent)-.4);g.lineTo(extent,lineY(extent)-.4);
        g.strokeStyle='#b8804e';g.lineWidth=1.5;g.stroke();
      }
    }
  }
  const cache=new Map();
  const silhouette='M-51 15 Q-54 9 -48 1 Q-49 -12 -42 -20 Q-40 -32 -29 -38 Q-24 -46 -12 -46 Q-3 -53 8 -48 Q21 -50 29 -40 Q39 -38 43 -27 Q51 -21 50 -9 Q55 -2 51 9 Q60 16 53 23 Q57 30 46 32 Q43 40 33 36 Q26 43 17 37 Q7 44 -1 39 Q-11 44 -19 38 Q-31 43 -36 36 Q-47 40 -49 31 Q-61 31 -56 23 Q-60 18 -51 15Z';
  function createSprite(index,seed){
    const canvas=document.createElement('canvas');
    canvas.width=264;canvas.height=240;
    const g=canvas.getContext('2d');
    g.translate(132,120);g.scale(2,2);g.lineCap='round';g.lineJoin='round';
    const [,color,shade,accent]=recipes[index], random=rand(seed*11939+index*597+88615);
    if(index===12){
      const wafer='M-56 -6 Q-54 -15 0 -16 Q56 -16 57 -6 L56 4 Q54 13 0 15 Q-53 13 -56 4Z';
      shape(g,wafer,gradient(g,0,-12,0,14,'#f4d297','#cc915a'));
      g.save(); g.scale(1,.25);
      const edge=new Path2D();edge.ellipse(0,-18,56,40,0,0,Math.PI*2);g.clip(edge);crosshatch(g,70,9);g.restore();return canvas;
    }
    shape(g,silhouette,shade);
    g.save();g.clip(new Path2D(silhouette));
    const light=g.createRadialGradient(-20,-31,3,-12,-22,82);
    light.addColorStop(0,'#fff4dd');light.addColorStop(.38,color);light.addColorStop(.68,color);light.addColorStop(1,shade);
    g.fillStyle=light;g.fillRect(-65,-52,130,105);
    // Broken arcs describe broad folds left by the server's scoop.
    for(let i=0;i<36;i++){
      let x=(random()-.5)*102,y=(random()-.5)*75;
      const length=5+random()*18, rise=3+random()*8;
      g.save();g.translate(x,y);g.rotate(-.4+random()*.55);
      g.globalAlpha=.08+random()*.11;
      shape(g,'M0 0 Q'+length*.4+' '+(-rise)+' '+length+' '+(-rise*.7)+' Q'+length*.6+' '+(-rise*.88)+' 0 1Z',random()>.53?'#fff9db':shade);
      g.restore();
    }
    // Ruffled curb with softly overlapping curls rather than a hard edge.
    for(let i=0;i<10;i++){
      const x=-48+i*10.9,y=18+Math.sin(i*.39)*4+random()*3;
      const cloud=g.createRadialGradient(x-4,y-1,0,x,y+3,13);
      cloud.addColorStop(0,color);cloud.addColorStop(.75,color);cloud.addColorStop(1,shade);
      shape(g,'M'+(x-9)+' '+y+' Q'+(x-14)+' '+(y+7)+' '+(x-5)+' '+(y+12)+' Q'+(x+1)+' '+(y+16)+' '+(x+7)+' '+(y+9)+' Q'+(x+12)+' '+(y+5)+' '+(x+5)+' '+(y-1)+' Q'+x+' '+(y+5)+' '+(x-9)+' '+y+'Z',cloud);
    }
    for(let i=0;i<175;i++){
      const x=(random()-.5)*110,y=random()*89-47;
      g.globalAlpha=random()*.27;
      ellipse(g,x,y,.3+random()*.95,.28+random()*.48,random()>.55?'#fff8e8':shade,-.45);
    }
    for(let i=0;i<(index===4?32:20);i++){
      const x=(random()-.5)*98,y=random()*68-38;
      g.save();g.translate(x,y);g.rotate(random()*3);
      const size=index===1||index===4?1.5+random()*1.4:.7+random()*1.2;
      g.scale(size,size);g.globalAlpha=.4+random()*.46;
      shape(g,'M-1.1 -.65 L.75 -1 L1.35 -.15 L.64 .83 L-.85 .48 Z',accent);
      g.restore();
    }
    g.globalAlpha=1;
    if(index===7){g.globalAlpha=.64;shape(g,'M-51 7 Q-34 -1 -25 -18 T14 -33 Q-10 -28 -20 -11 T-51 13Z M4 25 Q32 14 37 -5 T51 -17 Q42 -7 42 0 T4 25Z',accent);}
    g.globalAlpha=.56;
    shape(g,'M-34 -22 Q-28 -37 -10 -40 Q-18 -37 -24 -31 T-34 -22Z','#fff7df');
    g.restore();
    return canvas;
  }
  function scoop(g,x,y,r,index=0,squash=1,time=0,melt=0,seed=1){
    index=recipes[index]?index:0; const variation=(Number(seed)||0)*1000|0;
    const key=index+':'+(variation%29);let image=cache.get(key);
    if(!image){image=createSprite(index,variation%29);cache.set(key,image);}
    g.save();g.translate(x,y);g.scale(r/55/Math.sqrt(squash),r/55*squash);
    if(melt>.04 && index!==12){
      const length=Math.min(1,melt)*18;
      for(const [dx,f] of [[-37,.72],[23,1],[41,.56]]){
        const start=27,end=start+length*f+4;
        shape(g,'M'+(dx-5)+' '+start+' Q'+(dx-2)+' '+(start+5)+' '+(dx-3)+' '+(end-3)+' Q'+dx+' '+(end+4)+' '+(dx+3)+' '+(end-2)+' L'+(dx+5)+' '+start+'Z',recipes[index][1]);
      }
    }
    g.drawImage(image,-66,-60,132,120);g.restore();
  }
  function cone(g,x,baseY,s){
    g.save();g.translate(x,baseY);g.scale(s,s);
    ellipse(g,8,0,57,5,'rgba(111,102,82,.15)');
    ellipse(g,0,-40,24,6,'#85aba0');
    const shell='M-46 -110 Q-3 -105 46 -110 L4 -10 Q1 -5 -2 -10Z';
    shape(g,shell,gradient(g,-44,-112,42,-70,'#e1ac6b','#f2cd8c','#d6a063','#bf884d'),'#aa774c',1.25);
    g.save();g.clip(new Path2D(shell));crosshatch(g,120,12);g.restore();
    shape(g,'M-46 -110 Q0 -102 46 -110 L44 -104 Q0 -97 -44 -104Z','#e9bb7d','#b88754',.8);
    shape(g,'M-24 -40 Q-1 -33 24 -40 L16 -14 Q13 -8 21 -6 L31 -4 Q34 0 28 1 Q0 6 -29 1 Q-34 -1 -30 -4 L-20 -7 Q-13 -9 -16 -15Z',gradient(g,-27,-18,28,-15,'#87b7a8','#bedaca','#cfe5d5','#85b6a8'));
    shape(g,'M-26 -41 Q0 -35 26 -41 L25 -36 Q0 -29 -25 -36Z','#a8cebd');
    shape(g,'M-30 -3 Q1 2 30 -3',null,'#e4efdb',1.5);
    g.restore();
  }
  function spade(g,x,y,r,time=0){
    g.save();g.translate(x,y);g.scale(r/54,r/54);g.lineJoin='round';g.lineCap='round';
    shape(g,'M26 29 L97 -20 Q102 -22 104 -16 L37 36Z',gradient(g,43,13,49,20,'#abbfc0','#e7ebe2','#94a9ac'));
    shape(g,'M-57 31 Q-60 37 -49 41 Q-20 49 10 43 Q34 40 48 27 L39 24 Q-3 35 -46 29Z',gradient(g,-4,29,-4,46,'#f5f1dc','#b8ccce','#809da7'));
    shape(g,'M59 4 L101 -28 Q106 -30 110 -25 L113 -21 L67 12 Q59 16 57 9Z','#986845');
    shape(g,'M99 -26 Q106 -38 118 -37 L132 -46 L148 -29 L126 -18 Q119 -13 109 -14 L101 -12 Q94 -13 97 -17 Q89 -16 90 -21 Q92 -26 99 -26Z','#eebd9d');
    g.save();g.translate(129,-35);g.rotate(-.52);
    const sleeve='M-7 -13 Q14 -17 65 -17 L89 -12 L86 18 Q36 14 -7 14 Q-11 6 -7 -13Z';
    shape(g,sleeve,'#fff4dc');g.clip(new Path2D(sleeve));
    for(let i=-2;i<95;i+=14){g.fillStyle='#85b4c7';g.fillRect(i,-25,7,50);}
    g.restore();g.restore();
  }
  return {scoop,cone,spade,flavors};
})();
