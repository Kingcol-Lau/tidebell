// Ten foe kinds x three tide ranks (dry / brine / abyss) = 30 stat blocks,
// five campaign maps that end at the Last Bell boss.
TB.FOE_KINDS = [
 ['Drowned Sailor','S','#5a6b7a',26,3,1,7],['Kelp Hound','H','#3f7a4d',20,6,1,8],
 ['Bell Wraith','B','#9db4c8',18,5,3,9],['Crab Knight','K','#b0603a',36,3,1,9],
 ['Eel Cultist','E','#6a5a9e',20,4,3,10],['Gull Harpy','G','#c8c2a8',18,7,2,7],
 ['Toll Revenant','T','#7a6a4a',30,4,2,10],['Moth Priest','P','#a88bb0',22,4,4,11],
 ['Anchor Ogre','O','#6b4a3a',48,3,1,13],['THE LAST BELL','★','#c9a227',90,3,3,15]];
TB.TIDE_RANKS = ['Dry','Brine','Abyss'];
TB.FOE_SPRITES = ['sailor','hound','wraith','crab','eel','harpy','revenant','priest','ogre','lastbell'];
TB.spawnFoes = function(mapIndex, seed){
  const rnd = TB.mulberry32(seed*31+mapIndex*104729), foes = [], count = 5+mapIndex;
  for(let i=0;i<count;i++){
    const ki = Math.min(8, Math.floor(rnd()*(4+mapIndex*1.4))), kind = TB.FOE_KINDS[ki];
    const rank = mapIndex>=3&&rnd()<.4?2:mapIndex>=1&&rnd()<.45?1:0, mul = 1+rank*.35+mapIndex*.12;
    foes.push({kind:TB.FOE_SPRITES[ki],id:kind[0]+i,name:(rank?TB.TIDE_RANKS[rank]+' ':'')+kind[0],glyph:kind[1],color:kind[2],
      side:'foe',x:1+Math.floor(rnd()*9),y:Math.floor(rnd()*3),hp:Math.round(kind[3]*mul),maxHp:Math.round(kind[3]*mul),
      move:kind[4],range:kind[5],atk:Math.round(kind[6]*mul),spd:4+Math.floor(rnd()*6),rank});
  }
  if(mapIndex===TB.CAMPAIGN_MAPS-1){const b=TB.FOE_KINDS[9];
    foes.push({kind:'lastbell',id:'boss',name:b[0],glyph:b[1],color:b[2],side:'foe',x:5,y:0,hp:b[3],maxHp:b[3],move:b[4],range:b[5],atk:b[6],spd:10,rank:2});}
  return foes;
};
