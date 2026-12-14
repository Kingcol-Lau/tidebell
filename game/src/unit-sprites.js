// Distinct class silhouettes drawn as vector paths (no letter tokens):
// shield-bell warden, bow archer, pointed-hat tide mage, bell cleric,
// hooded dagger rogue, long-spear lancer — and ten foe shapes to match.
TB.SPRITE_KINDS = ['warden','archer','mage','cleric','rogue','lancer',
  'sailor','hound','wraith','crab','eel','harpy','revenant','priest','ogre','lastbell'];
TB.spriteKindOf = function(u){
  if(u.side==='hero') return u.id;
  return u.kind || 'sailor';
};
TB.drawSprite = function(ctx, u, cx, cy, s){
  const kind = TB.spriteKindOf(u), col = u.color;
  ctx.save(); ctx.translate(cx,cy); ctx.scale(s,s);
  ctx.lineJoin='round'; ctx.lineCap='round';
  const ink='#14100a', skin='#f2c894', steel='#dfe8ee', gold='#ffd23f';
  const path=(pts,fill,stroke)=>{ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));
    ctx.closePath(); if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke!==false){ctx.strokeStyle=ink;ctx.lineWidth=2.4;ctx.stroke();}};
  const circ=(x,y,r,fill)=>{ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=fill;ctx.fill();
    ctx.strokeStyle=ink;ctx.lineWidth=2.2;ctx.stroke();};
  const line=(x1,y1,x2,y2,color,w)=>{ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);
    ctx.strokeStyle=color;ctx.lineWidth=w||3;ctx.stroke();};
  // shared body cloak for humanoids, tinted per class
  const cloak=(w,top)=>path([[-w,24],[-w*0.62,top],[0,top-6],[w*0.62,top],[w,24],[w*0.4,19],[0,24],[-w*0.4,19]],col);
  if(kind==='warden'){ cloak(17,-4); circ(0,-13,8,skin);
    path([[-19,-16],[-4,-20],[-4,8],[-12,20],[-19,6]],steel); // big shield
    circ(-11,-6,4.5,gold); line(-11,-11,-11,-1,ink,2); // bell boss
    path([[8,-22],[22,-30],[18,-12],[10,-8]],gold); } // plume
  else if(kind==='archer'){ cloak(13,-2); circ(0,-12,7.5,skin);
    path([[-9,-17],[9,-17],[4,-24],[-4,-24]],'#2e5d27'); // hood cap
    ctx.beginPath();ctx.arc(13,-2,17,-1.25,1.25);ctx.strokeStyle='#7a4a21';ctx.lineWidth=4;ctx.stroke();
    line(19,-17,19,13,'#fff',1.6); line(19,-2,2,-2,gold,2.6); path([[19,-2],[11,-6],[11,2]],steel); }
  else if(kind==='mage'){ cloak(15,0); circ(0,-10,7.5,skin);
    path([[-13,-14],[13,-14],[3,-34],[-2,-20]],'#4a2c73'); circ(2,-33,3.4,gold); // pointed hat
    line(16,20,20,-24,'#7a4a21',3.4); circ(20,-27,6,'#7fd4ff'); // staff orb
    path([[20,-36],[23,-27],[20,-18],[17,-27]],'#bfe8ff',false); }
  else if(kind==='cleric'){ cloak(15,-2); circ(0,-13,7.5,skin);
    path([[-10,-18],[10,-18],[7,-25],[-7,-25]],gold); // circlet
    path([[13,-22],[21,-22],[24,-6],[10,-6]],gold); circ(17,-3,3.4,ink); // hand bell
    line(0,-4,0,14,'#fff',3); line(-6,3,6,3,'#fff',3); }
  else if(kind==='rogue'){ cloak(13,0);
    path([[-11,-8],[0,-24],[11,-8],[7,2],[-7,2]],'#5d2318'); circ(0,-9,6.6,skin); // hood
    path([[10,6],[26,-8],[24,4],[13,12]],steel); line(8,10,13,5,'#7a4a21',3.4); // dagger
    line(-13,12,-22,20,steel,3); }
  else if(kind==='lancer'){ cloak(14,-2); circ(0,-13,7.5,skin);
    path([[-8,-18],[8,-18],[5,-27],[-5,-27]],steel); line(0,-27,0,-33,gold,3); // helm crest
    line(14,24,22,-30,'#7a4a21',3.4); path([[22,-38],[27,-27],[17,-27]],steel); // long spear
    path([[14,-14],[24,-8],[14,-2]],'#b04a3a'); } // pennant
  else if(kind==='hound'){ path([[-20,8],[-8,-6],[10,-8],[22,2],[14,10],[16,22],[8,22],[4,12],[-10,12],[-14,22],[-21,22]],col);
    circ(17,-4,7,col); path([[21,-9],[28,-13],[24,-3]],col); circ(19,-6,1.8,'#ff5147',false);
    path([[-20,4],[-29,-8],[-14,-4]],col); }
  else if(kind==='crab'){ ctx.beginPath();ctx.ellipse(0,4,19,13,0,0,7);ctx.fillStyle=col;ctx.fill();
    ctx.strokeStyle=ink;ctx.lineWidth=2.4;ctx.stroke();
    circ(-22,-10,9,col); circ(22,-10,9,col); // claws
    path([[-22,-19],[-16,-10],[-27,-8]],'#e8e0d0'); path([[22,-19],[27,-8],[16,-10]],'#e8e0d0');
    circ(-6,-8,3,'#fff'); circ(6,-8,3,'#fff'); circ(-6,-8,1.4,ink,false); circ(6,-8,1.4,ink,false);
    [-16,-6,6,16].forEach(x=>line(x,14,x+(x<0?-7:7),24,ink,3)); }
  else if(kind==='wraith'||kind==='priest'){ path([[-15,24],[-13,-8],[0,-22],[13,-8],[15,24],[8,16],[2,24],[-4,16],[-10,24]],col);
    circ(0,-12,8,'#e8f2f8'); circ(-3.4,-13,1.9,ink,false); circ(3.4,-13,1.9,ink,false);
    ctx.beginPath();ctx.ellipse(0,-5,2.6,3.6,0,0,7);ctx.fillStyle=ink;ctx.fill();
    if(kind==='priest'){path([[-9,-24],[9,-24],[4,-34],[-4,-34]],gold); line(16,18,16,-18,ink,3); circ(16,-22,5,gold);}}
  else if(kind==='eel'){ ctx.beginPath();ctx.moveTo(-22,20);ctx.bezierCurveTo(-24,-6,-2,-2,-4,-18);
    ctx.bezierCurveTo(-5,-30,12,-32,16,-20);ctx.bezierCurveTo(19,-10,8,-8,8,2);
    ctx.strokeStyle=col;ctx.lineWidth=11;ctx.stroke();
    circ(15,-22,7,col); circ(17,-24,1.8,gold,false); path([[20,-18],[28,-14],[19,-11]],'#fff'); }
  else if(kind==='harpy'){ path([[-4,2],[-30,-20],[-24,4],[-32,6],[-12,14]],col); // wings
    path([[4,2],[30,-20],[24,4],[32,6],[12,14]],col);
    cloak(11,-2); circ(0,-13,7,skin); path([[-7,-17],[7,-17],[0,-26]],'#8a6a2a');
    line(-5,22,-8,30,gold,2.6); line(5,22,8,30,gold,2.6); }
  else if(kind==='ogre'){ cloak(21,-6); circ(0,-17,10,'#9a7a5a');
    path([[-12,-22],[-20,-32],[-6,-27]],'#e8e0d0'); path([[12,-22],[20,-32],[6,-27]],'#e8e0d0'); // horns
    circ(-3.6,-18,1.9,ink,false); circ(3.6,-18,1.9,ink,false);
    path([[-6,-10],[6,-10],[3,-4],[-3,-4]],'#fff'); // fangs
    line(18,22,26,-16,'#5d3d1e',6); circ(27,-19,7,'#5d3d1e'); } // club
  else if(kind==='lastbell'){ path([[-8,-30],[8,-30],[12,-16],[20,14],[24,22],[-24,22],[-20,14],[-12,-16]],gold);
    circ(0,-34,6,gold); circ(0,27,7,ink);
    circ(-7,-2,3.2,'#ff3b30',false); circ(7,-2,3.2,'#ff3b30',false);
    path([[-10,10],[10,10],[5,17],[-5,17]],ink,false);
    line(-24,-6,-32,-18,gold,4); line(24,-6,32,-18,gold,4); }
  else { cloak(15,-2); circ(0,-13,8,'#b8c4c0'); // sailor / revenant
    path([[-11,-17],[11,-17],[8,-24],[-8,-24]],kind==='revenant'?'#4a3d28':'#33566e');
    circ(-3,-13,1.7,'#7fd4ff',false); circ(3,-13,1.7,'#7fd4ff',false);
    line(14,18,22,-14,steel,3.4); path([[22,-22],[26,-12],[17,-13]],steel); }
  ctx.restore();
};
