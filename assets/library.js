// Reader for the packed, uncompressed glTF 2.0 subset emitted by forge.cjs.
const library={models:{},clips:{},fallback:false};
async function loadLibrary(){
 const T=THREE;
 let backup;
 async function read(path){
  if(location.protocol!=='file:'){
   try{
    let r=await fetch('assets/'+path+'.glb',{signal:AbortSignal.timeout(8000)});
    if(!r.ok)throw Error(path);
    return parse(await r.arrayBuffer())
   }catch(e){console.warn('Memuat salinan lokal',path)}
  }
  backup??=new Promise((ok,no)=>{let s=document.createElement('script');s.onload=ok;s.onerror=no;s.src='assets/pack.js';document.head.append(s)});
  await backup;return parse(Uint8Array.from(atob(window.RoninPack[path]),ch=>ch.charCodeAt(0)).buffer)
 }
 function parse(buf){
  let view=new DataView(buf);if(view.getUint32(0,true)!==0x46546c67||view.getUint32(8,true)!==buf.byteLength)throw Error('GLB');
  let len=view.getUint32(12,true),g=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,len)));
  g.data=i=>{let a=g.accessors[i],v=g.bufferViews[a.bufferView],C=({5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[a.componentType];
   return new C(buf,28+len+(v.byteOffset||0)+(a.byteOffset||0),a.count*({SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16})[a.type])};
  return g
 }
 await Promise.all(['ronin','bandit','samurai','archer','boss'].map(async n=>{
  let g=await read('characters/'+n),attr=g.meshes[0].primitives[0].attributes,geometry=new T.BufferGeometry();
  for(let [name,k,s]of [['position','POSITION',3],['normal','NORMAL',3],['color','COLOR_0',3],['skinIndex','JOINTS_0',4],['skinWeight','WEIGHTS_0',4]])geometry.setAttribute(name,new T.BufferAttribute(g.data(attr[k]),s));
  let skin=g.skins[0],mat=g.data(skin.inverseBindMatrices);
  library.models[n]={geometry,dyes:g.data(attr._DYE),nodes:skin.joints.map(i=>g.nodes[i]),inverses:skin.joints.map(i=>new T.Matrix4().fromArray(mat,i*16))}
 }));
 for(let f of ['movement','combat','execution']){
  try{
   let g=await read('animations/'+f);for(let a of g.animations){
    let tracks=a.channels.map(c=>{
     let s=a.samplers[c.sampler],rot=c.target.path==='rotation';
     return new (rot?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack)(g.nodes[c.target.node].name+(rot?'.quaternion':'.position'),g.data(s.input),g.data(s.output))
    });
    let clip=new T.AnimationClip(a.name,a.extras.duration,tracks);clip.events=a.extras.markers;library.clips[a.name]=clip
   }
  }catch(err){if(f!=='execution')throw err;library.fallback=true}
 }
 if(library.fallback){
  for(let [n,src] of [['FinishSafe','Light1'],['VictimSafe','HeavyHit']]){
   let c=library.clips[n]=library.clips[src].clone();c.name=n;
   for(let t of c.tracks)t.scale(1.4/c.duration);c.duration=1.4;
   c.events={align:0,windup:.29,weapon_contact:.49,cut_or_impact:.56,detachPart:.71,release:.86,ragdoll_start:.95,return_control:1.4}
  }
 }
 // V5 keeps the V4 clip namespace intact. Blender's joint table is not node order.
 const model=await read('characters/ronin-v5.1'),skin=model.skins[0],mat=model.data(skin.inverseBindMatrices);
 const nodes=skin.joints.map(i=>({...model.nodes[i],children:(model.nodes[i].children||[]).map(c=>skin.joints.indexOf(c))}));
 const parts={};
 for(const mesh of model.meshes){
  let p=mesh.primitives[0],attr=p.attributes,g=new T.BufferGeometry();
  for(let [name,k,s] of [['position','POSITION',3],['normal','NORMAL',3],['color','COLOR_0',3],['skinIndex','JOINTS_0',4],['skinWeight','WEIGHTS_0',4]]){
   g.setAttribute(name,new T.BufferAttribute(model.data(attr[k]),s))
  }
  g.setIndex(new T.BufferAttribute(model.data(p.indices),1));
  const key=mesh.name.startsWith('Katana')?'Weapon':mesh.name==='Saya'?'Sheath':'body';
  if(key!=='body'){
   let inv=new T.Matrix4().fromArray(mat,16*nodes.findIndex(n=>n.name===key));
   g.applyMatrix4(inv);g.deleteAttribute('skinWeight');g.deleteAttribute('skinIndex')
  }
  parts[key]={geometry:g,dyes:model.data(attr._DYE)}
 }
 library.models.ronin={...parts.body,parts,nodes,inverses:nodes.map((_,i)=>new T.Matrix4().fromArray(mat,i*16))};
 library.travel={"WalkToRun":[0.0,0.014,0.028,0.042,0.056,0.07,0.084,0.098,0.112,0.126,0.14,0.154,0.168,0.182,0.196,0.21,0.224,0.238,0.252,0.266,0.28,0.294,0.308,0.322,0.336,0.35,0.364,0.378,0.392,0.406,0.42,0.434,0.448,0.462,0.476,0.49,0.504,0.518,0.532,0.546,0.56,0.574,0.588,0.602,0.616,0.63,0.644,0.658,0.672,0.686,0.7,0.714,0.728,0.742,0.756,0.77,0.784,0.798,0.812,0.826,0.84,0.854,0.868,0.882,0.896,0.91,0.924,0.938,0.952,0.966,0.98,0.994,1.008,1.022,1.036,1.05,1.064,1.078,1.092,1.106,1.12,1.134,1.148,1.162,1.176,1.19,1.204,1.218,1.232,1.246,1.26,1.274,1.288,1.302,1.316,1.33,1.344,1.358,1.372,1.386,1.4,1.414,1.428,1.442,1.456,1.47,1.484,1.498,1.512,1.526001,1.540004,1.554014,1.568034,1.582066,1.596113,1.610179,1.624267,1.638379,1.652519,1.666689,1.680893,1.695133,1.709413,1.723734,1.738101,1.752516,1.766982,1.781502,1.796079,1.810715,1.825414,1.840178,1.855011,1.869915,1.884893,1.899949,1.915085,1.930304,1.945609,1.961003,1.97649,1.992072,2.007752,2.023533,2.039419,2.055413,2.071518,2.087736,2.104072,2.120529,2.137109,2.153817,2.170655,2.187626,2.204736,2.221986,2.23938,2.256922,2.274616,2.292465,2.310472,2.328643,2.346979,2.365486,2.384167,2.403026,2.422067,2.441294,2.460711,2.480323,2.500133,2.520147,2.540367,2.560799,2.581448,2.602317,2.623411,2.644735,2.666294,2.688093,2.710136,2.732428,2.754975,2.777781,2.800852,2.824192,2.847808,2.871704,2.895885,2.920358,2.945127,2.970199,2.995578,3.021271,3.047284,3.073621,3.100288,3.127292,3.154639,3.182333,3.210381,3.238789,3.267562,3.296706,3.326226,3.356129,3.38642,3.417104,3.448186,3.479671,3.511565,3.543872,3.576597,3.609744,3.643316,3.677318,3.711752,3.746622,3.781929,3.817676,3.853864,3.890494,3.927564,3.965076,4.003027,4.041414,4.080235,4.119486,4.15916,4.199252,4.239753,4.280656,4.321951,4.363624,4.405665,4.448058,4.490787,4.533836,4.577186,4.620815,4.664704,4.708827,4.75316,4.797676,4.842349,4.887148,4.932044,4.977006,5.022,5.067,5.112,5.157,5.202,5.247,5.292,5.337,5.382,5.427,5.472,5.517,5.562,5.607,5.652,5.697,5.742,5.787,5.832,5.877,5.922,5.967,6.012,6.057,6.102,6.147,6.192,6.237,6.282,6.327,6.372,6.417,6.462,6.507,6.552,6.597,6.642,6.687,6.732,6.777,6.822,6.867,6.912,6.957,7.002,7.047,7.092,7.137,7.182,7.227,7.272,7.317,7.362,7.407,7.452,7.497,7.542,7.587,7.632,7.677,7.722,7.767,7.812,7.857,7.902,7.947,7.992,8.037,8.082,8.127,8.172,8.217,8.262,8.307,8.352,8.397,8.442,8.487,8.532,8.577,8.622,8.667,8.712,8.757,8.802,8.847,8.892,8.937,8.982,9.027,9.072,9.117,9.162,9.207,9.252,9.297,9.342,9.387,9.432,9.477,9.522,9.567,9.612,9.657,9.702,9.747,9.792,9.837,9.882,9.927,9.972,10.017,10.062,10.107,10.152,10.197,10.242,10.287,10.332,10.377,10.422],"RunToIdle":[-0.0,0.045,0.09,0.135,0.18,0.225,0.27,0.315,0.36,0.405,0.45,0.495,0.54,0.585,0.63,0.675,0.72,0.765,0.81,0.855,0.9,0.945,0.99,1.035,1.08,1.125,1.17,1.215,1.26,1.305,1.35,1.395,1.44,1.485,1.53,1.575,1.62,1.665,1.71,1.755,1.8,1.845,1.89,1.935,1.98,2.025,2.07,2.115,2.16,2.205,2.25,2.295,2.34,2.385,2.43,2.475,2.52,2.565,2.61,2.655,2.7,2.744994,2.789956,2.834852,2.879651,2.924324,2.96884,3.013173,3.057296,3.101185,3.144814,3.188164,3.231213,3.273942,3.316335,3.358376,3.400049,3.441344,3.482247,3.522748,3.56284,3.602514,3.641765,3.680586,3.718973,3.756924,3.794436,3.831506,3.868136,3.904324,3.940071,3.975378,4.010248,4.044682,4.078684,4.112256,4.145403,4.178128,4.210435,4.242329,4.273814,4.304896,4.33558,4.365871,4.395774,4.425294,4.454438,4.483211,4.511619,4.539667,4.567361,4.594708,4.621712,4.648379,4.674716,4.700729,4.726422,4.751801,4.776873,4.801642,4.826115,4.850296,4.874192,4.897808,4.921148,4.944219,4.967025,4.989572,5.011864,5.033907,5.055706,5.077265,5.098589,5.119683,5.140552,5.161201,5.181633,5.201853,5.221867,5.241677,5.261289,5.280706,5.299933,5.318974,5.337833,5.356514,5.375021,5.393357,5.411528,5.429535,5.447384,5.465078,5.48262,5.500014,5.517264,5.534374,5.551345,5.568183,5.584891,5.601471,5.617928,5.634264,5.650482,5.666587,5.682581,5.698467,5.714248,5.729928,5.74551,5.760997,5.776391,5.791696,5.806915,5.822051,5.837107,5.852085,5.866989,5.881822,5.896586,5.911285,5.925921,5.940498,5.955018,5.969484,5.983899,5.998266,6.012587,6.026867,6.041107,6.055311,6.069481,6.083621,6.097733,6.111821,6.125887,6.139934,6.153966,6.167986,6.181996,6.195999,6.21,6.224,6.238,6.252,6.266,6.28,6.294,6.308,6.322,6.336,6.35,6.364,6.378,6.392,6.406,6.42,6.434,6.448,6.462,6.476,6.49,6.504,6.518,6.532,6.546,6.56,6.574,6.588,6.602,6.616,6.63,6.644,6.658,6.672,6.686,6.7,6.714,6.728,6.742,6.756,6.77,6.784,6.798,6.812,6.826,6.84,6.854,6.868,6.882,6.896,6.91,6.924,6.938,6.952,6.966,6.98,6.994,7.008,7.022,7.036,7.05,7.064,7.078,7.092,7.106,7.12,7.134,7.148,7.162,7.176,7.19,7.204,7.218,7.231815,7.245839,7.259943,7.273999,7.287875,7.301442,7.314572,7.327135,7.339,7.350389,7.361568,7.372475,7.383047,7.393224,7.402942,7.412141,7.420758,7.428732,7.436,7.442614,7.448633,7.454008,7.45869,7.462631,7.465782,7.468093,7.469515,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47,7.47]};
 const anim=await read('animations/ronin-v5.1');
 for(const a of anim.animations){
  let tracks=[];
  for(let c of a.channels){
   let n=anim.nodes[c.target.node].name,s=a.samplers[c.sampler],rot=c.target.path==='rotation';
   if(!rot&&(c.target.path!=='translation'||!['Hips','Sheath','Weapon','Base','Tip'].includes(n)))continue;
   tracks.push(new (rot?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack)(n+(rot?'.quaternion':'.position'),anim.data(s.input),anim.data(s.output)))
  }
  // The scenery advances in world space. Remove baked Blender travel exactly once.
  if(library.travel[a.name]){
   const hips=tracks.find(t=>t.name==='Hips.position'),distance=library.travel[a.name];
   if(hips.times.length!==distance.length)throw Error(a.name+' root samples');
   for(let i=0;i<distance.length;i++)hips.values[3*i+2]-=distance[i]
  }
  let name='V5'+a.name,clip=new T.AnimationClip(name,a.extras.duration,tracks);
  clip.events=a.extras.markers;library.clips[name]=clip
 }
 delete window.RoninPack
}
