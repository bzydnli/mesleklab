import { useEffect, useState, type ReactNode } from 'react'
import { Artwork, BenchScene, Conveyor, MaterialIcon, QualityScene, SensorIcon } from './SensorScenes'
import { batch, bottles, countParts, decisionName, detects, format, initialQuality, initialSetup, materialName, materials, nominal, qualityRun, readBottle, readPart, sensorList, sensorNames, working, type Material, type QualitySetup, type Sensor, type Setup } from './sensorEngine'
import './SensorLab.css'

const STORAGE_KEY='mesleklab.sensor-lab.v2'
const descriptions:Record<Sensor,string>={
 i:'Bobinin oluşturduğu manyetik alan yakındaki iletken metalde girdap akımları oluşturur. Sensör bu değişimi algılar. Metalin iletkenliği ve manyetik özellikleri mesafeyi değiştirir.',
 k:'K-faktör 1 tipi endüktif sensör, farklı metalleri yaklaşık aynı nominal mesafeden algılamak üzere tasarlanır. Metal olmayan hedefleri algılamaz.',
 c:'Elektrik alanının kapasitesindeki değişime tepki verir. Metal, su, cam, plastik ve ahşap gibi maddeleri uygun koşullarda algılayabilir. Malzeme, boyut, nem, mesafe ve hassasiyet sonucu değiştirir.'
}
const h=(n:number)=>format(n)+' mm'
function Light({on,children}:{on:boolean;children?:ReactNode}){return <span className={'sl-light '+(on?'on':'')}><i/>{children??('Çıkış '+Number(on))}</span>}
function Range({label,value,min,max,step=1,unit='',onChange,disabled=false}:{label:string;value:number;min:number;max:number;step?:number;unit?:string;onChange:(n:number)=>void;disabled?:boolean}){
 return <label className="sl-range"><span>{label}<b>{format(value)}{unit}</b></span><input aria-label={label} type="range" min={min} max={max} step={step} value={value} disabled={disabled} onChange={e=>onChange(+e.target.value)}/><span className="sl-range-ends"><small>{min}{unit}</small><small>{max}{unit}</small></span></label>
}
function Select<T extends string>({label,value,options,onChange,disabled=false}:{label:string;value:T;options:{value:T;label:string}[];onChange:(v:T)=>void;disabled?:boolean}){
 return <label className="sl-select"><span>{label}</span><select aria-label={label} value={value} disabled={disabled} onChange={e=>onChange(e.target.value as T)}>{options.map(o=><option value={o.value} key={o.value}>{o.label}</option>)}</select></label>
}
function Steps({labels,stage,reached,onChange}:{labels:string[];stage:number;reached:number;onChange:(n:number)=>void}){
 return <nav className="sl-steps" aria-label="Görev adımları">{labels.map((l,i)=><button key={l} disabled={i>reached} className={i===stage?'active':i<stage?'finished':''} aria-current={i===stage?'step':undefined} onClick={()=>onChange(i)}><span>{i<stage?'✓':i+1}</span>{l}</button>)}</nav>
}
function Task({title,children}:{title:string;children:ReactNode}){return <div className="sl-task"><span className="sl-task-mark" aria-hidden="true">›</span><div><strong>{title}</strong><p>{children}</p></div></div>}
function Stats({items}:{items:{label:string;value:ReactNode;detail?:string;accent?:string}[]}){return <div className="sl-stats">{items.map(i=><div key={i.label} className={i.accent??''}><span>{i.label}</span><strong>{i.value}</strong>{i.detail&&<small>{i.detail}</small>}</div>)}</div>}
function Report({name,lines}:{name:string;lines:string[]}){
 function download(){const a=document.createElement('a');const href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));a.href=href;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(href),1000)}
 return <button className="sl-secondary" onClick={download}>Deney raporunu indir</button>
}
function MissionOne({active,onPass,openNext}:{active:boolean;onPass:()=>void;openNext:()=>void}){
 const [stage,setStage]=useState(0),[reached,setReached]=useState(0)
 const [n,setN]=useState(0),[moving,setMoving]=useState(false),[auto,setAuto]=useState(false)
 const [repair,setRepair]=useState<Setup>({...initialSetup})
 const [mat,setMat]=useState<Material>('steel'),[gap,setGap]=useState(12),[sens,setSens]=useState(65)
 const [scan,setScan]=useState(false),[records,setRecords]=useState<Partial<Record<Material,number[]>>>({}),[recordGains,setRecordGains]=useState<Partial<Record<Material,number>>>({})
 const [hypothesis,setHypothesis]=useState(''),[showReason,setShowReason]=useState(false)
 const setup=stage===2?repair:initialSetup
 const result=countParts(setup,n),last=result.parts.at(-1)
 useEffect(()=>{if(!active){setMoving(false);setAuto(false);setScan(false)}},[active])
 useEffect(()=>{
  if(!active||stage===1||!moving)return
  const t=window.setTimeout(()=>{setN(x=>Math.min(100,x+1));setMoving(false)},auto?115:650)
  return ()=>clearTimeout(t)
 },[moving,auto,stage,active])
 useEffect(()=>{
  if(!active||!auto||moving||stage===1)return
  if(n===100){setAuto(false);return}
  const t=window.setTimeout(()=>setMoving(true),40);return ()=>clearTimeout(t)
 },[n,moving,auto,stage,active])
 useEffect(()=>{
  if(!active||!scan||stage!==1)return
  if(gap<=.2){setRecords(r=>({...r,[mat]:sensorList.map(s=>nominal(s,mat,sens))}));setRecordGains(r=>({...r,[mat]:sens}));setScan(false);return}
  const t=window.setTimeout(()=>setGap(x=>Math.max(.2,Math.round((x-.4)*10)/10)),40)
  return ()=>clearTimeout(t)
 },[gap,scan,mat,sens,stage,active])
 useEffect(()=>{if(stage===2&&result.passed&&!moving)onPass()},[stage,result.passed,moving,onPass])
 function reset(){setN(0);setMoving(false);setAuto(false)}
 function go(i:number){reset();setScan(false);setStage(i);setReached(r=>Math.max(r,i))}
 function changeRepair(p:Partial<Setup>){reset();setRepair(s=>({...s,...p}))}
 function run(){if(n>=100)return;setAuto(true);setMoving(true)}
 function changeSample(m:Material){setMat(m);setGap(12);setScan(false)}
 const ready=!!records.steel&&!!records.aluminum&&!!(records.plastic||records.glass||records.wood)
 const measured=Object.entries(records).length
 const lesson=stage===0?'Arızanın kaynağını gözlemle.':stage===1?'Sensörleri aynı koşullarda karşılaştır.':'Hattı güvenli biçimde yeniden çalıştır.'
 return <div className="sl-mission-content">
  <header className="sl-case"><div><div className="sl-kicker">Teknik servis · Sayım sistemi</div><h2>Kayıp 37 Ürün</h2><p>Depodan 100 metal parça çıktı. Paketleme sayacı yalnızca 63 ürün kaydetti. Eksik ürün yok; sayım sistemi hata yapıyor.</p></div><div className="sl-goal"><span>HEDEF</span><strong>100 / 100</strong><small>Her parçayı güvenli mesafeden say.</small></div></header>
  <Steps labels={['Arızayı gözlemle','Sensörleri karşılaştır','Hattı düzelt ve test et']} stage={stage} reached={reached} onChange={go}/>
  <Task title={lesson}>{stage===0?'Banttaki ilk dört parçayı tek tek geçir. Malzemeye, sensör çıkışına ve sayacın değişimine dikkat et.':stage===1?'Çelik, alüminyum ve bir metal olmayan numuneyi ölç. Mesafeyi ve kapasitif hassasiyeti değiştirerek çıkışları izle.':'Bir sensör seç, montaj mesafesini ayarla ve 100 ürünü test et. Ürün yüksekliği ±0,3 mm değişebilir.'}</Task>
  {stage===1?<div className="sl-workspace">
   <div className="sl-bench-toolbar"><div><h3>Deney tezgâhı</h3><p>Üç sensör, aynı numune ve aynı uzaklık.</p></div><span className="sl-muted">{measured}/6 numune ölçüldü</span></div>
   <div className="sl-materials">{materials.map(m=><button key={m} className={'sl-sample '+(mat===m?'active':'')} disabled={scan} onClick={()=>changeSample(m)}><MaterialIcon mat={m}/><span>{materialName[m]} {records[m]?'✓':''}</span></button>)}</div>
   <div className="sl-bench-settings"><Range label="Numune ile sensör arası" min={.2} max={16} step={.2} unit=" mm" value={gap} disabled={scan} onChange={setGap}/><Range label="Kapasitif hassasiyet" min={30} max={100} value={sens} unit="%" disabled={scan} onChange={setSens}/><button className="sl-primary" disabled={scan} onClick={()=>{setGap(16);setScan(true)}}>{scan?'Ölçülüyor…':'Mesafeleri ölç'}</button></div>
   <div className="sl-bench-grid">{sensorList.map((s,i)=><article key={s} className="sl-bench-card"><h4>{sensorNames[s]}</h4><BenchScene sensor={s} mat={mat} gap={gap} sensitivity={sens}/><div className="sl-bench-read"><Light on={detects(s,mat,gap,sens)}/>{records[mat]&&<strong>{(records[mat]![i]>0?h(records[mat]![i]):'Algılamadı')+(s==='c'?' · %'+recordGains[mat]:'')}</strong>}</div><p>{descriptions[s]}</p></article>)}</div>
   <div className="sl-observations"><h3>Ölçüm sonuçları</h3><p>Ölçüm, hedef yaklaştırılırken çıkışın ilk 1 olduğu mesafeyi gösterir. Kapasitif ölçümlerde kullanılan hassasiyet de belirtilir.</p><div className="sl-table-wrap"><table><thead><tr><th>Malzeme</th>{sensorList.map(s=><th key={s}>{sensorNames[s]}</th>)}</tr></thead><tbody>{materials.map(m=><tr key={m} className={mat===m?'selected':''}><th>{materialName[m]}</th>{sensorList.map((s,i)=><td key={s}>{records[m]?(records[m]![i]>0?h(records[m]![i]):'Algılamadı')+(s==='c'?' (%'+recordGains[m]+')':''):'—'}</td>)}</tr>)}</tbody></table></div>
   {ready&&<p className="sl-key-finding"><b>Ölçümü yorumla:</b> Standart endüktif sensör için alüminyum mesafesi 8 × 0,4 = 3,2 mm. Kapasitif sensör metal ve metal olmayan hedeflere farklı uzaklıklarda tepki verebilir.</p>}<details className="sl-tech"><summary>Teknik föy nasıl okunur?</summary><div className="sl-tech-inner"><p><b>Sn = 8 mm:</b> standart çelik hedef için nominal algılama mesafesi. Standart endüktif sensörün düzeltme katsayısı çelikte 1, alüminyumda 0,4, bakırda 0,3.</p><p>Alüminyum: 8 × 0,4 = <b>3,2 mm</b>. Çelik için garanti edilen mesafe Sa = 6,48 mm; örnekte alüminyum için 6,48 × 0,4 ≈ <b>2,59 mm</b>. Montaj toleransı için bu sınırın altında kal.</p><p>K-faktör ve kapasitif sensör değerleri eğitim modelidir. Gerçekte düzeltme katsayısı ve algılama aralığı modele ve hedefe bağlıdır.</p><a href="https://www.ifm.com/tr/tr/product/IGT240" target="_blank" rel="noreferrer">Örnek endüktif sensör: ifm IGT240 teknik verileri ↗</a></div></details>
   <div className="sl-actions"><span className="sl-muted">{ready?'Metal ve metal olmayan numuneler ölçüldü. Hattı artık ayarlayabilirsin.':'Çelik, alüminyum ve plastik, cam veya ahşaptan biri için Mesafeleri ölç düğmesini kullan.'}</span><button className="sl-primary" disabled={!ready||scan} onClick={()=>go(2)}>Hattı düzelt →</button></div></div>
  </div>:<>
   <div className="sl-line-grid">
    <section className="sl-line sl-workspace"><div className="sl-line-head"><span><i className={'sl-dot '+(moving?'running':'')}/> {moving?'Bant hareket ediyor':'Bant duruyor'}</span><span>Montaj · {h(setup.gap)}</span></div>
     <Stats items={[{label:'Banttan geçen',value:n+'/100'},{label:'PLC sayacı',value:result.counted,accent:'green'},{label:'Sayılmayan',value:result.missed,accent:result.missed?'amber':''}]}/>
     <div className="sl-actions sl-line-actions"><button className="sl-primary" disabled={moving||auto||n===100} onClick={()=>setMoving(true)}>▶ Bir ürün geçir</button>{(stage===2||n>=4)&&<button className="sl-secondary" disabled={n===100} onClick={()=>auto?setAuto(false):run()}>{auto?'Ⅱ Duraklat':n?'▶ Kalan ürünleri çalıştır':'▶ 100 ürünle test et'}</button>}<button className="sl-quiet" onClick={reset}>↻ Sıfırla</button></div>
     <Conveyor setup={setup} n={n} moving={moving} automatic={auto}/>
     <div className="sl-line-status" aria-live={auto?'off':'polite'}>{moving&&n<100?<><MaterialIcon mat={batch[n].mat} size={36}/><b>{materialName[batch[n].mat]}</b><span>parçası sensöre ilerliyor…</span></>:last?<><MaterialIcon mat={last.mat} size={36}/><b>#{last.id} · {materialName[last.mat]}</b><Light on={last.on}/><span>{last.on?'Sayaç bir arttı':'Sayaç değişmedi'}</span><span className="sl-muted">{h(last.gap)}</span></>:<><Light on={false}/><span>Bir ürün geçirerek çıkışı gözlemle.</span></>}</div>

    </section>
    <aside className="sl-side">
    {stage===0?<><h3>Mevcut sistem</h3><div className="sl-device"><SensorIcon sensor="i"/><div><b>Standart endüktif sensör</b><small>Nominal uzaklık: 8 mm</small></div></div><dl><div><dt>Montaj mesafesi</dt><dd>5 mm</dd></div><div><dt>Çelik parçalar</dt><dd>63</dd></div><div><dt>Alüminyum parçalar</dt><dd>37</dd></div></dl><div className="sl-callout">Sensör bir parça algıladığında PLC'ye 1 gönderir. Her yeni sinyalde sayaç bir artar.</div></>:<><h3>Montaj ayarları</h3><div className="sl-sensors">{sensorList.map(s=><button key={s} className={repair.sensor===s?'active':''} disabled={moving||auto} onClick={()=>changeRepair({sensor:s})}><SensorIcon sensor={s}/><span>{sensorNames[s]}</span></button>)}</div><Range label="Montaj mesafesi" value={repair.gap} min={1} max={10} step={.1} unit=" mm" disabled={moving||auto} onChange={v=>changeRepair({gap:v})}/>{repair.sensor==='c'&&<Range label="Kapasitif hassasiyet" value={repair.sensitivity} min={30} max={100} unit="%" disabled={moving||auto} onChange={v=>changeRepair({sensitivity:v})}/>}<p className="sl-muted">Parçanın sensöre en uzak noktası: {h(repair.gap+.3)}.</p><details className="sl-tech"><summary>Bu sensör nasıl çalışır?</summary><p>{descriptions[repair.sensor]}</p></details></>}
    </aside>
   </div>
   {n>0&&<div className="sl-observations sl-history"><div><h3>Son geçen parçalar</h3><p>Çıkışın hangi ürünlerde 1 veya 0 olduğunu incele.</p></div><div className="sl-table-wrap"><table><thead><tr><th>Ürün</th><th>Malzeme</th><th>Gerçek mesafe</th><th>Sensör çıkışı</th><th>Sayaç</th></tr></thead><tbody>{result.parts.slice(-4).reverse().map(p=><tr key={p.id}><td>#{p.id}</td><td>{materialName[p.mat]}</td><td>{h(p.gap)}</td><td><Light on={p.on}/></td><td>{result.parts.slice(0,p.id).filter(x=>x.on).length}</td></tr>)}</tbody></table></div></div>}
   {stage===0&&n>=4&&!moving&&<div className="sl-result"><div><h3>Fark ettiğin şey ne?</h3><p>İki parça da metal olmasına rağmen sensörün davranışı farklı. Neden olabilir?</p><div className="sl-hypotheses">{['Metalin türü algılama uzaklığını etkiliyor.','PLC gelen sinyallerin bazılarını saymıyor.','Parçalar arasındaki mesafe yetersiz.'].map(x=><button key={x} className={hypothesis===x?'active':''} onClick={()=>{setHypothesis(x);setShowReason(false)}}>{x}</button>)}</div>{showReason&&<p className="sl-muted">Bu tahmini bir deneyle sınayalım.</p>}</div><button className="sl-primary" disabled={!hypothesis} onClick={()=>{setShowReason(true);go(1)}}>Deney tezgâhına geç →</button></div>}
   {stage===2&&n===100&&!moving&&<div className={'sl-result '+(result.passed?'success':'warn')} role="status"><div><h3>{result.passed?'Hat başarıyla çalışıyor!':result.counted===100?'100 ürün sayıldı, ama mesafe payı yetersiz.':'Sayım hatası devam ediyor.'}</h3><p>{result.counted} / 100 ürün algılandı. {result.missed?'Algılanmayan parçaların malzemesini kontrol et. ':''}En uzak parça için güvenli mesafe payı: <b>{h(result.margin)}</b>. {result.margin<0?'Negatif pay, montaj toleransında güvenilir algılamanın sağlanmadığını gösterir. Sensörü yaklaştırmayı veya başka bir model seçmeyi dene.':'Montaj toleransı dikkate alındı.'}</p><div className="sl-result-materials">{(['steel','aluminum'] as const).map(m=><span key={m}>{materialName[m]}: {result.parts.filter(p=>p.mat===m&&p.on).length}/{result.parts.filter(p=>p.mat===m).length} · güvenli mesafe {h(working(repair.sensor,m,repair.sensitivity))}</span>)}</div>{result.passed&&<p><b>Çıkarım:</b> Bir sensörün metal algılaması, her metalin aynı uzaklıktan algılanacağı anlamına gelmez. Sensörü uygulamanın malzemesine ve montaj koşullarına göre seç.</p>}</div>{result.passed&&<div className="sl-result-buttons"><Report name="MeslekLab_Gorev01_Rapor.txt" lines={['Görev 01 – Kayıp 37 Ürün','İlk sayım: 63/100','Hipotez: '+hypothesis,'Sensör: '+sensorNames[repair.sensor],'Montaj mesafesi: '+h(repair.gap),'Son sayım: '+result.counted+'/100','Güvenli mesafe payı: '+h(result.margin),'Ölçümler: '+JSON.stringify(records),'Kapasitif ölçüm hassasiyetleri: '+JSON.stringify(recordGains)]}/><button className="sl-primary" onClick={openNext}>Görev 02’ye geç →</button></div>}</div>}
  </>}
 </div>
}

const opticalOptions=[{value:'normal',label:'Standart retro-reflektif optik'},{value:'clear',label:'Şeffaf nesne algılamalı optik'},{value:'inductive',label:'Endüktif'}] as const
const levelOptions=[{value:'capacitive',label:'Kapasitif'},{value:'inductive',label:'Endüktif'},{value:'none',label:'Sensör yok'}] as const
const lidOptions=[{value:'none',label:'Sensör yok'},{value:'inductive',label:'Endüktif'},{value:'capacitive',label:'Kapasitif'}] as const
const ruleOptions=[{value:'presence',label:'Yalnız şişe varlığı'},{value:'full',label:'Varlık VE yeterli doluluk'},{value:'lid',label:'Varlık VE kapak'},{value:'all',label:'Varlık VE doluluk VE kapak'}] as const
function MissionTwo({active,onPass}:{active:boolean;onPass:()=>void}){
 const [setup,setSetup]=useState<QualitySetup>({...initialQuality}),[stage,setStage]=useState(0),[reached,setReached]=useState(0)
 const [station,setStation]=useState(0),[sample,setSample]=useState(0),[tested,setTested]=useState(0),[running,setRunning]=useState(false)
 const idx=stage===0?sample:Math.min(tested,bottles.length-1)
 const b=bottles[idx],r=readBottle(b,setup),res=qualityRun(setup,tested)
 useEffect(()=>{if(!active)setRunning(false)},[active])
 useEffect(()=>{if(!running||!active||stage!==1)return;if(tested>=bottles.length){setRunning(false);return}const t=window.setTimeout(()=>setTested(n=>n+1),750);return ()=>clearTimeout(t)},[running,active,stage,tested])
 useEffect(()=>{if(stage===1&&res.passed)onPass()},[stage,res.passed,onPass])
 function change(p:Partial<QualitySetup>){setSetup(s=>({...s,...p}));setTested(0);setRunning(false)}
 function go(i:number){setStage(i);setReached(x=>Math.max(x,i));setRunning(false);setTested(0)}
 const label=(t:'accept'|'reject'|'unseen'|'wait')=>decisionName[t]
 return <div className="sl-mission-content">
  <header className="sl-case"><div><div className="sl-kicker">Kalite kontrol · Şişeleme hattı</div><h2>Boş şişeler nasıl satışa çıktı?</h2><p>Fabrikada bazı şişeler boş ya da kapaksız hâlde paketleniyor. Üç kontrol noktası kur, sensörleri ayarla ve kusurlu ürünleri ayır.</p></div><div className="sl-goal"><span>PAKETLEME KOŞULU</span><strong>≥ %80 + kapak</strong><small>Şişe yoksa sistem beklemeli.</small></div></header>
  <Steps labels={['Kontrol sistemini kur','Partiyi doğrula']} stage={stage} reached={reached} onChange={go}/>
  <Task title={stage===0?'Üç istasyonu sırayla dene.':'Sistemi gerçekçi numunelerle sınayalım.'}>{stage===0?'Numuneyi değiştir, sensör tipleri ve ayarlarıyla dene. PLC karar kuralını kurduktan sonra parti testine geç.':'Sekiz test durumunun her birinde sistemin kararını beklenen sonuçla karşılaştır. Yanlış karar varsa ayarlara dön.'}</Task>
  <section className="sl-workspace">
   {stage===0?<div className="sl-quality-toolbar"><Select label="Test numunesi" value={String(sample)} options={bottles.map((x,i)=>({value:String(i),label:x.name}))} onChange={v=>setSample(+v)}/><div className="sl-sample-shortcuts"><button className="sl-secondary" onClick={()=>setSample(1)}>Boş şişe</button><button className="sl-secondary" onClick={()=>setSample(0)}>Dolu şişe</button><button className="sl-secondary" onClick={()=>setSample(5)}>Kapaksız</button></div></div>:<div className="sl-line-head"><span>Test {tested} / {bottles.length}</span><b>{tested===bottles.length?'Parti tamamlandı':b.name}</b></div>}
   <div className={'sl-q-editor '+(stage===0?'editing':'')}><div className="sl-q-display"><QualityScene b={b} setup={setup} station={stage===0?station:-1}/>
   <div className="sl-quality-status"><div><span>Varlık</span><Light on={r.presence}/></div><div><span>Seviye</span><Light on={r.full}/></div><div><span>Kapak</span><Light on={r.lid}/></div><div className={'sl-decision '+r.decision}><span>PLC kararı</span><b>{label(r.decision)}</b></div><div><span>Gerçek durum</span><b>{b.present?'%'+b.level+' · '+(b.lid?'Kapak var':'Kapak yok'):'Şişe yok'}</b></div></div></div>
   {stage===0&&<div className="sl-q-settings"><div className="sl-station-tabs">{['Varlık kontrolü','Seviye kontrolü','Kapak kontrolü'].map((x,i)=><button key={x} onClick={()=>setStation(i)} className={station===i?'active':''}>{i+1}. {x}</button>)}</div>
    <div className="sl-station-body">
    {station===0?<><div className="sl-station-settings"><Select label="Varlık sensörü" value={setup.opt} options={[...opticalOptions]} onChange={v=>change({opt:v})}/><div className="sl-readout"><span>Işık kaybı</span><b>%{r.loss}</b><span>Model eşik değeri</span><b>%{r.opticalThreshold}</b></div></div><div className="sl-station-explain"><h3>Işık ne zaman kesildi?</h3><p>Retro-reflektif optik sensör, yolladığı ışığı karşıdaki reflektörden geri alır. Şeffaf cam, ışığı opak bir üründen daha az zayıflatabilir.</p><p>Şeffaf ve renkli şişe numunelerini karşılaştır. Standart veya şeffaf nesne algılamalı modelin eşik değerinin sinyali nasıl değiştirdiğine bak.</p><a href="https://www.bannerengineering.com/us/en/products/sensors/photoelectric-sensors/q26-series-clear-object-sensor.html" target="_blank" rel="noreferrer">Şeffaf nesne sensörü örneği ↗</a></div></>:station===1?<><div className="sl-station-settings"><Select label="Seviye sensörü" value={setup.level} options={[...levelOptions]} onChange={v=>change({level:v})}/><Range label="Montaj yüksekliği" value={setup.height} min={10} max={100} unit="%" onChange={v=>change({height:v})}/><Range label="Hassasiyet" value={setup.gain} min={0} max={100} unit="%" onChange={v=>change({gain:v})}/><div className="sl-readout"><span>Ölçülen etki</span><b>{r.response}/100</b><span>Algılama eşiği</span><b>{r.threshold}/100</b></div><div className="sl-meter"><span style={{width:r.response+'%'}}/><i style={{left:r.threshold+'%'}}/></div></div><div className="sl-station-explain"><h3>Camı mı, içindeki sıvıyı mı algılıyor?</h3><p>Kapasitif sensör cam duvarın arkasındaki sıvıyı, elektriksel kapasite değişimiyle algılayabilir. Hassasiyet çok yüksekse boş cam da 1 üretebilir. Çok düşükse dolu şişeyi kaçırabilir.</p><p>Boş ve dolu şişeyi aynı ayarda dene. Ardından %79 ve %80 dolu numuneleri karşılaştır; sensörün montaj yüksekliği kalite sınırını belirler.</p><a href="https://www.balluff.com/en-xi/products/areas/A0001/groups/G0102" target="_blank" rel="noreferrer">Kapasitif seviye algılama örnekleri ↗</a></div></>:<><div className="sl-station-settings"><Select label="Kapak sensörü" value={setup.lid} options={[...lidOptions]} onChange={v=>change({lid:v})}/><Range label="Kapak montaj mesafesi" value={setup.capGap} min={1} max={10} step={.5} unit=" mm" onChange={v=>change({capGap:v})}/><div className="sl-readout"><span>Örnek algılama aralığı</span><b>{h(r.lidRange)}</b></div></div><div className="sl-station-explain"><h3>Kapak var mı, sadece şişe mi var?</h3><p>Bu istasyonda metal kapağı diğer malzemelerden ayırmak istiyoruz. Kapasitif sensör bu konumda cam boynu da algılayabilir. Endüktif modelin kapağa yeterince yakın olması gerekir.</p><p>Dolu kapaklı ve dolu kapaksız örnekleri değiştirerek çıkışları karşılaştır.</p></div></>}
    </div>
    </div>}</div>
   {stage===0?<><div className="sl-rule"><Select label="PLC paketleme koşulu" value={setup.rule} options={[...ruleOptions]} onChange={v=>change({rule:v})}/><div><div className="sl-logic">{(setup.rule==='presence'?['Varlık']:setup.rule==='full'?['Varlık','Seviye']:setup.rule==='lid'?['Varlık','Kapak']:['Varlık','Seviye','Kapak']).map((x,i)=><span key={x}>{i>0&&<em>VE</em>}<b className={({'Varlık':r.presence,'Seviye':r.full,'Kapak':r.lid}[x])?'on':''}>{x}</b></span>)}<em>→</em><b className={r.accept?'on':''}>{r.accept?'Paketle':'Paketleme yok'}</b></div><p>Şişe tanındığında PLC seçili girişleri kontrol eder. Koşullar sağlanmazsa ayırır.</p></div></div>
    <div className="sl-actions"><button className="sl-primary" onClick={()=>go(1)}>Partiyi doğrula →</button></div>
   </>:<div className="sl-actions"><button className="sl-primary" disabled={running||tested===bottles.length} onClick={()=>setTested(n=>n+1)}>Bu numuneyi test et</button><button className="sl-secondary" disabled={tested===bottles.length} onClick={()=>setRunning(v=>!v)}>{running?'Ⅱ Duraklat':'▶ Tüm numuneleri çalıştır'}</button><button className="sl-quiet" onClick={()=>{setRunning(false);setTested(0)}}>↻ Sıfırla</button><button className="sl-quiet" onClick={()=>go(0)}>← Ayarlara dön</button></div>}
  </section>
  {stage===1&&<><Stats items={[{label:'Paketlenen',value:res.accepted,accent:'green'},{label:'Ayrılan',value:res.rejected},{label:'Hatalı karar',value:res.errors,accent:res.errors?'amber':''}]}/>
   <div className="sl-observations"><h3>Kalite kontrol raporu</h3><div className="sl-table-wrap"><table><thead><tr><th>Numune</th><th>Varlık / Seviye / Kapak</th><th>Beklenen</th><th>Gerçek karar</th><th>Sonuç</th></tr></thead><tbody>{bottles.map((x,i)=>{const row=res.rows[i];return <tr key={x.name}><th>{x.name}</th><td>{row?[row.presence,row.full,row.lid].map(Number).join(' / '):'—'}</td><td>{label(x.present?(x.level>=80&&x.lid?'accept':'reject'):'wait')}</td><td>{row?label(row.decision):'—'}</td><td>{row?<span className={row.correct?'sl-ok-text':'sl-warn-text'}>{row.correct?'✓ Doğru':'! Hata'}</span>:'Bekliyor'}</td></tr>})}</tbody></table></div></div>
   {tested===bottles.length&&<div className={'sl-result '+(res.passed?'success':'warn')} role="status"><div><h3>{res.passed?'Kalite kontrol sistemi çalışıyor!':res.errors+' test durumu beklenen sonucu vermedi.'}</h3><p>{res.passed?'Sistem şeffaf ve renkli şişeleri tanıdı; doluluk sınırını ve metal kapağı kontrol etti. İyi olanlar paketlendi, kusurlular ayrıldı; boş bantta bekledi.':res.unseen>0?'Bazı şişeler varlık istasyonunda algılanmadı. PLC onları izleyemedi. Bu durum ayırma işlemiyle aynı şey değildir.':'Hatalı satırlardaki 0 ve 1 değerlerine bak. Doluluk yüksekliği, hassasiyet, kapak mesafesi ve PLC kuralını yeniden değerlendir.'}</p>{res.passed&&<p><b>Çıkarım:</b> Doğru sensör, uygulamanın hedefini güvenilir biçimde algılar. Bir kalite kontrol hattında farklı fiziksel prensiplerle çalışan sensörler birlikte kullanılabilir.</p>}</div>{res.passed?<Report name="MeslekLab_Gorev02_Rapor.txt" lines={['Görev 02 – Kalite kontrol','Ayarlar: '+JSON.stringify(setup),...res.rows.map(row=>row.b.name+': '+label(row.decision)+' / '+(row.correct?'Doğru':'Hata'))]}/>:<button className="sl-primary" onClick={()=>go(0)}>Ayarları düzenle →</button>}</div>}
  </>}
 </div>
}
function loadProgress(){try{const d=JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}');return {one:d.one===true,two:d.two===true}}catch{return {one:false,two:false}}}
export function SensorLab(){
 const [mission,setMission]=useState(1),[progress,setProgress]=useState(loadProgress),[session,setSession]=useState(0)
 const passOne=()=>setProgress(p=>p.one?p:{...p,one:true})
 const passTwo=()=>setProgress(p=>p.two?p:{...p,two:true})
 useEffect(()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(progress))}catch{/* storage not available */}},[progress])
 return <div className="sensor-lab"><Artwork/><nav className="sl-missions" aria-label="Görev seçimi">
  <button className={mission===1?'active':''} onClick={()=>setMission(1)}><span className="sl-mission-number">01</span><span><b>Kayıp 37 Ürün</b><small>{progress.one?'✓ Tamamlandı':'Malzeme · Algılama mesafesi'}</small></span><span className="sl-mission-arrow">›</span></button>
  <button className={mission===2?'active':''} disabled={!progress.one} onClick={()=>setMission(2)}><span className="sl-mission-number">02</span><span><b>Boş şişeler</b><small>{progress.two?'✓ Tamamlandı':progress.one?'Optik · Seviye · Çoklu sensör':'1. görevin ardından açılır'}</small></span><span className="sl-mission-arrow">{progress.one?'›':'🔒'}</span></button>
 </nav>
 <div hidden={mission!==1}><MissionOne key={session} active={mission===1} onPass={passOne} openNext={()=>{passOne();setMission(2)}}/></div>
 {progress.one&&<div hidden={mission!==2}><MissionTwo active={mission===2} onPass={passTwo}/></div>}
 <footer className="sl-footer"><details><summary>Simülasyon hakkında</summary><p>Mesafeler, ışık kaybı ve hassasiyet eğitimi için sadeleştirilmiş modeller kullanılır. İlk görevde standart endüktif örneği ifm IGT240 verilerine dayanır. Diğer sayılar örnek değerlerdir; gerçek sensör seçimi ve montajı için üretici teknik föyü, hedef boyutu, malzeme ve ortam koşulları esas alınır.</p></details><button className="sl-quiet sl-restart" onClick={()=>{setMission(1);setProgress({one:false,two:false});setSession(x=>x+1)}}>Görevleri baştan başlat</button></footer>
 </div>
}
