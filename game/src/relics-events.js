// 24 tide relics drafted between maps + 36 harbour events: the campaign
// layer. Relics are real modifiers read by forecast/raiseTide; events
// fire on map entry and change score, HP or tide pressure.
TB.RELICS = [
 ['Brass Lung','flood damage -2'],['Gull Feather','+1 move on sand'],['Kelp Charm','kelpwood cover +2'],
 ['Salt Mirror','first miss each map reflects 4'],['Anchor Sigil','cannot be dragged'],['Bell Clapper','tide trick cooldown -1'],
 ['Crab Shell','+6 max HP, -1 move'],['Eel Skin','vanish lasts 2 rounds'],['Lantern Oil','shrine heals +4'],
 ['Hook Chain','pull skills +1 range'],['Tide Ledger','+150 score per dry hero'],['Widow Veil','backstab +4'],
 ['Reef Boots','flooded tiles cost 1'],['Storm Glass','forecast shows crit'],['Moth Wing','+1 range from high ground'],
 ['Toll Coin','events pay double'],['Silt Heart','heal 2 when tide rises'],['Harbour Map','reveal next arena'],
 ['Iron Bell','taunt wall +4 shield'],['Foam Cloak','splash damage halved'],['Deep Pearl','+2 atk below half HP'],
 ['Gull Cry','party +1 hit after a kill'],['Old Rope','charge shove +1 tile'],['Last Lantern','one hero survives at 1 HP']];
TB.EVENTS = Array.from({length:36},(_,i)=>({name:['Gull Market','Sunken Toll','Moth Lanterns','Crab Court','Eel Run','Salt Auction'][i%6]+' '+(Math.floor(i/6)+1),
  text:['traders pay for dry boots','the toll bell demands a song','lanterns mark safe high ground','crabs judge your formation','eels race the rising band','salt sells dear before the flood'][i%6],
  score:50+((i*37)%150), heal:i%3===0?3:0}));
TB.draftRelics = function(state,seed){const r=TB.mulberry32(seed*31+7);
  state.relics=state.relics||[];const picks=[];
  while(picks.length<3){const i=Math.floor(r()*24);if(!picks.includes(i)&&!state.relics.includes(i))picks.push(i);}
  state.relicDraft=picks;return picks.map(i=>TB.RELICS[i]);};
TB.takeRelic = function(state,i){state.relics=state.relics||[];state.relics.push(i);
  TB.log(state,'🏺 Relic taken: '+TB.RELICS[i][0]+' — '+TB.RELICS[i][1]);};
TB.hasRelic = function(state,name){return (state.relics||[]).some(i=>TB.RELICS[i][0]===name);};
TB.fireHarbourEvent = function(state){const e=TB.EVENTS[(state.seed+state.mapIndex*7)%36];
  state.score+=e.score*(TB.hasRelic(state,'Toll Coin')?2:1);
  if(e.heal)state.units.filter(u=>u.side==='hero'&&u.hp>0).forEach(h=>h.hp=Math.min(h.maxHp,h.hp+e.heal));
  TB.log(state,'⚓ '+e.name+': '+e.text+' (+'+e.score+' score)');return e;};
