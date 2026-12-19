import test from 'node:test'
import assert from 'node:assert/strict'
import {materials,batch,initialSetup,nominal,detects,countParts,initialQuality,qualityRun,bottles,readBottle,guidedQuality,stationRun,readStation} from '../src/components/sensors/sensorEngine.ts'

test('Initial line misses exactly 37 aluminum targets', ()=>{
 assert.equal(batch.length,100)
 assert.equal(batch.filter(p=>p.mat==='steel').length,63)
 const result=countParts(initialSetup)
 assert.equal(result.counted,63)
 assert.equal(result.missed,37)
 assert.equal(result.passed,false)
 assert.equal(countParts(initialSetup,4).counted,2)
})
test('Conventional inductive range depends on target material; K-factor equalizes metals',()=>{
 assert.equal(nominal('i','steel'),8)
 assert.equal(nominal('i','aluminum'),3.2)
 assert.ok(Math.abs(nominal('i','copper')-2.4)<1e-6)
 assert.equal(nominal('k','aluminum'),8)
 assert.equal(detects('i','glass',.2),false)
 assert.equal(detects('k','plastic',.2),false)
 assert.equal(detects('c','steel',5),true)
 assert.equal(detects('c','glass',5),true)
 assert.equal(detects('c','wood',5),false)
 assert.equal(detects('c','wood',2),true)
})
test('All three sensor types can repair the line within a safe mounting window',()=>{
 assert.equal(countParts({...initialSetup,gap:2}).passed,true)
 assert.equal(countParts({...initialSetup,gap:2.8}).counted,100)
 assert.equal(countParts({...initialSetup,gap:2.8}).passed,false)
 assert.equal(countParts({...initialSetup,sensor:'k'}).passed,true)
 assert.equal(countParts({...initialSetup,sensor:'c'}).passed,true)
})
const calibrated={opt:'clear',level:'capacitive',lid:'inductive',gain:55,height:80,capGap:4,rule:'all'}
test('Quality line distinguishes 79% from 80%, clear from absent, and lid from neck',()=>{
 assert.equal(qualityRun(initialQuality).passed,false)
 const result=qualityRun(calibrated)
 assert.equal(result.passed,true)
 assert.equal(result.accepted,3)
 assert.equal(result.rejected,4)
 assert.equal(result.rows[6].decision,'wait')
 assert.equal(result.rows[3].decision,'reject')
 assert.equal(result.rows[4].decision,'accept')
 assert.equal(result.rows[5].decision,'reject')
})
test('Every misconfiguration has a meaningful consequence',()=>{
 for(const bad of [{opt:'normal'},{height:79},{height:81},{gain:90},{gain:10},{lid:'capacitive'},{capGap:6},{rule:'presence'}]){
  assert.equal(qualityRun({...calibrated,...bad}).passed,false,JSON.stringify(bad))
 }
 assert.equal(readBottle(bottles[0],{...calibrated,opt:'normal'}).decision,'unseen')
})

test('Guided stations expose a different initial fault independently',()=>{
 const presence=stationRun(0,guidedQuality)
 const level=stationRun(1,guidedQuality)
 const lid=stationRun(2,guidedQuality)
 assert.equal(presence.passed,false)
 assert.equal(level.passed,false)
 assert.equal(lid.passed,false)
 assert.equal(readStation(0,bottles[0],guidedQuality).actual,false)
 assert.equal(readStation(1,bottles[1],guidedQuality).actual,true)
 assert.equal(readStation(2,bottles[5],guidedQuality).actual,true)
})
test('Station calibration requires the relevant physical condition',()=>{
 assert.equal(stationRun(0,{...guidedQuality,opt:'clear'}).passed,true)
 assert.equal(stationRun(1,{...guidedQuality,gain:55,height:45}).passed,false)
 assert.equal(stationRun(1,{...guidedQuality,gain:85,height:80}).passed,false)
 assert.equal(stationRun(1,{...guidedQuality,gain:55,height:80}).passed,true)
 assert.equal(stationRun(2,{...guidedQuality,lid:'inductive',capGap:6}).passed,false)
 assert.equal(stationRun(2,{...guidedQuality,lid:'inductive',capGap:4}).passed,true)
})
test('Every successful station calibration also agrees with every batch sample',()=>{
 for(let height=10;height<=100;height++)for(let gain=0;gain<=100;gain++){
  const config={...calibrated,height,gain}
  if(stationRun(1,config).passed)assert.ok(bottles.every(b=>readStation(1,b,config).correct),JSON.stringify({height,gain}))
 }
 for(const lid of ['capacitive','inductive','none'])for(let capGap=1;capGap<=10;capGap+=.5){
  const config={...calibrated,lid,capGap}
  if(stationRun(2,config).passed)assert.ok(bottles.every(b=>readStation(2,b,config).correct))
 }
 for(const opt of ['normal','clear','inductive']){
  const config={...calibrated,opt}
  if(stationRun(0,config).passed)assert.ok(bottles.every(b=>readStation(0,b,config).correct))
 }
 assert.ok([0,1,2].every(i=>stationRun(i,calibrated).passed))
 assert.equal(qualityRun(calibrated).passed,true)
})
