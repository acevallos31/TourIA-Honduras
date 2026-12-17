/* Los tres modelos son maquetas ARTISTICAS, no reproducciones fieles de sitios reales. */
(function(){
 const scenes={
  copan:{name:'Copán Ruinas',message:'Representación ilustrativa de arquitectura escalonada.',parts:[
   ['a-box',{position:'0 .05 0',width:'1.25',height:'.1',depth:'1',color:'#6f5e4c'}],
   ['a-box',{position:'0 .17 0',width:'1',height:'.16',depth:'.83',color:'#b1a188'}],
   ['a-box',{position:'0 .31 0',width:'.85',height:'.13',depth:'.7',color:'#aa9274'}],
   ['a-box',{position:'0 .44 0',width:'.68',height:'.13',depth:'.55',color:'#b7a182'}],
   ['a-box',{position:'0 .56 0',width:'.45',height:'.15',depth:'.35',color:'#ccad83'}],
   ['a-box',{position:'0 .69 0',width:'.20',height:'.13',depth:'.2',color:'#6f5340'}],
   ['a-box',{position:'0 .22 .46',width:'.2',height:'.09',depth:'.12',color:'#ded0bb'}],
   ['a-box',{position:'0 .34 .40',width:'.2',height:'.08',depth:'.12',color:'#ded0bb'}],
   ['a-box',{position:'0 .46 .33',width:'.2',height:'.08',depth:'.12',color:'#ded0bb'}]
  ]},
  omoa:{name:'Fortaleza de San Fernando',message:'Maqueta esquemática de una fortaleza histórica.',parts:[
   ['a-box',{position:'0 .04 0',width:'1.3',height:'.08',depth:'1.1',color:'#678877'}],
   ['a-box',{position:'0 .22 -.44',width:'1.15',height:'.29',depth:'.13',color:'#c8b391'}],
   ['a-box',{position:'0 .22 .44',width:'1.15',height:'.29',depth:'.13',color:'#bdaa84'}],
   ['a-box',{position:'-.53 .22 0',width:'.13',height:'.29',depth:'.96',color:'#ceb796'}],
   ['a-box',{position:'.53 .22 0',width:'.13',height:'.29',depth:'.96',color:'#ceb796'}],
   ['a-cylinder',{position:'-.51 .29 -.42',radius:'.16',height:'.47',color:'#e0c69f'}],
   ['a-cylinder',{position:'.51 .29 -.42',radius:'.16',height:'.47',color:'#e0c69f'}],
   ['a-cylinder',{position:'-.51 .29 .42',radius:'.16',height:'.47',color:'#d0b38d'}],
   ['a-cylinder',{position:'.51 .29 .42',radius:'.16',height:'.47',color:'#d0b38d'}],
   ['a-box',{position:'0 .10 0',width:'.5',height:'.12',depth:'.25',color:'#8c795b'}]
  ]},
  pico:{name:'Parque Nacional Pico Bonito',message:'Montañas estilizadas con árboles de bosque tropical.',parts:[
   ['a-cylinder',{position:'0 .025 0',radius:'.66',height:'.05',color:'#729a70'}],
   ['a-cone',{position:'-.15 .36 -.12','radius-bottom':'.46','radius-top':'0',height:'.7',color:'#4f8061'}],
   ['a-cone',{position:'.24 .26 -.16','radius-bottom':'.37','radius-top':'0',height:'.52',color:'#619d6d'}],
   ['a-cone',{position:'-.15 .71 -.12','radius-bottom':'.13','radius-top':'0',height:'.13',color:'#d5d9c8'}],
   ['a-cylinder',{position:'-.43 .12 .34',radius:'.027',height:'.22',color:'#775b41'}],
   ['a-cone',{position:'-.43 .32 .34','radius-bottom':'.15','radius-top':'0',height:'.32',color:'#246647'}],
   ['a-cylinder',{position:'.4 .11 .29',radius:'.023',height:'.2',color:'#775b41'}],
   ['a-cone',{position:'.4 .28 .29','radius-bottom':'.12','radius-top':'0',height:'.29',color:'#2a7650'}]
  ]}
 };
 // Procedural details use only original geometry, shared by both viewers.
 const box=(x,y,z,w,h,d,color)=>['a-box',{position:[x,y,z].join(' '),width:String(w),height:String(h),depth:String(d),color}];
 const sphere=(x,y,z,scale,color)=>['a-sphere',{position:[x,y,z].join(' '),radius:'1',scale,color,'segments-width':'12','segments-height':'8'}];
 for(let i=0;i<10;i++) {
  scenes.copan.parts.push(box(0,.12+i*.045,.54-i*.027,.24,.045,.075,i%2?'#c7b99d':'#a99a80'));
 }
 for(let level=0;level<4;level++) {
  const w=1-level*.16;
  for(let i=0;i<7;i++) scenes.copan.parts.push(box(-w/2+w*(i+.5)/7,.19+level*.13,.42-level*.07,w/8,.035,.025,'#8e806b'));
 }
 for(let i=0;i<10;i++) {
  for(const z of [-.44,.44]) scenes.omoa.parts.push(box(-.49+i*.109,.39,z,.065,.065,.12,'#bda584'));
 }
 for(const x of [-.51,.51]) for(const z of [-.42,.42]) {
  for(let i=0;i<6;i++){const a=i*Math.PI/3;scenes.omoa.parts.push(box(x+.12*Math.cos(a),.55,z+.12*Math.sin(a),.055,.06,.055,'#c8b391'));}
 }
 scenes.pico.message='Relieve irregular, bosque tropical y curso de agua ilustrativos; no es un mapa topográfico.';
 const p=scenes.pico.parts;
 p[1]=sphere(-.18,.19,-.12,'.43 .49 .39','#37694b');
 p[2]=sphere(.25,.13,-.14,'.34 .35 .33','#54835a');
 p[3]=sphere(-.08,.34,-.23,'.22 .34 .22','#456f4e');
 p[5]=sphere(-.43,.28,.34,'.11 .14 .11','#246647');
 p[7]=sphere(.4,.25,.29,'.10 .13 .10','#2a7650');
 for(let i=0;i<18;i++){
  const a=i*2.399963, radius=.36+.19*((i%4)/3);
  const x=Math.cos(a)*radius,z=Math.sin(a)*radius;
  p.push(sphere(x,.10+(i%3)*.025,z,'.075 .11 .075',i%2?'#2b7047':'#438752'));
 }
 for(let i=0;i<9;i++)p.push(box(.06+Math.sin(i*.65)*.07,.058,.10+i*.055,.065,.012,.08,'#67b9bd'));
 p.push(box(.06,.18,.08,.045,.24,.025,'#a8dfe1'));
 function createScene(target,id,animation){const chosen=typeof id==='string'&&Object.prototype.hasOwnProperty.call(scenes,id)?scenes[id]:scenes.copan;target.innerHTML='';const base=document.createElement('a-entity');base.setAttribute('id','touria-model');base.setAttribute('scale',animation?'1 1 1':'.85 .85 .85');if(animation)base.setAttribute('animation','property: rotation; to: 0 360 0; dur: 18000; easing: linear; loop: true');for(const [tag,props] of chosen.parts){const elem=document.createElement(tag);for(const [k,v]of Object.entries(props))elem.setAttribute(k,v);base.appendChild(elem)}target.appendChild(base);const title=document.querySelector('[data-dest-title]');if(title)title.textContent=chosen.name;const status=document.querySelector('[data-description]');if(status)status.textContent=chosen.message;return chosen}
 window.TourIAScene={createScene,scenes};
})();
