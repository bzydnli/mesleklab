export const materials = ['steel','aluminum','copper','plastic','glass','wood'] as const
export type Material = typeof materials[number]
export const materialName: Record<Material,string> = {steel:'Çelik',aluminum:'Alüminyum',copper:'Bakır',plastic:'Plastik',glass:'Cam',wood:'Ahşap'}
export type Sensor = 'i'|'k'|'c'
export const sensorNames: Record<Sensor,string> = {i:'Endüktif',k:'K-factor endüktif',c:'Kapasitif'}
export const sensorList: Sensor[] = ['i','k','c']
export interface Setup {sensor:Sensor; gap:number; sensitivity:number}
export const initialSetup: Setup = {sensor:'i',gap:5,sensitivity:65}
const factors: Record<Material,number> = {steel:1,aluminum:.4,copper:.3,plastic:0,glass:0,wood:0}
// Capacitive distances are illustrative for equal-sized targets; linear sensitivity is a teaching model.
const capNominal: Record<Material,number> = {steel:10,aluminum:10,copper:10,plastic:4.5,glass:6,wood:3.2}
export function nominal(sensor:Sensor,mat:Material,sensitivity=65){
  if(sensor==='c')return Math.round(capNominal[mat]*sensitivity/65*100)/100
  return sensor==='k'?(factors[mat]>0?8:0):8*factors[mat]
}
// The reference inductive part has Sa = 6.48 when Sn = 8. For the example
// apply its material factor to Sa. Use the same conservative design margin
// explicitly as an exercise assumption for the other two simulated models.
export function working(sensor:Sensor,mat:Material,sensitivity=65){return nominal(sensor,mat,sensitivity)*.81}
export const detects=(sensor:Sensor,mat:Material,distance:number,sensitivity=65)=>nominal(sensor,mat,sensitivity)>0 && distance<=nominal(sensor,mat,sensitivity)
export const format=(n:number)=>n.toLocaleString('tr-TR',{maximumFractionDigits:2})
export type Part={id:number;mat:'steel'|'aluminum';variation:number}
export const batch:Part[]=(()=>{
  const rest=Array.from({length:96},(_,i)=>({mat: i<61?'steel' as const:'aluminum' as const,variation:([-.3,0,.3,0][i%4])}))
  let seed=2026
  for(let i=rest.length-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const j=seed%(i+1);[rest[j],rest[i]]=[rest[i],rest[j]]
  }
  const first:Omit<Part,'id'>[]=[{mat:'steel',variation:0},{mat:'aluminum',variation:0},{mat:'steel',variation:.3},{mat:'aluminum',variation:.3}]
  return [...first,...rest].map((x,i)=>({...x,id:i+1}))
})()
export function readPart(part:Part,setup:Setup){
 const gap=Math.round((setup.gap+part.variation)*10)/10
 const on=detects(setup.sensor,part.mat,gap,setup.sensitivity)
 return {...part,gap,on,stable:on && gap<=working(setup.sensor,part.mat,setup.sensitivity)+1e-8}
}
export function countParts(setup:Setup,n=100){
 const parts=batch.slice(0,n).map(p=>readPart(p,setup))
 const counted=parts.filter(p=>p.on).length
 const margin=Math.round((Math.min(working(setup.sensor,'steel',setup.sensitivity),working(setup.sensor,'aluminum',setup.sensitivity))-(setup.gap+.3))*100)/100
 return {parts,counted,missed:parts.length-counted,margin,passed:n===100&&counted===100&&margin>=0}
}
export type Bottle = {name:string;present:boolean;level:number;lid:boolean;clear:boolean;glassResponse:number;waterResponse:number;lightLoss:number}
export const bottles: Bottle[]=[
 {name:'Şeffaf, dolu ve kapaklı',present:true,level:95,lid:true,clear:true,glassResponse:24,waterResponse:83,lightLoss:15},
 {name:'Boş, kapaklı şişe',present:true,level:0,lid:true,clear:true,glassResponse:28,waterResponse:76,lightLoss:12},
 {name:'Yarım dolu şişe',present:true,level:45,lid:true,clear:true,glassResponse:22,waterResponse:80,lightLoss:17},
 {name:'%79 dolu şişe',present:true,level:79,lid:true,clear:true,glassResponse:29,waterResponse:76,lightLoss:13},
 {name:'%80 dolu, kapaklı',present:true,level:80,lid:true,clear:true,glassResponse:20,waterResponse:77,lightLoss:18},
 {name:'Dolu, kapaksız şişe',present:true,level:92,lid:false,clear:true,glassResponse:27,waterResponse:81,lightLoss:15},
 {name:'Boş bant',present:false,level:0,lid:false,clear:true,glassResponse:4,waterResponse:4,lightLoss:1},
 {name:'Renkli, dolu ve kapaklı',present:true,level:89,lid:true,clear:false,glassResponse:31,waterResponse:86,lightLoss:82},
]
export type Optical = 'normal'|'clear'|'inductive'
export type LevelSensor = 'capacitive'|'inductive'|'none'
export type LidSensor = 'inductive'|'capacitive'|'none'
export type Rule = 'presence'|'full'|'lid'|'all'
export type QualitySetup = {opt:Optical;level:LevelSensor;lid:LidSensor;gain:number;height:number;capGap:number;rule:Rule}
export const initialQuality:QualitySetup={opt:'normal',level:'capacitive',lid:'none',gain:85,height:45,capGap:6,rule:'presence'}
export function readBottle(b:Bottle,s:QualitySetup){
 // Simplified contrast readout: special reflector sensor works at small contrast.
 const loss=b.lightLoss, opticalThreshold=s.opt==='clear'?8:35
 const presence=s.opt==='inductive'?false:loss>=opticalThreshold
 // At the same mounting position compare air + bottle wall and liquid + wall.
 const response=b.present?(b.level>0&&b.level>=s.height?b.waterResponse:b.glassResponse):4
 const threshold=100-s.gain
 const full=s.level==='capacitive'&&response>=threshold
 // At cap station the sensing surface points at the steel crown; an unsuitable
 // general-purpose capacitive proximity switch in this setup also sees the neck.
 const lidRange=s.lid==='inductive'?5:s.lid==='capacitive'?7:0
 const lid=b.present&&s.lid!=='none'&&s.capGap<=lidRange&&(s.lid==='capacitive'||b.lid)
 const accept=presence&&(s.rule==='presence'||(s.rule==='full'&&full)||(s.rule==='lid'&&lid)||(s.rule==='all'&&full&&lid))
 const decision:'accept'|'reject'|'unseen'|'wait'=presence?(accept?'accept':'reject'):b.present?'unseen':'wait'
 const target:'accept'|'reject'|'wait'=b.present?(b.level>=80&&b.lid?'accept':'reject'):'wait'
 return {presence,full,lid,accept,decision,target,correct:decision===target,loss,opticalThreshold,response,threshold,lidRange}
}
export const decisionName={accept:'Paketle',reject:'Ayır',unseen:'İzlenemedi',wait:'Bekle'} as const
export function qualityRun(setup:QualitySetup,n=bottles.length){
 const rows=bottles.slice(0,n).map(b=>({...readBottle(b,setup),b}))
 return {rows,errors:rows.filter(r=>!r.correct).length,accepted:rows.filter(r=>r.decision==='accept').length,rejected:rows.filter(r=>r.decision==='reject').length,unseen:rows.filter(r=>r.decision==='unseen').length,passed:n===bottles.length&&rows.every(r=>r.correct)}
}


// Each station is calibrated independently before connecting the three PLC inputs.
export type QualityStation = 0|1|2
export const guidedQuality:QualitySetup={...initialQuality,lid:'capacitive',rule:'all'}
export const stationCases:Record<QualityStation,number[]>={0:[0,7,6],1:[1,0,2,3,4],2:[0,5,6]}
export function readStation(station:QualityStation,b:Bottle,setup:QualitySetup){
 const r=readBottle(b,setup)
 const actual=station===0?r.presence:station===1?r.full:r.lid
 const expected=station===0?b.present:station===1?b.present&&b.level>=80:b.present&&b.lid
 return {actual,expected,correct:actual===expected,b}
}
export function stationRun(station:QualityStation,setup:QualitySetup){
 const rows=stationCases[station].map(i=>({...readStation(station,bottles[i],setup),sample:i}))
 return {rows,passed:rows.every(row=>row.correct)}
}
