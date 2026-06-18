// @ds-adherence-ignore -- motion scene (inline styles by design)
// branded+Flow — "How it works: The Hub". Composes window.HIW kit.
// Flow: four systems, always on → everything flows to one place → one view of the whole business.

(function(){
  const { C, E, lerp, dp, rev, win, Tick, Panel, Pill, Scene } = window.HIW;
  const DUR = 23;

  const sources = [
    { k:'01', name:'Answer',     sub:'AI receptionist', n:'6 calls',  y:236 },
    { k:'02', name:'Triage',     sub:'Daily comms',     n:'12 sorted',y:392 },
    { k:'03', name:'Follow-up',  sub:'Nurture',         n:'4 warm',   y:548 },
    { k:'04', name:'Visibility', sub:'Presence',        n:'2 posts',  y:704 },
  ];

  function SourceCard({ s, lt, i }){
    const r = rev(lt, 0.6 + i*0.34, 0.6, 18);
    const live = dp(lt, 2.4 + i*0.2, 0.6);
    return (
      <div style={{ position:'absolute', left:140, top:s.y, width:330, height:118, opacity:r.opacity, transform:`translateY(${r.ty}px)`,
        background:C.panel, border:`1px solid ${C.border}`, borderRadius:16, padding:'16px 20px' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <span style={{ fontFamily:C.mono, fontSize:11, letterSpacing:'0.2em', color:C.bright }}>{s.k}</span>
          <span style={{ position:'relative', width:9, height:9 }}>
            <span style={{ position:'absolute', inset:0, borderRadius:'50%', background:C.bright, opacity:live }}/>
            <span style={{ position:'absolute', inset:-4, borderRadius:'50%', border:`1.5px solid ${C.bright}`, opacity:live*(0.4+0.4*Math.sin(lt*5+i)) }}/>
          </span>
        </div>
        <div style={{ marginTop:8, fontFamily:C.poppins, fontWeight:500, fontSize:23, letterSpacing:'-0.02em', color:C.fg1 }}>{s.name}</div>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline', marginTop:4 }}>
          <span style={{ fontFamily:C.poppins, fontWeight:300, fontSize:14, color:C.fg4 }}>{s.sub}</span>
          <span style={{ fontFamily:C.mono, fontSize:12, letterSpacing:'0.08em', color:C.fg2, opacity:live }}>{s.n}</span>
        </div>
      </div>
    );
  }

  const feed = [
    { k:'01', t:'Dana Reyes booked', d:'Thu 2:00 PM', tone:'teal',  at:6.0 },
    { k:'02', t:'Whole-home lead — call back', d:'by 10:00', tone:'alert', at:7.0 },
    { k:'03', t:'Marcus replied — warm', d:'just now', tone:'done', at:8.0 },
    { k:'04', t:'Instagram post published', d:'9:00 AM', tone:'neutral', at:9.0 },
    { k:'04', t:'4.9★ review answered', d:'8:40 AM', tone:'done', at:10.0 },
  ];

  function FeedRow({ lt, f, i }){
    const r = rev(lt, f.at, 0.55, 18);
    return (
      <div style={{ opacity:r.opacity, transform:`translateX(${(1-r.opacity)*40}px)`, display:'grid', gridTemplateColumns:'0.4fr 1.7fr 0.9fr', alignItems:'center', height:74, padding:'0 18px', borderBottom:`1px solid ${C.border}` }}>
        <span style={{ fontFamily:C.mono, fontSize:12, letterSpacing:'0.14em', color:C.fg4 }}>{f.k}</span>
        <span style={{ fontFamily:C.poppins, fontWeight:400, fontSize:18, color:C.fg1 }}>{f.t}</span>
        <span style={{ justifySelf:'end', display:'flex', alignItems:'center', gap:12 }}>
          <span style={{ fontFamily:C.poppins, fontWeight:300, fontSize:14, color:C.fg4 }}>{f.d}</span>
          <Pill tone={f.tone}>{f.tone==='alert'?'NOW':f.tone==='teal'?'BOOKED':'DONE'}</Pill>
        </span>
      </div>
    );
  }

  function render(lt){
    const HX=708, HY=196;
    return (
      <React.Fragment>
        {sources.map((s,i)=><SourceCard key={i} s={s} lt={lt} i={i}/>)}
        {/* connectors from each source into the hub */}
        <svg width="1920" height="1080" style={{ position:'absolute', inset:0, pointerEvents:'none' }}>
          {sources.map((s,i)=>{
            const x1=470, y1=s.y+59, x2=HX, y2=400;
            const draw=dp(lt, 4.2+i*0.18, 0.7);
            const trav=window.clamp((lt-(4.6+i*0.25))/0.8,0,1);
            const px=lerp(x1,x2,E.easeInOutCubic(trav)), py=lerp(y1,y2,E.easeInOutCubic(trav));
            return (
              <g key={i}>
                <path d={`M ${x1} ${y1} C ${x1+80} ${y1}, ${x2-80} ${y2}, ${x2} ${y2}`} fill="none" stroke={C.bright} strokeWidth="1.3" opacity="0.32" pathLength="1" strokeDasharray="1" strokeDashoffset={1-draw}/>
                {trav>0 && trav<1 && <circle cx={px} cy={py} r="5" fill={C.bright} style={{ filter:'drop-shadow(0 0 6px rgba(43,233,217,.8))' }}/>}
              </g>
            );
          })}
        </svg>
        <Panel lt={lt} x={HX} y={HY} w={1056} h={720} title="The Hub" tag="LIVE"
          stats={[['Calls', String(Math.round(6*dp(lt,5,3)))],['Booked','3'],['Posts','2']]}
          headers={{ cols:'0.4fr 1.7fr 0.9fr', labels:['Src','Activity','Status'] }}>
          {feed.map((f,i)=><FeedRow key={i} lt={lt} f={f} i={i}/>)}
        </Panel>
      </React.Fragment>
    );
  }

  const caps = [
    { s:1.4, e:4.4,  k:'01', t:'Four systems, always on', sub:'Answer, triage, follow-up, visibility' },
    { s:4.4, e:7.0,  k:'02', t:'Everything flows to one place', sub:'No app-hopping, nothing scattered' },
    { s:7.0, e:11.0, k:'03', t:'Calls, leads, tasks, posts — one feed', sub:'With the next step on each' },
    { s:11.0,e:19.8, k:'04', t:'You see the whole business', sub:'On any screen, in a single view' },
  ];

  window.HubFlow = () => (
    <Scene duration={DUR+3} eyebrow="HOW IT WORKS"
      pain={{ dur:3, kicker:'FIVE TABS, FOUR LOGINS', line:<span>And still <span style={{color:C.bright}}>no one view</span> of the business.</span> }}
      title={<span>The <em style={{fontStyle:'normal',color:C.accent,fontWeight:500}}>Hub</em>.</span>}
      resolveTitle="One front office." resolveAccent="One view of everything."
      caps={caps} render={render}/>
  );
})();
