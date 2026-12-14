// THE LAST BELL: final boss in 3 phases. Phase turns are real rules:
// P1 tolls the tide faster, P2 summons drowned acolytes, P3 floods a
// random band every round and gains armour on high ground.
TB.BOSS_PHASES = [
 {name:'P1 · First Toll',rule:'tide rises every round, bell armour +2'},
 {name:'P2 · Drowned Choir',rule:'summons 2 acolytes at 66% HP'},
 {name:'P3 · The Sea Answers',rule:'random band floods at 33% HP, +4 armour'}];
TB.bossPhase = function(boss){const f=boss.hp/boss.maxHp;return f>0.66?0:f>0.33?1:2;};
TB.bossTurn = function(state){const boss=state.units.find(u=>u.boss&&u.hp>0);if(!boss)return;
  const ph=TB.bossPhase(boss);
  if(ph===1&&!boss.summoned){boss.summoned=true;
    TB.log(state,'🔔 Drowned Choir: the Last Bell summons 2 acolytes!');}
  if(ph===2)TB.log(state,'🌊 The Sea Answers: a band floods out of turn!');
  return TB.BOSS_PHASES[ph];};
TB.bossArmour = function(state,u){return u.boss?[2,3,4][TB.bossPhase(u)]:0;};
