function makeRoninAudio({getSave,biome,now:getTime}){
 const {max,sin,random:rand}=Math;
// AudioManager — sintesis nada, derau dan resonansi logam
class AudioManager{
 start(){
  if(!window.AudioContext&&!window.webkitAudioContext)return;
  if(!this.ctx)try{
   let c=this.ctx=new (window.AudioContext||window.webkitAudioContext)();
   this.master=c.createGain();let comp=c.createDynamicsCompressor();this.master.connect(comp);comp.connect(c.destination);
   this.noise=c.createBuffer(1,c.sampleRate*.7,c.sampleRate);
   let a=this.noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=rand()*2-1;
   this.level()
  }catch{this.ctx=null;return}
  if(!this.wind){
   let c=this.ctx,source=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();
   let buf=c.createBuffer(1,c.sampleRate*4,c.sampleRate),data=buf.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=rand()*2-1;
   source.buffer=buf;source.loop=true;filter.type='lowpass';filter.Q.value=.6;filter.frequency.value=520;
   gain.gain.value=.057;source.connect(filter);filter.connect(gain);gain.connect(this.master);source.start();
   this.wind={filter,gain}
  }
  if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
 }
 ambience(dt){
  if(!this.wind||!this.ctx)return;
  if((this.pulse=(this.pulse||0)-dt)>0)return;
  this.pulse=.25;let now=this.ctx.currentTime;
  this.wind.filter.frequency.setTargetAtTime([490,1450,365,405][biome()]+125*sin(getTime()*.53)+54*sin(getTime()*.91),now,.32);
  this.wind.gain.gain.setTargetAtTime(document.hidden?0:.055+.013*sin(getTime()*.96),now,.29)
 }
 level(){if(this.ctx)this.master.gain.value=getSave().mute?0:getSave().volume*.006}
 play(name,variant=0){
  let c=this.ctx;if(!c||getSave().mute)return;
  const tone=(hz,time,vol,end=.65,delay=0,type='sine')=>{
   let t=c.currentTime+delay,g=c.createGain(),freq=hz*(.958+rand()*.084),o=type==='noise'?c.createBufferSource():c.createOscillator(),param;
   if(type==='noise'){o.buffer=this.noise;let f=c.createBiquadFilter();f.type='bandpass';o.connect(f);param=f.frequency;f.connect(g)}
   else{o.type=type;param=o.frequency;o.connect(g)}
   param.setValueAtTime(freq,t);param.exponentialRampToValueAtTime(max(24,freq*end),t+time);
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+time);
   g.connect(this.master);o.start(t);o.stop(t+time+.02)
  };
  const hiss=(f,t,v,k=.21)=>tone(f,t,v,k,0,'noise');
  switch(name){
   case 'step':hiss([680,1350,460,990][biome()],.16,.142);tone(118,.084,.032);break;
   case 'slash':hiss(3400-variant*630,.33,.47);tone(225-variant*32,.154,.08,.29);break;
   case 'heal':tone(659,.36,.13,.98);tone(989,.5,.12,.98,.09);break;
   case 'draw':hiss(1750,.174,.19,3);break;
   case 'heavy':tone(84,.37,.48,.37);hiss(918,.31,.58);break;
   case 'cut':hiss(1450,.22,.46);tone(137,.21,.29,.33);break;
   case 'parry':for(let f of [1090,1720,2615,3720])tone(f,.64,.125,.99);hiss(5200,.23,.7);tone(162,.25,.23);break;
   case 'block':tone(339,.29,.2,.92,0,'triangle');tone(543,.25,.15,.9);hiss(1085,.16,.36);break;
   case 'break':case 'finish':tone(173,.6,.49,.2);hiss(2342,.45,.62);tone(name==='finish'?798:424,.64,.16,.92,.085);break;
   case 'dodge':hiss(822,.32,.44);break;
   case 'damage':tone(171,.42,.43,.32,0,'triangle');hiss(512,.32,.57);break;
   case 'wave':case 'spawn':case 'boss':tone(name==='boss'?81:163,.88,.33,.52);tone(name==='wave'?490:248,.74,.113,.98,.142);break;
   case 'danger':tone(257,.38,.16,1.5,0,'triangle');tone(270,.44,.16,1.4,.1);break;
   case 'warn':tone(671,.19,.093,1.15);break;
   default:tone(640,.113,.16,.8);tone(980,.139,.07,.91,.046)
  }
 }
}
return new AudioManager()
}