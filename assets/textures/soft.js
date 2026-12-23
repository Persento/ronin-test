function softMap(T){
 let a=document.createElement('canvas');a.width=a.height=64;let c=a.getContext('2d'),g=c.createRadialGradient(32,32,1,32,32,32);
 g.addColorStop(0,'#fff');g.addColorStop(.46,'#ffffff94');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,64,64);return new T.CanvasTexture(a)
}
