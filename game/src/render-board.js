// Board renderer: elevation shading, painted flood + warning bands,
// blue move range, red target rings, big outlined units with HP bars.
TB.BOARD = {x:24, y:118, tile:64};
TB.tileCenter = function(x,y){return {cx:TB.BOARD.x+x*TB.BOARD.tile+32, cy:TB.BOARD.y+y*TB.BOARD.tile+32};};
TB.drawBoard = function(ctx, state){
  const {x:ox,y:oy,tile} = TB.BOARD;
  for(const t of state.tiles){
    const px=ox+t.x*tile, py=oy+t.y*tile;
    ctx.fillStyle = TB.TERRAINS[t.terrain].color; ctx.fillRect(px,py,tile,tile);
    ctx.fillStyle = 'rgba(255,255,255,'+(t.elevation*0.07)+')'; ctx.fillRect(px,py,tile,tile);
    if(TB.isFlooded(state,t)){ctx.fillStyle='rgba(24,90,160,0.72)';ctx.fillRect(px,py,tile,tile);
      ctx.fillStyle='#bfe8ff';ctx.font='20px sans-serif';ctx.fillText('≈',px+6,py+22);ctx.fillText('≈',px+36,py+52);}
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
  for(const b of state.bursts){const c=TB.tileCenter(b.x,b.y);
    ctx.font='44px sans-serif';ctx.fillText('💥',c.cx-22,c.cy+8);}
  for(const u of state.units.filter(u=>u.hp>0)) TB.drawUnit(ctx,state,u);
  for(const f of state.floaters){const c=TB.tileCenter(f.x,f.y);
    ctx.font='bold '+(f.big?34:24)+'px sans-serif';ctx.lineWidth=5;ctx.strokeStyle='#1a1206';
    ctx.strokeText(f.text,c.cx-28,c.cy-34);ctx.fillStyle=f.color;ctx.fillText(f.text,c.cx-28,c.cy-34);}
};
TB.drawUnit = function(ctx, state, u){
  const c = TB.tileCenter(u.x,u.y);
  ctx.fillStyle='rgba(0,0,0,0.3)';ctx.beginPath();ctx.ellipse(c.cx,c.cy+24,24,8,0,0,7);ctx.fill();
  ctx.fillStyle=u.color;ctx.strokeStyle=state.selected===u?'#ffd23f':'#14100a';ctx.lineWidth=state.selected===u?5:3;
  ctx.beginPath();ctx.arc(c.cx,c.cy-2,25,0,7);ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='bold 26px sans-serif';ctx.textAlign='center';
  ctx.fillText(u.glyph,c.cx,c.cy+7);ctx.textAlign='left';
  if(u.side==='foe'&&u.rank){ctx.font='16px sans-serif';ctx.fillText('★'.repeat(u.rank),c.cx+10,c.cy-20);}
  ctx.fillStyle='#14100a';ctx.fillRect(c.cx-26,c.cy+26,52,9);
  ctx.fillStyle=u.side==='hero'?'#51d66b':'#ff5147';
  ctx.fillRect(c.cx-25,c.cy+27,50*Math.max(0,u.hp)/u.maxHp,7);
  ctx.fillStyle='#fff';ctx.font='bold 11px sans-serif';ctx.textAlign='center';
  ctx.fillText(u.hp+'/'+u.maxHp,c.cx,c.cy+35);ctx.textAlign='left';
  if(u.acted){ctx.fillStyle='rgba(0,0,0,0.45)';ctx.beginPath();ctx.arc(c.cx,c.cy-2,25,0,7);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='bold 18px sans-serif';ctx.fillText('✓',c.cx-6,c.cy+4);}
};
