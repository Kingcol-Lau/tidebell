// Board renderer: elevation shading, painted flood + warning bands,
// blue move range, red target rings, big outlined units with HP bars.
TB.BOARD = {x:24, y:118, tile:64};
TB.tileCenter = function(x,y){return {cx:TB.BOARD.x+x*TB.BOARD.tile+32, cy:TB.BOARD.y+y*TB.BOARD.tile+32};};
TB.drawBoard = function(ctx, state){
  const {x:ox,y:oy,tile} = TB.BOARD;
  for(const t of state.tiles){
    const px=ox+t.x*tile, py=oy+t.y*tile;
    const grd=ctx.createLinearGradient(px,py,px,py+tile);
    grd.addColorStop(0,TB.TERRAINS[t.terrain].color);grd.addColorStop(1,'rgba(40,30,18,0.55)');
    ctx.fillStyle=TB.TERRAINS[t.terrain].color;ctx.fillRect(px,py,tile,tile);
    ctx.fillStyle=grd;ctx.globalAlpha=0.45;ctx.fillRect(px,py,tile,tile);ctx.globalAlpha=1;
    ctx.fillStyle='rgba(255,255,255,'+(t.elevation*0.09)+')';ctx.fillRect(px,py,tile,tile);
    // cliff face on the south edge: height you can SEE, not just a number
    if(t.elevation>0){ctx.fillStyle='rgba(58,42,26,'+(0.35+t.elevation*0.13)+')';
      ctx.fillRect(px,py+tile-4-t.elevation*3,tile,4+t.elevation*3);
      ctx.fillStyle='rgba(255,240,200,0.5)';ctx.fillRect(px,py,tile,3);}
    if(TB.isFlooded(state,t)){ctx.fillStyle='rgba(24,90,160,0.72)';ctx.fillRect(px,py,tile,tile);
      ctx.fillStyle='#bfe8ff';ctx.font='20px sans-serif';ctx.fillText('≈',px+6,py+22);ctx.fillText('≈',px+36,py+52);ctx.strokeStyle='rgba(220,245,255,0.85)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(px+16,py+38,9,3.4,6);ctx.stroke();ctx.beginPath();ctx.arc(px+44,py+18,8,3.4,6);ctx.stroke();}
    else if(TB.isWarning(state,t)){ctx.fillStyle='rgba(255,170,0,0.38)';ctx.fillRect(px,py,tile,tile);
      ctx.strokeStyle='#ff9500';ctx.lineWidth=3;ctx.strokeRect(px+2,py+2,tile-4,tile-4);}
    ctx.strokeStyle='rgba(30,25,15,0.35)';ctx.lineWidth=1;ctx.strokeRect(px,py,tile,tile);
    ctx.fillStyle='rgba(0,0,0,0.55)';ctx.font='bold 11px sans-serif';
    ctx.fillText('▲'+t.elevation, px+4, py+tile-5);
    if(t.terrain==='forest'){ctx.font='24px sans-serif';ctx.fillText('🌿',px+34,py+26);}
    if(t.terrain==='shrine'){ctx.font='24px sans-serif';ctx.fillText('🔔',px+34,py+26);}
    if(t.terrain==='rock'){ctx.font='22px sans-serif';ctx.fillText('🪨',px+36,py+26);}
  }
  if(state.selected && !state.selected.moved){
    ctx.fillStyle='rgba(60,140,255,0.55)';
    for(const p of TB.reachableTiles(state,state.selected))
      ctx.fillRect(ox+p.x*tile+3,oy+p.y*tile+3,tile-6,tile-6);
  }
  if(state.selected){
    for(const foe of state.units.filter(u=>u.side==='foe'&&u.hp>0&&TB.distance(state.selected,u)<=TB.skillInfo(state.selected,state.skillSlot).range)){
      const c=TB.tileCenter(foe.x,foe.y);
      ctx.strokeStyle='#ff3b30';ctx.lineWidth=4;ctx.beginPath();ctx.arc(c.cx,c.cy,29,0,7);ctx.stroke();
      ctx.fillStyle='#ff3b30';ctx.font='bold 15px sans-serif';ctx.fillText('🎯',c.cx+12,c.cy-18);
    }
  }
  TB.drawWaveWall(ctx,state);
  for(const b of state.bursts) TB.drawBurst(ctx,b);
  for(const u of state.units.filter(u=>u.hp>0)) TB.drawUnit(ctx,state,u);
  for(const f of state.floaters){const c=TB.tileCenter(f.x,f.y);
    ctx.save();ctx.translate(c.cx+(f.dx||0),c.cy-40+(f.dy||0));ctx.rotate(-0.06);
    ctx.font='900 '+(f.big?44:27)+'px sans-serif';ctx.textAlign='center';
    ctx.lineWidth=8;ctx.strokeStyle='#1a1206';ctx.strokeText(f.text,0,0);
    ctx.fillStyle=f.color;ctx.fillText(f.text,0,0);ctx.restore();ctx.textAlign='left';}
};
TB.drawBurst = function(ctx, b){ // shockwave rings + splash droplets + rays
  const c=TB.tileCenter(b.x,b.y), kind=b.kind||'hit';
  const ringCol = kind==='splash'||kind==='rain' ? '#7fd4ff' : kind==='heal' ? '#aef2c0'
    : kind==='shield' ? '#9fd8ff' : kind==='vanish' ? '#e8c8ff' : '#ffd23f';
  [46,34,22].forEach((r,i)=>{ctx.beginPath();ctx.arc(c.cx,c.cy,r,0,7);
    ctx.strokeStyle=ringCol;ctx.globalAlpha=0.9-i*0.25;ctx.lineWidth=5-i;ctx.stroke();ctx.globalAlpha=1;});
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2, d=30+((i*37)%22);
    const dx=c.cx+Math.cos(a)*d, dy=c.cy+Math.sin(a)*d*0.8-8;
    ctx.beginPath();ctx.arc(dx,dy,kind==='splash'?4.5:3.4,0,7);
    ctx.fillStyle=kind==='splash'||kind==='rain'?'#bfe8ff':ringCol;ctx.fill();
    ctx.beginPath();ctx.moveTo(c.cx+Math.cos(a)*14,c.cy+Math.sin(a)*12);
    ctx.lineTo(dx,dy);ctx.strokeStyle=ringCol;ctx.globalAlpha=0.55;ctx.lineWidth=2.4;ctx.stroke();ctx.globalAlpha=1;}
  ctx.font='40px sans-serif';ctx.textAlign='center';
  ctx.fillText(kind==='splash'?'💦':kind==='heal'?'🔔':kind==='shield'?'🛡':kind==='vanish'?'👻':'💥',c.cx,c.cy+13);
  ctx.textAlign='left';
};
TB.drawUnit = function(ctx, state, u){
  const c = TB.tileCenter(u.x,u.y);
  ctx.fillStyle='rgba(0,0,0,0.35)';ctx.beginPath();ctx.ellipse(c.cx,c.cy+27,26,9,0,0,7);ctx.fill();
  // team ring under the sprite: gold = selected, white hero, red foe
  ctx.beginPath();ctx.ellipse(c.cx,c.cy+25,27,10,0,0,7);
  ctx.strokeStyle=state.selected===u?'#ffd23f':u.side==='hero'?'#ffffff':'#ff5147';
  ctx.lineWidth=state.selected===u?5:3;ctx.stroke();
  if(u.vanished) ctx.globalAlpha=0.55;
  if(u.wraith){ctx.globalAlpha=0.75;ctx.font='30px sans-serif';ctx.fillText('👻',c.cx-15,c.cy-34);ctx.globalAlpha=1;}
  TB.drawSprite(ctx,u,c.cx,c.cy-6,1.55);
  ctx.globalAlpha=1;
  if(u.shield>0){ctx.beginPath();ctx.arc(c.cx,c.cy-2,31,0,7);
    ctx.strokeStyle='rgba(127,212,255,0.9)';ctx.lineWidth=3;ctx.stroke();
    ctx.fillStyle='#9fd8ff';ctx.font='bold 13px sans-serif';ctx.fillText('🛡'+u.shield,c.cx+14,c.cy-26);}
  if(u.side==='foe'&&u.rank){ctx.font='15px sans-serif';ctx.fillStyle='#ffd23f';
    ctx.fillText('★'.repeat(u.rank),c.cx+12,c.cy-24);}
  ctx.fillStyle='#14100a';ctx.fillRect(c.cx-27,c.cy+31,54,10);
  ctx.fillStyle=u.side==='hero'?'#51d66b':'#ff5147';
  ctx.fillRect(c.cx-26,c.cy+32,52*Math.max(0,u.hp)/u.maxHp,8);
  ctx.fillStyle='#fff';ctx.font='bold 11px sans-serif';ctx.textAlign='center';
  ctx.fillText(u.hp+'/'+u.maxHp,c.cx,c.cy+40);ctx.textAlign='left';
  if(u.acted){ctx.fillStyle='rgba(0,0,0,0.4)';ctx.beginPath();ctx.arc(c.cx,c.cy-2,27,0,7);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='bold 20px sans-serif';ctx.fillText('✓',c.cx-7,c.cy+5);}
};

TB.drawWaveWall = function(ctx, state){ // the sea as a WALL, not a tint:
  // a curling crest rides the flooded/warning boundary, foam + spray
  const {x:ox,y:oy,tile}=TB.BOARD; let topRow=99;
  for(const t of state.tiles) if(TB.isFlooded(state,t)) topRow=Math.min(topRow,t.y);
  if(topRow>8) return;
  const wy=oy+topRow*tile;
  const grd=ctx.createLinearGradient(0,wy-46,0,wy+tile*2);
  grd.addColorStop(0,'rgba(127,212,255,0.0)');grd.addColorStop(0.45,'rgba(30,120,200,0.55)');
  grd.addColorStop(1,'rgba(10,60,120,0.25)');
  ctx.fillStyle=grd;ctx.fillRect(ox,wy-46,tile*11,tile*2+46);
  ctx.beginPath(); // curling crest
  for(let i=0;i<=44;i++){const x=ox+i*(tile*11/44);
    const y=wy-18-Math.sin(i*0.85)*13-Math.sin(i*0.31)*7;
    i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
  ctx.strokeStyle='rgba(230,250,255,0.95)';ctx.lineWidth=7;ctx.stroke();
  ctx.strokeStyle='rgba(127,212,255,0.8)';ctx.lineWidth=3;ctx.stroke();
  for(let i=0;i<46;i++){const x=ox+((i*97)%(tile*11)),y=wy-24-((i*53)%44);
    ctx.beginPath();ctx.arc(x,y,2+(i%4),0,7);ctx.fillStyle='rgba(220,245,255,0.85)';ctx.fill();}
};
