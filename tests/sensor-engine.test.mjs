import test from 'node:test'
import assert from 'node:assert/strict'
import {materials,batch,initialSetup,nominal,detects,countParts,initialQuality,qualityRun,bottles,readBottle} from '../src/components/sensors/sensorEngine.ts'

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
