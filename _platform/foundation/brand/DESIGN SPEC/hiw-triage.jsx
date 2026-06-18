// @ds-adherence-ignore -- motion scene (inline styles by design)
// branded+Flow — "How it works: Daily Comms Triage". Composes window.HIW kit.
// Flow: it all comes in at once → sorted by what matters → next step on every one → one list each morning.

(function(){
  const { C, E, lerp, dp, rev, win, Tick, Panel, Pill, Scene } = window.HIW;
  const DUR = 22;

  const raw = [
    { src:'EMAIL',      t:'9:02', s:'“Quote for a kitchen?”', x:150, y:210, rot:-3 },
    { src:'VOICEMAIL',  t:'8:47', s:'Missed — bathroom reno', x:230, y:360, rot:2 },
    { src:'WEB FORM',   t:'8:31', s:'New lead · whole-home', x:170, y:510, rot:-2 },
    { src:'TEXT',       t:'8:12', s:'“Still on for Thu?”', x:250, y:650, rot:3 },
    { src:'MISSED CALL',t:'7:58', s:'(818) 555-0199', x:170, y:792, rot:-1 },
  ];
  // prioritized list (sorted)
  const rows = [
    { p:'01', from:'Web form · whole-home', nx:'Call back — hot lead', rem:'by 10:00', tone:'alert' },
    { p:'02', from:'Email · kitchen quote', nx:'Send estimate', rem:'today', tone:'wait' },
    { p:'03', from:'Voicemail · bathroom', nx:'Book site visit', rem:'today', tone:'wait' },
    { p:'04', from:'Text · confirm Thu', nx:'Reply — confirmed', rem:'2 min', tone:'done' },
  ];

  function RawCard({ it, lt, i }){
    const r = rev(lt, 0.5 + i*0.32, 0.6, 18);
    const gone = dp(lt, 5.2 + i*0.12, 0.7);              // pulled into the list
    const op = r.opacity * (1 - 0.78*gone);
    const tx = it.x + gone*120, ty = it.y - gone*8;
    return (
      <div style={{ position:'absolute', left:tx, top:ty, width:300, opacity:op, transform:`translateY(${r.ty}px) rotate(${it.rot*(1-gone)}deg)`,
        background:C.panel, border:`1px solid ${C.border}`, borderRadius:12, padding:'12px 14px' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
          <span style={{ fontFamily:C.mono, fontSize:10, letterSpacing:'0.16em', color:C.fg4 }}>{it.src}</span>
          <span style={{ fontFamily:C.mono, fontSize:10, color:C.fg5 }}>{it.t}</span>
        </div>
        <div style={{ fontFamily:C.poppins, fontWeight:300, fontSize:16, color:C.fg2 }}>{it.s}</div>
      </div>
    );
  }

  function ListRow({ row, lt, i }){
    const r = rev(lt, 5.6 + i*0.5, 0.6, 20);
    const nx = dp(lt, 8.4 + i*0.3, 0.6);                 // next-step column fills
    const hi = i===0 ? dp(lt, 11.6, 1.2) : 0;            // top item highlight
    return (
      <div style={{ position:'relative', margin:'8px 12px', height:78, borderRadius:12,
        background: i===0 ? `rgba(43,233,217,${0.05+0.04*hi})` : 'transparent',
        border:`1px solid ${ i===0 ? `rgba(43,233,217,${0.18+0.2*hi})` : C.border }`,
        opacity:r.opacity, transform:`translateX(${(1-r.opacity)*40}px)`,
        display:'grid', gridTemplateColumns:'0.5fr 1.5fr 1.3fr', alignItems:'center', padding:'0 18px' }}>
        <span style={{ fontFamily:C.mono, fontSize:20, color:C.bright, letterSpacing:'0.05em' }}>{row.p}</span>
        <div style={{ fontFamily:C.poppins, fontWeight:400, fontSize:18, color:C.fg1 }}>{row.from}</div>
        <div style={{ opacity:nx, display:'flex', flexDirection:'column', gap:4 }}>
          <span style={{ fontFamily:C.poppins, fontWeight:300, fontSize:16, color:C.fg2 }}>{row.nx}</span>
          <span style={{ display:'inline-flex', width:'fit-content' }}><Pill tone={row.tone}>{row.rem}</Pill></span>
        </div>
      </div>
    );
  }

  function render(lt){
    // funnel connector
    const fdraw = dp(lt, 4.8, 0.8);
    return (
      <React.Fragment>
        {raw.map((it,i)=><RawCard key={i} it={it} lt={lt} i={i}/>)}
        {lt>4.6 && lt<6.6 && (
          <svg width="1920" height="1080" style={{ position:'absolute', inset:0, pointerEvents:'none' }}>
            <path d="M 480 520 C 600 520, 640 360, 740 320" fill="none" stroke={C.bright} strokeWidth="1.4" opacity="0.4"
              pathLength="1" strokeDasharray="1" strokeDashoffset={1-fdraw}/>
          </svg>
        )}
        <Panel lt={lt} x={720} y={196} w={1024} h={720}
          title="Today" tag="PRIORITIZED"
          stats={[['Items', String(Math.round(4*dp(lt,5.6,3)))],['Done','1']]}
          headers={{ cols:'0.5fr 1.5fr 1.3fr', labels:['#','From','Next step'] }}>
          {rows.map((row,i)=><ListRow key={i} row={row} lt={lt} i={i}/>)}
        </Panel>
      </React.Fragment>
    );
  }

  const caps = [
    { s:1.6, e:5.0,  k:'01', t:'It all comes in at once', sub:'Calls, email, voicemail, forms, texts' },
    { s:5.0, e:8.4,  k:'02', t:'Sorted by what matters', sub:'One prioritized list, every morning' },
    { s:8.4, e:11.6, k:'03', t:'A next step on every one', sub:'With reminders so nothing stalls' },
    { s:11.6,e:18.8, k:'04', t:'You start the day in control', sub:'Before you ever pick up the phone' },
  ];

  window.TriageFlow = () => (
    <Scene duration={DUR+3} eyebrow="HOW IT WORKS"
      pain={{ dur:3, kicker:'BEFORE 9 AM', line:<span>The day&rsquo;s already a pile of <span style={{color:C.bright}}>missed messages</span>.</span> }}
      title={<span>Daily <em style={{fontStyle:'normal',color:C.accent,fontWeight:500}}>comms triage</em>.</span>}
      resolveTitle="Your whole day," resolveAccent="triaged by morning."
      caps={caps} render={render}/>
  );
})();
