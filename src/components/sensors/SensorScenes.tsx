import { memo } from 'react'
import { BACKGROUND,DEFS,MOUNT } from './sceneArt'
import { batch,detects,format,materialName,nominal,readPart,readBottle,sensorNames,type Bottle,type Material,type QualitySetup,type Sensor,type Setup } from './sensorEngine'

export function Artwork(){return <svg className="sl-defs" width="0" height="0" aria-hidden="true"><defs dangerouslySetInnerHTML={{__html:DEFS}}/><defs>
 <linearGradient id="sl-glass" x1="0" x2="1"><stop stopColor="#a5e3f7" stopOpacity=".79"/><stop offset=".2" stopColor="#8fbed4" stopOpacity=".16"/><stop offset=".7" stopColor="#446f8f" stopOpacity=".06"/><stop offset=".95" stopColor="#c6f0ff" stopOpacity=".85"/></linearGradient>
 <linearGradient id="sl-water" x1="0" x2="1"><stop stopColor="#d68912"/><stop offset=".23" stopColor="#ffcd57" stopOpacity=".86"/><stop offset=".85" stopColor="#eaa634" stopOpacity=".9"/><stop offset="1" stopColor="#ed8d0b"/></linearGradient>
 <radialGradient id="sl-green"><stop stopColor="#91ffde" stopOpacity=".8"/><stop offset="1" stopColor="#49e6b5" stopOpacity="0"/></radialGradient>
 </defs></svg>}
const FactoryBackground=memo(function FactoryBackground(){return <g dangerouslySetInnerHTML={{__html:BACKGROUND}}/>})
const Mount=memo(function Mount(){return <g dangerouslySetInnerHTML={{__html:MOUNT}}/>})
export function MaterialIcon({mat,size=44}:{mat:Material;size?:number}){return <svg viewBox="-57 -77 114 97" width={size} height={size*.82} aria-hidden="true"><use href={'#part-'+mat}/></svg>}
export function SensorIcon({sensor}:{sensor:Sensor}){return <svg viewBox="-101 -100 200 128" width="66" height="43" aria-hidden="true"><use href={'#probe-'+sensor} transform="translate(65 10) rotate(-53) scale(.82)"/></svg>}
export function Conveyor({setup,n,moving,automatic}:{setup:Setup;n:number;moving:boolean;automatic:boolean}){
 const last=n?readPart(batch[n-1],setup):null
 const height=205-setup.gap*7
 const on=!moving&&!!last?.on
 const parts=batch.slice(Math.max(0,n-5),Math.min(100,n+5))
 return <svg className="sl-factory" viewBox="0 0 1000 412" role="img" aria-label="Konveyörün üzerindeki sensör ve çelik, alüminyum parçalar">
  <FactoryBackground/>
  <g className={moving?'sl-feed '+(automatic?'fast':''):''}>
    {parts.map(p=><g key={p.id} transform={'translate('+(500+(n-p.id)*146)+' 262) scale(1.04 '+(1-p.variation*.12)+')'}><use href={'#part-'+p.mat}/>{p.mat==='steel'?<path d="M-25-57h50" stroke="#304054" strokeWidth="4" opacity=".65"/>:<path d="M-25-57h50" stroke="#baf4f2" strokeWidth="4" opacity=".58"/>}</g>)}
  </g>
  <g transform={'translate(500 '+height+')'}>
    <path d="M-20-56H20V-15H-20Z" fill="url(#metal)"/><use href={'#probe-'+setup.sensor}/>
    <path d={'M-23 0H23L50 '+(Math.min(85,nominal(setup.sensor,'steel',setup.sensitivity)*7))+'H-50Z'} fill="url(#field)" opacity={on?1:.5}/>
    {[0,1,2].map(i=><path key={i} d={'M-'+(12+i*9)+' '+(9+i*9)+'q'+(12+i*9)+' '+(10+i*4)+' '+(24+i*18)+' 0'} stroke={on?'#8fffda':'#5db4ed'} opacity={on?.95:.45} strokeWidth="2.2" fill="none"/>)}
  </g>
  <Mount/>
  <circle cx="500" cy="66" r="28" fill="url(#sl-green)" opacity={on?.9:0}/><rect x="493" y="62" width="14" height="8" rx="2" fill={on?'#64f9b5':'#456078'}/>
  <path d={'M542 '+(height-28)+'L576 97H588'} fill="none" stroke="#94b9e0" strokeDasharray="4 3" strokeWidth="2"/>
  <rect x="588" y="75" width="248" height="44" rx="8" fill="#0a1829" stroke="#6082a5"/>
  <text x="712" y="102" fill="#e3f0ff" fontSize="18" fontWeight="700" textAnchor="middle">{sensorNames[setup.sensor]} · {format(setup.gap)} mm</text>
  {last&&!moving&&<g><rect x="400" y="273" width="200" height="27" rx="7" fill="#081525" stroke={on?'#58dcb3':'#a87649'}/><text x="500" y="291" textAnchor="middle" fill={on?'#82f2ce':'#ffd095'} fontSize="15" fontWeight="700">{materialName[last.mat]} · {on?'Sinyal 1':'Sinyal 0'}</text></g>}
 </svg>
}
export function BenchScene({sensor,mat,gap,sensitivity}:{sensor:Sensor;mat:Material;gap:number;sensitivity:number}){
 const on=detects(sensor,mat,gap,sensitivity)
 const top=177-gap*7
 return <svg viewBox="0 -97 255 323" role="img" aria-label={sensorNames[sensor]+', '+materialName[mat]+', '+format(gap)+' milimetre, çıkış '+Number(on)}>
  <rect x="29" y="205" width="197" height="12" rx="4" fill="url(#bevel)"/>
  <g transform={'translate(110 '+top+') scale(.76)'}><use href={'#probe-'+sensor}/></g>
  <path d={'M92 '+top+'H128L145 177H75Z'} fill="url(#field)" opacity={on?1:.32}/>
  <ellipse cx="110" cy={top+4} rx="48" ry="15" fill="url(#sl-green)" opacity={on?.8:0}/>
  <g transform="translate(110 202) scale(.76 .40)"><use href={'#part-'+mat}/></g>
  <path d={'M148 '+top+'H172M148 177H172M166 '+top+'V177'} stroke="#c4cee0" strokeDasharray="3 2" fill="none"/>
  {Array.from({length:Math.floor(gap)+1},(_,i)=><path key={i} d={'M166 '+(177-i*7)+'h'+(i%5===0?12:6)} stroke="#90a8bf"/>)}
  <text x="184" y={(top+177)/2+4} fill="#e7f2ff" fontSize="12">{format(gap)} mm</text>
  <rect x="30" y="-78" width="13" height="13" rx="5" fill={on?'#60ecbd':'#53657f'}/>
 </svg>
}
function BottleShape({b,x,y,scale=1}:{b:Bottle;x:number;y:number;scale?:number}){
 if(!b.present)return <g transform={'translate('+x+' '+y+')'}><rect x="-46" y="-74" width="92" height="139" rx="10" fill="none" stroke="#6f839b" strokeDasharray="6 7"/><text y="-4" textAnchor="middle" fontSize="17" fill="#a9bad1">Boş bant</text></g>
 const base=90-(b.level/100)*134
 const shape='M-29 90q-7 0-7-10v-106q0-10 8-19l15-21v-15h26v15l15 21q8 9 8 19V80q0 10-7 10Z'
 const clip='M-29 87q-4 0-4-8V-24q0-10 9-21l12-20v-14h24v14l12 20q9 11 9 21V79q0 8-4 8Z'
 // Infinite fill surface clipped by bottle silhouette (all bottle copies share geometry).
 return <g transform={'translate('+x+' '+y+') scale('+scale+')'}>
  <ellipse cy="91" rx="43" ry="7" fill="#061321" opacity=".75"/>
  <svg x="-37" y="-82" width="74" height="174" viewBox="-37 -82 74 174" overflow="visible">
    <path d={shape} fill={b.clear?'url(#sl-glass)':'#5f9c65'} fillOpacity={b.clear?.6:.92} stroke={b.clear?'#b9e5f1':'#82c68a'} strokeWidth="2"/>
    {b.level>0&&<g><path d={clip} fill="none"/><path d={'M-32 '+base+'H32V78Q32 87 25 87H-25Q-32 87-32 78Z'} fill="url(#sl-water)" opacity={b.clear?.94:.63}/><ellipse cy={base} rx="32" ry="4" fill="#ffe1a3" opacity={b.clear?.8:.4}/></g>}
    <path d="M-25-22V71M27-19V72" stroke="#d8f5fd" strokeWidth="3" opacity=".43" strokeLinecap="round"/>
    <path d="M-12-78H12M-12-73H12" stroke="#ddf5ff" strokeWidth="2" opacity=".7"/>
    {b.lid&&<g><rect x="-18" y="-92" width="36" height="16" rx="4" fill="url(#metal)" stroke="#b2c1d3"/>{Array.from({length:7},(_,i)=><path key={i} d={'M'+(-15+i*5)+' -88v11'} stroke="#4a637d" strokeWidth="1.3"/>)}</g>}
   </svg>
  </g>
}
function Lamp({x,y,on}:{x:number;y:number;on:boolean}){return <g><circle cx={x} cy={y} r="19" fill="url(#sl-green)" opacity={on?.7:0}/><circle cx={x} cy={y} r="7" fill={on?'#59efb0':'#526078'} stroke={on?'#b2ffe2':'#7186a1'}/></g>}
export function QualityScene({b,setup,station=-1}:{b:Bottle;setup:QualitySetup;station?:number}){
 const r=readBottle(b,setup)
 const y=274-setup.height*1.34
 const xs=[185,500,815]
 return <svg className="sl-quality-image" viewBox="0 0 1000 363" role="img" aria-label="Aynı şişenin varlık, seviye ve kapak kontrolü">
   <g transform="translate(0 -26)"><FactoryBackground/></g>
   <rect width="1000" height="363" fill="#071523" opacity=".18"/>
   {xs.map((x,i)=><g key={i}>
    <rect x={x-147} y="14" width="294" height="332" rx="10" fill="#0d1d2c" fillOpacity=".55" stroke={station===i?'#69adff':'#3d5c7c'} strokeWidth={station===i?2.5:1.2}/>
    
    <rect x={x-128} y="274" width="256" height="13" rx="4" fill="url(#bevel)"/>
    <BottleShape b={b} x={x} y={184}/>
   </g>)}
   {setup.opt==='inductive'?<g transform="translate(104 199) rotate(-90) scale(.48)"><use href="#probe-i"/><path d="M-18 0H18L36 45H-36Z" fill="url(#field)"/></g>:<g><rect x="42" y="177" width="53" height="45" rx="5" fill="url(#case)" stroke="#597d9d"/><rect x="82" y="184" width="12" height="29" rx="3" fill={setup.opt==='clear'?'#da644a':'#a84427'}/><rect x="275" y="175" width="25" height="49" rx="3" fill="url(#mesh)" stroke="#c2d7e7" strokeWidth="2"/><path d="M94 199H275" stroke="#f97d5f" strokeWidth={r.presence?1.8:3.2} opacity={r.presence?.45:.95} strokeDasharray={r.presence?'5 3':undefined}/><circle cx="65" cy="189" r="4" fill={r.presence?'#63efc5':'#af7340'}/></g>}
   <g transform={'translate(0 '+y+')'}>{setup.level!=='none'&&<><g transform="translate(457 0) rotate(-90) scale(.37)"><use href={setup.level==='inductive'?'#probe-i':'#probe-c'}/></g><path d="M457-11q26 11 0 22M457-18q42 18 0 36" stroke={r.full?'#70ffd8':'#80b6e8'} fill="none" strokeWidth="2" opacity={r.full?.9:.5}/></>}<path d="M463 0H604" stroke="#ffcf67" strokeWidth="2" strokeDasharray="7 4"/><text x="571" y="-6" fontSize="15" fill="#ffe5a5">%{setup.height}</text></g>
   {setup.lid!=='none'&&<g transform={'translate(815 '+(91-setup.capGap*2.2)+') scale(.28 .22)'}><use href={setup.lid==='capacitive'?'#probe-c':'#probe-i'}/><path d="M-20 0H20L36 40H-36Z" fill="url(#field)"/></g>}
   {xs.map((x,i)=><g key={i}><rect x={x-126} y="26" width="252" height="35" rx="7" fill="#081522"/><text x={x-110} y="49" fontSize="19" fill="#eff7ff" fontWeight="700">{['Şişe var mı?','Doluluk ≥ %80?','Kapak var mı?'][i]}</text><Lamp x={x+107} y={43} on={[r.presence,r.full,r.lid][i]}/></g>)}
   <g fontSize="17" fontWeight="700" textAnchor="middle">{[r.presence,r.full,r.lid].map((on,i)=><g key={i}><rect x={xs[i]-65} y="302" width="130" height="32" rx="7" fill={on?'#104136':'#192b42'} stroke={on?'#32806d':'#3d5474'}/><text x={xs[i]} y="324" fill={on?'#93ffd9':'#b0c1db'}>Çıkış {+on}</text></g>)}</g>
 </svg>
}


// A close-up isolates one sensing principle while the operator calibrates it.
export function FocusQualityScene({b,setup,station}:{b:Bottle;setup:QualitySetup;station:0|1|2}){
 const r=readBottle(b,setup)
 const on=station===0?r.presence:station===1?r.full:r.lid
 const yr=275-setup.height*1.5,y80=155
 const tip=260-setup.capGap*3.2
 return <svg className="sl-q-focus-image" viewBox="0 0 560 330" role="img" aria-label={['Şişe ve varlık sensörü','Şişe ve ayarlanabilir seviye sensörü','Metal kapak ve kapak sensörü'][station]}>
   <g transform="translate(-220 -17)"><FactoryBackground/></g>
   <rect width="560" height="330" fill="#071523" opacity=".24"/>
   <rect x="13" y="12" width="534" height="306" rx="12" fill="#101d2b" fillOpacity=".35" stroke="#446a89"/>
   <rect x="30" y="275" width="500" height="17" rx="5" fill="url(#bevel)" stroke="#7188a0"/>
   <BottleShape b={b} x={280} y={174} scale={1.12}/>
   {station===0&&<g>
    {setup.opt==='inductive'?<g transform="translate(224 195) rotate(-90) scale(.5)"><use href="#probe-i"/><path d="M-23 0H23L40 50H-40Z" fill="url(#field)"/></g>:<>
     <rect x="74" y="167" width="74" height="57" rx="7" fill="url(#case)" stroke="#7293ac" strokeWidth="1.5"/>
     <rect x="134" y="176" width="13" height="39" rx="3" fill={setup.opt==='clear'?'#db6745':'#a84427'}/>
     <circle cx="93" cy="181" r="4.5" fill={on?'#63efc5':'#9c7452'}/>
     <path d="M147 193H423" stroke="#fa846d" strokeWidth="2.3" opacity={on?.6:1}/>
     <path d="M423 201H147" stroke="#ffa990" strokeWidth="1.6" strokeDasharray="5 4" opacity={on?.25:.9}/>
     <rect x="423" y="165" width="34" height="63" rx="4" fill="url(#mesh)" stroke="#d2e4f1" strokeWidth="2"/>
     <text x="111" y="241" textAnchor="middle" fill="#dbe9f6" fontSize="13">Optik sensör</text>
     <text x="440" y="241" textAnchor="middle" fill="#dbe9f6" fontSize="13">Reflektör</text>
    </>}
   </g>}
   {station===1&&<g>
    <line x1="240" y1={y80} x2="490" y2={y80} stroke="#6de0c8" strokeWidth="2" strokeDasharray="7 4"/>
    <text x="492" y={y80-8} textAnchor="end" fill="#94f1df" fontSize="12" fontWeight="700">Hedef %80</text>
    <g transform={'translate(228 '+yr+')'}>
     <g transform="rotate(-90) scale(.53)"><use href="#probe-c"/></g>
     <path d="M0-12q31 12 0 24M0-18q46 18 0 36" fill="none" stroke={on?'#76ffda':'#78a6d3'} strokeWidth="2" opacity={on?1:.68}/>
    </g>
    <path d={'M122 '+yr+'H228M280 '+yr+'H355'} stroke="#ffcb67" strokeWidth="1.8" strokeDasharray="5 4"/>
    <text x="119" y={yr-15} textAnchor="end" fill="#ffe1a4" fontWeight="700" fontSize="12">Sensör %{setup.height}</text>
   </g>}
   {station===2&&<g>
    {setup.lid!=='none'&&<g transform={'translate('+tip+' 78) rotate(-90) scale(.52)'}><use href={setup.lid==='capacitive'?'#probe-c':'#probe-i'}/><path d="M-22 0H22L29 35H-29Z" fill="url(#field)"/></g>}
    <path d={'M'+tip+' 51V68M260 51V68M'+tip+' 56H260'} stroke="#ffcf70" strokeWidth="1.6" fill="none"/>
    <text x={(tip+260)/2} y="44" fontSize="13" fontWeight="700" textAnchor="middle" fill="#ffe3a9">{format(setup.capGap)} mm</text>
    <path d="M299 80H379" stroke="#a8c9df" strokeWidth="1.5" strokeDasharray="5 4"/>
    <text x="383" y="84" fill="#e1eff9" fontSize="13">{b.present?(b.lid?'Metal kapak':'Kapak yok'):'Boş bant'}</text>
   </g>}
   <g transform="translate(33 30)"><rect width="112" height="33" rx="7" fill="#0a1929" stroke={on?'#419b7b':'#486078'}/><Lamp x={15} y={16.5} on={on}/><text x="31" y="21" fontSize="14" fontWeight="700" fill={on?'#8ff0cf':'#c1d2e7'}>Çıkış {Number(on)}</text></g>
   <text x="280" y="311" fill="#c3d6e6" fontSize="13" textAnchor="middle">{b.present?'Gerçek numune: '+b.name:'Gerçek numune: boş bant'}</text>
 </svg>
}
