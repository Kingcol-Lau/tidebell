// HUD: title strip with the numbers, turn-order ribbon, tide gauge,
// selected-unit card, damage forecast, battle log, victory score wall.
TB.drawHud = function(ctx, state){
  ctx.fillStyle='#10202e';ctx.fillRect(0,0,1152,720);
  ctx.fillStyle='#ffd23f';ctx.font='bold 34px Georgia,serif';
  ctx.fillText('🔔 TIDEBELL',24,42);
  ctx.fillStyle='#fff';ctx.font='bold 19px sans-serif';
  ctx.fillText('the sea takes a band each round — and the bell rings the drowned back!',300,40);
  ctx.fillStyle='#9fd8ff';ctx.font='bold 16px sans-serif';
  ctx.fillText('6 heroes · 18 skills · 30 foes + 30 wraiths · 15 combos · 12 weathers · 24 relics · 36 events · boss×3',300,64);
  // turn order ribbon
  ctx.fillStyle='#fff';ctx.font='bold 14px sans-serif';ctx.fillText('TURN ORDER →',24,92);
  TB.turnOrder(state).slice(0,14).forEach((u,i)=>{
    const x=140+i*46;
    ctx.fillStyle=u.side==='hero'?'#26465e':'#4a2020';ctx.strokeStyle=u.acted?'#555':'#fff';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(x,86,19,0,7);ctx.fill();ctx.stroke();
    TB.drawSprite(ctx,u,x,88,0.52);});
  ctx.fillStyle='#ffd23f';ctx.font='bold 17px sans-serif';
  ctx.font='bold 16px sans-serif';ctx.fillText('Map '+(state.mapIndex+1)+'/5 '+state.arenaName+' · R'+state.round+' · Score '+state.score,786,92);
  TB.drawBoard(ctx,state);
  // right panel
  const px=748;ctx.fillStyle='#1b3448';ctx.fillRect(px,118,380,512);
  ctx.strokeStyle='#ffd23f';ctx.lineWidth=2;ctx.strokeRect(px,118,380,512);
  ctx.fillStyle='#7fd4ff';ctx.font='bold 22px sans-serif';
  ctx.fillText('🌊 TIDE band '+state.tide+'  → next: '+(state.tide+1),px+16,150);
  ctx.font='15px sans-serif';ctx.fillStyle='#ffb37f';
  ctx.fillText('low kills RING BACK as wraiths — kill ▲3+ to silence',px+16,174);
  for(let i=0;i<=4;i++){ctx.fillStyle=i<=state.tide?'#1e6fb8':i===state.tide+1?'#ff9500':'#33566e';
    ctx.fillRect(px+16+i*70,186,62,22);ctx.fillStyle='#fff';ctx.font='bold 14px sans-serif';
    ctx.fillText('▲'+i,px+38+i*70,202);}
  const sel=state.selected;
  if(sel){ctx.fillStyle='#26465e';ctx.beginPath();ctx.arc(px+42,258,30,0,7);ctx.fill();
    ctx.strokeStyle='#ffd23f';ctx.lineWidth=3;ctx.stroke();
    TB.drawSprite(ctx,sel,px+42,262,0.95);ctx.textAlign='left';
    ctx.fillStyle='#fff';ctx.font='bold 24px sans-serif';ctx.fillText(sel.name,px+84,252);
    ctx.font='16px sans-serif';ctx.fillStyle='#cfe8ff';
    ctx.fillText('HP '+sel.hp+'/'+sel.maxHp+' · move '+sel.move+' · range '+sel.range+' · atk '+sel.atk,px+84,276);
    sel.skills.forEach((s,i)=>{const info=TB.skillInfo(sel,i),y=306+i*44;
      ctx.fillStyle=state.skillSlot===i?'#ffd23f':'#26465e';ctx.fillRect(px+16,y-26,348,38);
      ctx.fillStyle=state.skillSlot===i?'#14100a':'#fff';ctx.font='bold 15px sans-serif';
      ctx.fillText((i+1)+'. '+s+(sel.cd[i]>0?'  (cd '+sel.cd[i]+')':'')+' — '+info.desc,px+26,y);});
  }
  if(state.forecast){ctx.fillStyle='#3a1414';ctx.fillRect(px+16,446,348,74);
    ctx.strokeStyle='#ff5147';ctx.strokeRect(px+16,446,348,74);
    ctx.fillStyle='#ffd23f';ctx.font='bold 19px sans-serif';
    ctx.fillText('🎯 '+state.forecast.lines[0],px+28,476);
    ctx.fillStyle='#fff';ctx.font='13px sans-serif';ctx.fillText(state.forecast.lines[1].slice(0,52),px+28,502);}
  ctx.fillStyle='#51d66b';ctx.fillRect(px+16,536,348,52);
  ctx.fillStyle='#0c2412';ctx.font='bold 22px sans-serif';ctx.textAlign='center';
  ctx.fillText('END TURN ⏭  (tide rises)',px+190,570);ctx.textAlign='left';
  ctx.fillStyle='#9fd8ff';ctx.font='14px sans-serif';
  const wth=TB.weatherFor?TB.weatherFor(state):null;
  ctx.fillText((wth?wth.icon+' '+wth.name+' · ':'')+'🏺 '+(state.relics&&state.relics.length?state.relics.map(i=>TB.RELICS[i][0]).join(' · '):'relic draft')+' · 📜 '+(TB.orderFor?TB.orderFor(state).name:'order'),px+16,612);
  // log
  ctx.fillStyle='#0a1620';ctx.fillRect(24,640,1104,66);
  ctx.fillStyle='#cfe8ff';ctx.font='16px monospace';
  state.log.slice(-3).forEach((l,i)=>ctx.fillText(l,36,664+i*20));
  if(state.phase!=='play') TB.drawEndScreen(ctx,state);
};
TB.drawEndScreen = function(ctx, state){
  ctx.fillStyle='rgba(8,16,24,0.78)';ctx.fillRect(0,0,1152,720);
  ctx.textAlign='center';
  ctx.fillStyle='#ffd23f';ctx.font='bold 62px Georgia,serif';
  ctx.fillText(state.phase==='victory'?'🔔 THE BELL IS SILENT':state.phase==='defeat'?'🌊 THE SEA KEEPS YOU':'⚔ MAP CLEAR',576,170);
  const alive=state.units.filter(u=>u.side==='hero'&&u.hp>0);
  const stats=[['SCORE',state.score],['HEROES STANDING',alive.length+'/6'],
    ['ROUNDS',state.round],['TIDE BAND','▲'+state.tide],['MAPS CLEARED',state.mapIndex+(state.phase==='victory'?1:0)+'/5']];
  stats.forEach((st,i)=>{const x=176+i*160;
    ctx.fillStyle='rgba(27,52,72,0.95)';ctx.fillRect(x,210,144,104);
    ctx.strokeStyle='#ffd23f';ctx.lineWidth=2;ctx.strokeRect(x,210,144,104);
    ctx.fillStyle='#9fd8ff';ctx.font='bold 15px sans-serif';ctx.fillText(st[0],x+72,242);
    ctx.fillStyle='#fff';ctx.font='900 40px sans-serif';ctx.fillText(''+st[1],x+72,292);});
  state.units.filter(u=>u.side==='hero').forEach((h,i)=>{
    const x=326+i*100; if(h.hp<=0)ctx.globalAlpha=0.35;
    TB.drawSprite(ctx,h,x,392,1.35);ctx.globalAlpha=1;
    ctx.fillStyle=h.hp>0?'#fff':'#ff5147';ctx.font='bold 15px sans-serif';
    ctx.fillText(h.name.replace('Tide ','').replace('Bell ','').replace('Reef ','').replace('Pier ',''),x,446);
    ctx.fillStyle=h.hp>0?'#aef2c0':'#ff5147';ctx.fillText(h.hp>0?h.hp+' HP':'☠',x,466);});
  ctx.fillStyle='#fff';ctx.font='bold 26px sans-serif';
  ctx.fillText(state.phase==='mapclear'?'click / press Enter for the next arena':'press R to play again — new seed, new arena',576,520);
  ctx.font='bold 22px sans-serif';ctx.fillStyle='#9fd8ff';
  ctx.fillText('6 heroes · 30 foes · 15 combos · 12 weathers · 24 relics · boss×3 · the sea always rises',576,566);
  ctx.textAlign='left';
};
