// Jalan Ronin — original parametric low-poly models and authored keyframe library.
// Run from project directory with Node.js. Three r160 is embedded in the game.
const fs=require('fs'),vm=require('vm'),html=fs.readFileSync('index.html','utf8');
const env={console};vm.runInNewContext(html.split('id="offline"')[1].split('</script>')[0].replace(/^[^>]*>/,''),env);
const T=env.THREE,Q=T.Quaternion,V=T.Vector3,pi=Math.PI;
const names=[],bones=[],ix={},origin={};
function joint(name,parent,x,y,z){
 let node={name,translation:[x,y,z]};
 if(parent)(bones[ix[parent]].children??=[]).push(names.length);
 origin[name]=new V(x,y,z);if(parent)origin[name].add(origin[parent]);
 ix[name]=names.length;names.push(name);bones.push(node)
}
joint('Hips',null,0,.733,0);joint('Spine','Hips',0,.052,0);
joint('Chest','Spine',0,.208,0);joint('Neck','Chest',0,.24,0);
joint('Head','Neck',0,.121,0);joint('Hat','Head',0,.149,0);
joint('Coat','Hips',0,.023,0);joint('Sheath','Hips',.32,-.018,-.04);
joint('Scarf','Neck',.15,0,-.22);joint('Tail','Scarf',.28,0,-.38);
for(let k of ['R','L']){
 let s=k==='R'?-1:1;
 joint('UpperArm'+k,'Chest',.309*s,.129,0);joint('Forearm'+k,'UpperArm'+k,0,-.298,0);
 joint('Hand'+k,'Forearm'+k,0,-.265,0);
 joint('Thigh'+k,'Hips',.143*s,0,0);joint('Shin'+k,'Thigh'+k,0,-.34,0);joint('Foot'+k,'Shin'+k,0,-.33,0)
}
joint('Weapon','HandR',0,-.01,.01);joint('Base','Weapon',0,0,.176);joint('Tip','Weapon',0,0,1.518);
const pack={};
function file(path,write){
 const doc={asset:{version:'2.0',generator:'Jalan Ronin Atelier 4'},scene:0,scenes:[{nodes:[0]}],nodes:JSON.parse(JSON.stringify(bones)),accessors:[],bufferViews:[],buffers:[]};
 let buffers=[],size=0;
 function attr(data,type,short=false,range=false){
  let bytes=Buffer.from(new (short?Uint16Array:Float32Array)(data).buffer);
  let n={SCALAR:1,VEC3:3,VEC4:4,MAT4:16}[type],acc={bufferView:doc.bufferViews.length,componentType:short?5123:5126,count:data.length/n,type};
  if(range){
   acc.min=[];acc.max=[];for(let j=0;j<n;j++){let vals=data.filter((_,i)=>i%n===j);acc.min.push(Math.fround(Math.min(...vals)));acc.max.push(Math.fround(Math.max(...vals)))}
  }
  doc.bufferViews.push({buffer:0,byteOffset:size,byteLength:bytes.length});buffers.push(bytes);size+=bytes.length;
  doc.accessors.push(acc);return doc.accessors.length-1
 }
 write(doc,attr);doc.buffers.push({byteLength:size});
 let json=Buffer.from(JSON.stringify(doc));json=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)]);
 let header=Buffer.alloc(20),bin=Buffer.alloc(8);
 header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+json.length+size,8);header.writeUInt32LE(json.length,12);header.write('JSON',16);
 bin.writeUInt32LE(size);bin.write('BIN',4);
 let out=Buffer.concat([header,json,bin,...buffers]);pack[path]=out.toString('base64');
 fs.mkdirSync('assets/'+path.split('/')[0],{recursive:true});fs.writeFileSync('assets/'+path+'.glb',out);console.log(path,out.length)
}
for(let type of ['ronin','bandit','samurai','archer','boss'])file('characters/'+type,(doc,attr)=>{
 let hero=type==='ronin',boss=type==='boss',armor=boss||type==='samurai',bow=type==='archer',band=type==='bandit';
 const ink=0x211c29,ebony=0x352c36,skin=0xbe7750,brass=0xeeb257,trim=hero?0xd32415:boss?brass:band?0x472632:0xd9aa69,
 cloth=hero?0x303558:boss?0x6b1825:band?0xa74021:bow?0x2f635b:0x463c61,steel=0xdcebf3,straw=0xd7a756;
 let pos=[],normal=[],color=[],weights=[],joints=[],dyes=[];
 function part(b,c,x,y,z,w,h,d,rz=0,ry=0,rx=0,top=-1,segments=8,blend){
  const g=top<0?new T.BoxGeometry(w,h,d):new T.CylinderGeometry(top*.5,.5,1,segments).scale(w,h,d);
  g.rotateZ(rz);g.rotateX(rx);g.rotateY(ry);let o=origin[b];g.translate(o.x+x,o.y+y,o.z+z);
  let paint=new T.Color(c),v=new V();
  for(let i of g.index.array){
   v.fromBufferAttribute(g.attributes.position,i);pos.push(v.x,v.y,v.z);
   let secondary=blend?Math.max(0,Math.min(1,(v.y-blend[1])/blend[2])):0;
   v.fromBufferAttribute(g.attributes.normal,i);normal.push(v.x,v.y,v.z);color.push(paint.r,paint.g,paint.b);
   joints.push(ix[b],blend?ix[blend[0]]:0,0,0);weights.push(1-secondary,secondary,0,0);
   dyes.push(hero?[cloth,straw,steel].indexOf(c)+1:0)
  }
 }
 const ring=(b,c,y,w,h,d=w,t=1,n=10)=>part(b,c,0,y,0,w,h,d,0,0,0,t,n);
 // Capped opposing surfaces meet under the obi. No triangle crosses the detachable seam.
 ring('Hips',ink,-.012,.565,.125,.46);ring('Hips',brass,.023,.59,.027,.475);
 ring('Coat',cloth,-.135,.82,.255,.595,.665);ring('Coat',ink,-.259,.827,.025,.603);
 part('Spine',cloth,0,.193,0,.53,.386,.38,0,0,0,1.19,10,['Chest',.82,.26]);
 part('Spine',ink,0,.009,0,.526,.03,.381,0,0,0,1,10);
 part('Chest',ink,.052,.032,.197,.099,.39,.044,-.52);
 part('Chest',trim,.017,.032,.216,.025,.39,.025,-.52);
 part('Chest',trim,-.042,.023,-.202,.067,.38,.035,-.52);
 ring('Neck',trim,0,.577,.133,.52);ring('Neck',ink,.062,.43,.04);
 ring('Head',ink,.033,.447,.36,.427,.96);part('Head',skin,0,.033,.157,.351,.18,.147);
 part('Head',ink,0,-.062,.167,.393,.137,.162);
 for(let k of ['R','L']){
  let s=k==='R'?-1:1,u='UpperArm'+k,l='Forearm'+k,t='Thigh'+k,f='Shin'+k;
  part('Head',ink,s*.093,.057,.232,.079,.03,.02,s*.23);
  ring(t,ebony,-.17,.232,.393,.258,1.05,7);ring(f,ink,-.143,.16,.353,.18,1.21,7);
  for(let j=0;j<2;j++)ring(f,j?0x705041:0x9a7048,-.19-j*.072,.176,.034,.2);
  part('Foot'+k,ink,0,0,.06,.19,.12,.313);part('Foot'+k,0xbb8a54,0,.034,.105,.197,.064,.103);
  ring(u,cloth,-.144,.326,.39,.348,.78,8);ring(u,ink,-.311,.329,.066,.35);
  ring(l,ebony,-.123,.161,.288,.192,1.31);ring(l,brass,-.21,.185,.028,.21);
  ring('Hand'+k,skin,-.014,.168,.155,.18);
  if(armor)for(let j=0;j<3;j++){
   part(u,j===0?trim:ink,.04*s,-.097*j,0,.352,.083,.46,.11*s);
   part('Chest',j===2?brass:ink,0,.109-j*.092,.211,.475,.059,.054)
  }
 }
 if(hero||boss){
  for(let [name,w] of [['Scarf',.175],['Tail',.122]])part(name,trim,.14,0,-.191,w,.071,.513,0,-.635);
 }
 if(hero){
  ring('Hat',0x875419,0,1.284,.065,1.284,1,24);ring('Hat',straw,.138,1.332,.244,1.332,.102,24);
  for(let j=0;j<3;j++)ring('Hat',0xbd843e,.044+j*.072,1.228-j*.352,.017,1.228-j*.352,1,24);
  for(let j=0;j<20;j++){let t=j*pi/10;part('Hat',0x96612b,Math.cos(t)*.362,.146,-Math.sin(t)*.362,.653,.012,.014,-.393,t)}
  ring('Hat',straw,.27,.192,.05);
  part('Sheath',ink,.292,-.071,-.452,.096,.11,1.63,0,-.554,-.163);
  part('Sheath',brass,.659,-.187,-1.046,.102,.119,.099,0,-.554,-.163)
 }else if(armor){
  ring('Hat',ink,.051,.68,.295,.68,.47);ring('Hat',trim,0,.691,.056);
  for(let s of [-1,1])part('Hat',brass,s*.244,.204,.184,.104,boss?.64:.4,.098,-s*.71,0,0,.2);
  part('Hat',trim,0,.104,.323,.128,.128,.042,.785)
 }else if(bow){
  ring('Hat',0x744629,.028,.862,.207,.86,.4);ring('Hat',trim,-.061,.88,.034);
  part('Chest',0x553222,.153,0,-.299,.265,.83,.225,-.42);
  for(let i=0;i<3;i++)part('Chest',straw,.278+.064*i,.317,-.288,.03,.655,.033,-.42)
 }else{
  ring('Hat',0xd44820,-.017,.48,.086);ring('Hat',ink,.078,.345,.131,.387,.6);
  ring('Hat',ink,.192,.144,.16)
 }
 if(bow){
  for(let s of [-1,1]){
   part('Weapon',0x995229,0,s*.375,-.121,.066,.811,.07,0,0,-s*.311);
   part('Weapon',0xffdb98,0,s*.381,-.239,.012,.762,.014)
  }
 }else{
  const length=boss?1.58:1.342;doc.nodes[ix.Tip].translation[2]=.176+length;
  part('Weapon',ink,0,0,-.053,.081,.082,.497);part('Weapon',brass,0,0,.176,.201,.196,.036);
  part('Weapon',brass,0,0,-.305,.088,.088,.05);
  for(let j=0;j<3;j++){
   part('Weapon',steel,.009*j*j,0,.176+length*(j+.5)/3,.075,.057,length/3+.006,0,.041*j);
   part('Weapon',0xffffff,.009*j*j-.032,.013,.176+length*(j+.5)/3,.016,.058,length/3+.006,0,.041*j)
  }
 }
 doc.nodes.push({mesh:0,skin:0,name:type});doc.scenes[0].nodes.push(names.length);
 doc.meshes=[{primitives:[{attributes:{POSITION:attr(pos,'VEC3',false,true),NORMAL:attr(normal,'VEC3'),COLOR_0:attr(color,'VEC3'),JOINTS_0:attr(joints,'VEC4',true),WEIGHTS_0:attr(weights,'VEC4'),_DYE:attr(dyes,'SCALAR')}}]}];
 doc.skins=[{skeleton:0,joints:names.map(n=>ix[n]),inverseBindMatrices:attr(doc.nodes.slice(0,-1).flatMap((node,i)=>new T.Matrix4().makeTranslation(...(node.name==='Tip'?origin.Weapon.clone().add(new V(...node.translation)):origin[node.name]).clone().negate().toArray()).toArray()),'MAT4')}]
});

// Body channels in radians. Weapon orientation is keyed in character space,
// then converted to local wrist space for glTF export.
let clips=[];
const quat=(x=0,y=0,z=0)=>new Q().setFromEuler(new T.Euler(x,y,z,'YXZ'));
function pose({down=0,shift=0,lean=.052,yaw=-.12,roll=0,tilt=0,hip=0,arm=.28,el=.45,other=.15,left=.35,spread=-.13,blade=-.92,pitch=.26,legs=[.27,.03],knees=[.36,.32],wide=.158,side=0,look=0}={}){
 let q={Hips:quat(hip,yaw*.28,tilt),Spine:quat(lean*.57,yaw*.37,roll*.6),Chest:quat(lean*.43,yaw*.35,roll*.4),
 Neck:quat(-lean*.18,-yaw*.18),Head:quat(-lean*.37,-yaw*.43+look,-roll*.4),
 UpperArmR:quat(-arm,0,spread),ForearmR:quat(-el,0,.08),HandR:quat(0),
 UpperArmL:quat(-other,0,.17),ForearmL:quat(-left,0,-.21),HandL:quat(-.08),
 Coat:quat(.11+.22*lean,-yaw*.25),Hat:quat(.055+lean*.11),Sheath:quat(-.1,-.16*yaw),
 Scarf:quat(.03,-.36*yaw),Tail:quat(.09,.1)};
 ['R','L'].forEach((k,i)=>{
 let s=i?1:-1;
 q['Thigh'+k]=quat(-legs[i],s*.11,s*wide+side);q['Shin'+k]=quat(knees[i]);q['Foot'+k]=quat(legs[i]-knees[i],0,-s*wide-side)
 });
 let hand=new Q();for(let b of ['Hips','Spine','Chest','UpperArmR','ForearmR','HandR'])hand.multiply(q[b]);
 q.Weapon=hand.invert().multiply(quat(pitch,blade));
 return {p:[shift,.733-down,0],q}
}
function clip(name,time,keys,markers={}){
 clips.push({name,time,keys:keys.map(([u,v])=>[u*time,pose(v)]),markers})
}
function saveClips(group){
 file('animations/'+group,(doc,attr)=>{
 doc.animations=clips.map(({name,time,keys,markers})=>{
 let a={name,channels:[],samplers:[],extras:{markers,duration:time}},input=attr(keys.map(k=>k[0]),'SCALAR',false,true);
 function track(b,path,data){
 a.channels.push({sampler:a.samplers.length,target:{node:ix[b],path}});
 a.samplers.push({input,output:attr(data,path==='rotation'?'VEC4':'VEC3'),interpolation:'LINEAR'})
 }
 track('Hips','translation',keys.flatMap(k=>k[1].p));
 for(let b in keys[0][1].q){
  let last;track(b,'rotation',keys.flatMap(k=>{let q=k[1].q[b],sign=last&&q.dot(last)<0?-1:1;last=q.clone();if(sign<0)last.fromArray(q.toArray().map(x=>-x));return last.toArray()}))
 }return a
 })
 });clips=[]
}
const idle={arm:.08,el:.23,blade:-.74,pitch:.175,yaw:.08,wide:.099,legs:[.16,.11],knees:[.24,.25]},
 ready={down:.051,lean:.13,yaw:-.32,arm:.68,el:.71,blade:.35,pitch:-.24,other:.65,left:.72,legs:[.69,.02],knees:[.6,.51],wide:.245};
for(let [n,a] of [['Idle',idle],['CombatIdle',ready]])clip(n,2.48,[[0,a],[.4,{...a,down:(a.down||0)-.015,lean:.01,arm:a.arm+.066,pitch:a.pitch-.07,look:.14}],[.74,{...a,shift:.025,look:-.06}],[1,a]]);
for(let [n,dir,side] of [['Walk',1,0],['Run',1,0],['Back',-1,0],['StrafeR',0,-1],['StrafeL',0,1]]){
 let run=n==='Run',keys=[];
 for(let j=0;j<=8;j++){
  let t=j*pi/4,c=Math.cos(t),s=Math.sin(t),f=run?.81:.49,k=[.32+.81*Math.max(0,-s),.32+.81*Math.max(0,s)];
  keys.push([j/8,{...idle,down:(run?.063:.039)-s*s*(run?.054:.026),lean:run?.316:.137,shift:s*.041,roll:s*.054,yaw:c*.22,arm:.49-c*.52,el:run?.74:.46,
    other:.33+c*(run?.88:.59),left:run?.84:.53,blade:-1.61-c*.56,pitch:.07+.18*s,
    knees:k,legs:[k[0]*.56+dir*f*c,k[1]*.56-dir*f*c],wide:.28-side*c*.265}])
 }clip(n,run?.515:.83,keys,{footR:0,footL:.5*(run?.515:.83)})
}
const low={...ready,down:.165,lean:.39,knees:[1.12,.92],legs:[.96,.15]};
for(let s of [-1,1]){
 clip(s<0?'TurnR':'TurnL',.28,[[0,ready],[.47,{...low,shift:s*.095,yaw:s*.67,look:s*.39,side:-s*.22}],[1,ready]]);
 for(let side of [false,true])clip('Dodge'+(side?s>0?'L':'R':s>0?'F':'B'),.26,[[0,ready],[.23,{...low,down:.193,lean:side?.37:.55*s,roll:side?-.44*s:.16,blade:-1.7,arm:.3}],[.62,{...low,lean:.39*s,arm:-.58,other:.58,blade:-2.06,pitch:.3,wide:.49,legs:[.97,-.4],roll:side?-.53*s:0}],[1,ready]])
}
clip('Start',.17,[[0,idle],[.42,low],[1,{...ready,arm:.29,lean:.29,legs:[.13,.89]}]]);
clip('Stop',.23,[[0,{...ready,lean:.26}],[.46,{...low,lean:-.09}],[1,ready]]);
clip('Stance',.34,[[0,idle],[.5,{...low,arm:.31,blade:-.68}],[1,ready]]);
saveClips('movement');
const guard={...ready,yaw:-.18,arm:1.03,el:.84,other:.93,blade:1.27,pitch:-.46,lean:.16},
 raised={...low,lean:-.13,arm:1.91,el:.69,other:1.48,left:.7,blade:-1.33,pitch:-1.04,spread:-.35,yaw:-.83},
 contact={...ready,arm:1.36,el:.245,other:.81,lean:.21,yaw:.04,blade:.183,pitch:-.03,spread:.036};
function strike(n,t,b,c,e,w,m,f,r){
 clip(n,t,[[0,ready],[b*.45/t,{...w,arm:w.arm*.8,yaw:w.yaw*.8,down:.098}],[b/t,w],[c/t,m],[e/t,f],[(e+(t-e)*.34)/t,r],[1,ready]],{attackStart:0,activeStart:b,bladeContact:c,activeEnd:e,recoveryEnd:t})
}
const right={...ready,spread:-.52,arm:1.23,yaw:-.71,blade:-1.46,pitch:-.32,other:.39},
 across={...low,yaw:.82,arm:1.11,el:.4,lean:.32,blade:1.55,pitch:.28,spread:.32,other:-.21};
strike('Light1',.4,.12,.161,.20,right,contact,across,{...across,lean:.16,arm:.87,blade:1.82});
strike('Light2',.43,.12,.167,.22,{...across,shift:.08,pitch:.44,legs:[.04,.71]},{...contact,lean:.09,shift:-.072,pitch:-.12,other:-.23},{...right,blade:-1.71,arm:1.62,pitch:-.43},{...right,yaw:-.9,blade:-1.99});
strike('Light3',.61,.18,.245,.30,{...raised,blade:-.81,other:1.79},{...contact,down:.128,other:1.17,pitch:.08},{...across,blade:.95,lean:.45,pitch:.59},{...low,arm:.73,blade:1.29,other:.38,pitch:.37});
strike('Heavy',.98,.365,.449,.544,{...raised,yaw:-1.18,arm:1.73,blade:-2.04,pitch:-.65,shift:-.102},{...contact,down:.092,lean:.31,other:1.21,shift:.047,pitch:.047},{...across,blade:1.92,lean:.45,roll:-.21,down:.196},{...low,blade:2.17,yaw:.96,arm:.61,el:.41,pitch:.43});
strike('Thrust',1,.49,.62,.72,{...low,arm:.57,blade:.15,pitch:.02,yaw:-.64},{...contact,arm:1.68,lean:.32,el:.04},contact,low);
strike('Leap',1,.49,.62,.72,raised,{...contact,lean:.46},{...low,pitch:.73,blade:.11},low);
const draw={...ready,arm:1.41,el:.07,other:.63,left:1.47,blade:0,pitch:0,yaw:.39};
strike('Bow',1,.49,.62,.72,draw,{...draw,other:-.31},draw,idle);
const recoil={...guard,down:.097,lean:-.23,yaw:.36,pitch:-.61,roll:-.17},
 flinch={...ready,lean:-.34,arm:.27,blade:-1.89,roll:.3,yaw:.43,other:-.51},
 knee={...low,lean:.82,down:.332,arm:-.58,el:.32,blade:-1.76,pitch:.25,other:-.73,legs:[1.58,.14],knees:[1.63,1.64],wide:.17};
for(let [n,t,a,b,c] of [['Parry',.25,ready,{...guard,blade:.96,pitch:-.68},guard],['Block',.63,guard,{...guard,down:.061},guard],['BlockImpact',.21,guard,recoil,guard],['Perfect',.215,guard,{...guard,arm:1.86,blade:-.57,yaw:-.59},right],['CounterReady',.28,right,{...right,lean:.12},ready],['Hit',.24,ready,flinch,ready],['HeavyHit',.4,ready,{...flinch,lean:-.65,roll:.38},low],['GuardRecoil',.49,guard,flinch,low],['Stagger',.95,flinch,knee,ready],['Break',.38,flinch,{...knee,lean:.59},knee],['Kneel',1.1,knee,{...knee,lean:.69,roll:.11},knee]]){
 clip(n,t,[[0,a],[n==='Parry'?.28:.39,b],[1,c]])
}
const fallen={...flinch,down:.525,lean:0,roll:.1,hip:-1.51,knees:[.28,.47],legs:[.03,.21],blade:-2};
clip('Death',.88,[[0,flinch],[.23,{...flinch,hip:-.52}],[.69,fallen],[.81,{...fallen,down:.47}],[1,fallen]]);
clip('Knockdown',.59,[[0,ready],[.34,{...flinch,hip:-.64}],[1,fallen]]);
clip('GetUp',.77,[[0,fallen],[.52,low],[1,ready]]);
saveClips('combat');
for(let [n,t,w,m,f] of [['Front',1.53,right,{...contact,down:.15,pitch:.114},across],['Rear',1.69,{...across,lean:.17},{...contact,pitch:.095,down:.13},right],['Elite',1.91,{...raised,blade:-1.18},{...contact,lean:.31,pitch:.16},{...across,down:.165,pitch:.48}],['Lord',2.64,{...raised,blade:-.34,arm:2.29,other:2.1},{...contact,arm:1.52,lean:.31,pitch:-.14},{...low,arm:1.16,blade:.16,pitch:.54}],['Safe',1.35,guard,contact,low]]){
 let markers={align:0,windup:.23*t,weapon_contact:.435*t,bladeContact:.499*t,cut_or_impact:.499*t,cut:.499*t,bloodBurst:.499*t,detachPart:.535*t,release:.639*t,ragdoll_start:.675*t,ragdollStart:.675*t,return_control:t};
 clip('Finish'+n,t,[[0,ready],[.23,low],[.38,w],[.435,{...w,blade:w.blade*.62}],[.499,m],[.592,f],[.675,{...f,lean:.28}],[.83,{...low,blade:f.blade,arm:.36}],[1,ready]],markers);
 clip('Victim'+n,t,[[0,knee],[.23,{...knee,lean:.57}],[.435,{...knee,lean:.29,down:.21}],[.499,{...knee,lean:.39,down:.199}],[.535,{...knee,lean:n==='Rear'?.67:-.21,roll:n==='Elite'?.34:.12}],[.675,{...flinch,lean:n==='Rear'?.56:-.46,down:.238,hip:n==='Rear'?.14:-.12}],[1,fallen]],markers)
}
saveClips('execution');
fs.writeFileSync('assets/pack.js','window.RoninPack='+JSON.stringify(pack)+';');
