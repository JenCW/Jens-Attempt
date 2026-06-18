// @ds-adherence-ignore -- motion scene (inline styles by design for the animation engine)
// branded+Flow — "How it works: AI Phone Receptionist" explainer scene.
// Composes on animations.jsx (Stage/Sprite/Easing/clamp on window).
// Flow: a live call comes in → answered → details captured → booked → posted to the Hub.

const HW = {
  bg:'#141414', panel:'#1C1C1A', panel2:'#242422', well:'#0E0E0E', screen:'#101010',
  fg1:'rgba(255,255,255,.98)', fg2:'rgba(255,255,255,.82)', fg3:'rgba(255,255,255,.60)', fg4:'rgba(255,255,255,.40)', fg5:'rgba(255,255,255,.26)',
  accent:'#21B9B2', bright:'#2BE9D9', light:'#80F2E8', deep:'#094856', mid:'#147D81', alert:'#e0564b',
  border:'rgba(255,255,255,.10)', border2:'rgba(255,255,255,.18)', tealsoft:'rgba(43,233,217,.12)', tealline:'rgba(43,233,217,.34)',
  poppins:"'Poppins',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",
  mono:"'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace",
};
const HE = window.Easing, hlerp = (a,b,t)=>a+(b-a)*t;
const hdp  = (lt,s,d,e=HE.easeInOutCubic)=> e(window.clamp((lt-s)/d,0,1));
const hrev = (lt,s,d=0.7,dist=20)=>{ const p=hdp(lt,s,d,HE.easeOutCubic); return {opacity:p, ty:(1-p)*dist}; };
const hwin = (lt,s,e,f=0.4)=> Math.min( window.clamp((lt-s)/f,0,1), window.clamp((e-lt)/f,0,1) );

const HW_DUR = 24;

// ── small UI atoms ───────────────────────────────────────────
function HWTick({ p=1, size=18, x=0, y=0, color=HW.bright }){
  // animated check
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" style={{position:'absolute', left:x, top:y, overflow:'visible'}}>
      <circle cx="9" cy="9" r="8" fill="none" stroke={color} strokeWidth="1.4" opacity={0.35*p}/>
      <path d="M5 9.2 l2.6 2.6 L13 6.4" fill="none" stroke={color} strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1-window.clamp(p,0,1)} />
    </svg>
  );
}

function HWField({ label, value, lt, start }){
  const r = hrev(lt, start, 0.55, 16);
  const tick = hdp(lt, start+0.25, 0.5, HE.easeOutCubic);
  return (
    <div style={{ position:'relative', opacity:r.opacity, transform:`translateY(${r.ty}px)`,
      display:'flex', flexDirection:'column', gap:5, padding:'12px 0', borderBottom:`1px solid ${HW.border}` }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <span style={{ fontFamily:HW.mono, fontSize:11, letterSpacing:'0.18em', color:HW.fg4, textTransform:'uppercase' }}>{label}</span>
        <span style={{ position:'relative', width:18, height:18 }}><HWTick p={tick}/></span>
      </div>
      <span style={{ fontFamily:HW.poppins, fontWeight:400, fontSize:21, letterSpacing:'-0.01em', color:HW.fg1, lineHeight:1.1 }}>{value}</span>
    </div>
  );
}

// ── the phone ────────────────────────────────────────────────
function HWPhone({ lt }){
  const PX=176, PY=150, PW=452, PH=828, pad=26;
  const sx = PX+14, sy = PY+14, sw = PW-28, sh = PH-28;        // screen rect
  const frame = hrev(lt, 0.2, 0.9, 24);

  // call timer
  const live = lt > 2.6;
  const secs = Math.max(0, Math.floor((lt-2.6)*1.6));
  const tstr = '0:'+String(10+secs).padStart(2,'0');
  const ringPulse = 0.5+0.5*Math.sin(lt*7);
  const answered = lt > 3.4;

  // waveform bars
  const bars = [];
  for(let i=0;i<22;i++){
    const h = answered ? (8 + 20*Math.abs(Math.sin(lt*4 + i*0.6)) * (0.4+0.6*Math.sin(i))) : 3;
    bars.push(h);
  }

  return (
    <div style={{ position:'absolute', left:PX, top:PY, width:PW, height:PH, opacity:frame.opacity, transform:`translateY(${frame.ty}px)` }}>
      {/* body */}
      <div style={{ position:'absolute', inset:0, borderRadius:50, background:'linear-gradient(165deg,#2a2b2e,#141416)',
        boxShadow:'0 40px 80px -20px rgba(0,0,0,.7), inset 0 0 0 1px rgba(255,255,255,.05)' }}/>
      {/* screen */}
      <div style={{ position:'absolute', left:14, top:14, width:sw, height:sh, borderRadius:38, background:HW.screen, overflow:'hidden',
        boxShadow:'inset 0 0 0 1px rgba(255,255,255,.04)' }}>
        {/* status bar */}
        <div style={{ position:'absolute', top:0, left:0, right:0, height:46, display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 30px' }}>
          <span style={{ fontFamily:HW.mono, fontSize:13, color:HW.fg3 }}>9:41</span>
          <span style={{ width:88, height:26, background:'#000', borderRadius:14, position:'absolute', left:'50%', top:9, transform:'translateX(-50%)' }}/>
          <span style={{ fontFamily:HW.mono, fontSize:12, color:HW.fg4 }}>5G</span>
        </div>

        {/* content */}
        <div style={{ position:'absolute', top:62, left:pad, right:pad, bottom:24 }}>
          {/* call header card */}
          <div style={{ background:HW.panel, border:`1px solid ${HW.border}`, borderRadius:16, padding:'16px 18px', position:'relative' }}>
            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
              <span style={{ position:'relative', width:11, height:11 }}>
                <span style={{ position:'absolute', inset:0, borderRadius:'50%', background:answered?HW.bright:'#e0564b' }}/>
                {!answered && <span style={{ position:'absolute', inset:-3, borderRadius:'50%', border:'2px solid #e0564b', opacity:ringPulse }}/>}
              </span>
              <span style={{ fontFamily:HW.mono, fontSize:12, letterSpacing:'0.16em', color:answered?HW.bright:'#e0564b', textTransform:'uppercase' }}>
                {answered ? 'Live call · '+tstr : 'Incoming call'}
              </span>
            </div>
            <div style={{ marginTop:12, fontFamily:HW.poppins, fontWeight:500, fontSize:24, color:HW.fg1, letterSpacing:'-0.02em' }}>
              {answered ? 'Dana Reyes' : 'Unknown caller'}
            </div>
            <div style={{ marginTop:3, fontFamily:HW.poppins, fontWeight:300, fontSize:15, color:HW.fg3 }}>
              {answered ? 'New inquiry · answered by branded+Flow' : '(818) 555-0142'}
            </div>
            {/* waveform */}
            {answered && (
              <div style={{ marginTop:16, display:'flex', alignItems:'center', gap:4, height:34 }}>
                {bars.map((h,i)=>(
                  <span key={i} style={{ width:4, height:h, borderRadius:2, background:HW.bright, opacity:0.5+0.5*(h/30) }}/>
                ))}
              </div>
            )}
            {/* answer affordance before pickup */}
            {!answered && (
              <div style={{ marginTop:16, display:'flex', gap:10 }}>
                <span style={{ flex:1, height:44, borderRadius:12, background:HW.bright, display:'flex', alignItems:'center', justifyContent:'center',
                  fontFamily:HW.mono, fontSize:12, letterSpacing:'0.14em', color:'#06302e', transform:`scale(${0.98+0.02*ringPulse})` }}>ANSWERING…</span>
              </div>
            )}
          </div>

          {/* captured fields */}
          <div style={{ marginTop:18 }}>
            {lt>5.4 && <div style={{ fontFamily:HW.mono, fontSize:11, letterSpacing:'0.2em', color:HW.fg4, marginBottom:4, opacity:hdp(lt,5.4,0.5) }}>CAPTURED</div>}
            <HWField label="Name"     value="Dana Reyes"            lt={lt} start={5.8}/>
            <HWField label="Project"  value="Kitchen remodel"       lt={lt} start={6.7}/>
            <HWField label="Budget"   value="$60–80k"               lt={lt} start={7.6}/>
            <HWField label="Timeline" value="6–8 weeks"             lt={lt} start={8.5}/>
          </div>

          {/* booking card */}
          {lt>11.0 && (()=>{ const r=hrev(lt,11.2,0.6,18); const tk=hdp(lt,11.7,0.5);
            return (
              <div style={{ marginTop:16, background:HW.tealsoft, border:`1px solid rgba(43,233,217,.34)`, borderRadius:14, padding:'14px 16px',
                opacity:r.opacity, transform:`translateY(${r.ty}px)`, position:'relative' }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <span style={{ fontFamily:HW.mono, fontSize:11, letterSpacing:'0.18em', color:HW.bright }}>BOOKED</span>
                  <span style={{ position:'relative', width:18, height:18 }}><HWTick p={tk}/></span>
                </div>
                <div style={{ marginTop:8, fontFamily:HW.poppins, fontWeight:400, fontSize:20, color:HW.fg1, letterSpacing:'-0.01em' }}>Thu · 2:00 PM</div>
                <div style={{ marginTop:2, fontFamily:HW.poppins, fontWeight:300, fontSize:14, color:HW.fg3 }}>On-site estimate</div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}

// ── the Hub dashboard ────────────────────────────────────────
function HWHub({ lt }){
  const HX=748, HY=196, HWd=996, HHt=720;
  const frame = hrev(lt, 0.6, 1.0, 26);
  // the new lead card slides in after the "post" pulse
  const cardIn = hdp(lt, 15.2, 0.9, HE.easeOutCubic);
  const cardHi = hdp(lt, 15.6, 1.4);                     // highlight settle
  const statTick = (s)=> Math.floor(hdp(lt,s,0.8)* 1);

  const rows = [
    { c:'Marcus Hale',  p:'Bath remodel',     s:'Follow-up', st:'wait', nx:'Call back Fri', dim:0.5 },
    { c:'Priya N.',     p:'Whole-home',       s:'Booked',    st:'done', nx:'Mon 10:00', dim:0.5 },
  ];

  return (
    <div style={{ position:'absolute', left:HX, top:HY, width:HWd, height:HHt, opacity:frame.opacity, transform:`translateY(${frame.ty}px)` }}>
      <div style={{ position:'absolute', inset:0, borderRadius:18, background:HW.panel, border:`1px solid ${HW.border}`,
        boxShadow:'0 40px 90px -30px rgba(0,0,0,.6)' }}/>
      {/* top bar */}
      <div style={{ position:'absolute', top:0, left:0, right:0, height:64, display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 28px', borderBottom:`1px solid ${HW.border}` }}>
        <div style={{ display:'flex', alignItems:'center', gap:14 }}>
          <span style={{ fontFamily:HW.poppins, fontWeight:600, fontSize:22, letterSpacing:'-0.03em', color:HW.fg1 }}>The Hub</span>
          <span style={{ fontFamily:HW.mono, fontSize:11, letterSpacing:'0.18em', color:HW.fg4 }}>· TODAY</span>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          {[['Calls',3],['Booked',2],['Follow-ups',1]].map((s,i)=>(
            <span key={i} style={{ display:'inline-flex', gap:8, alignItems:'baseline', padding:'7px 14px', borderRadius:999, background:HW.well, border:`1px solid ${HW.border}` }}>
              <span style={{ fontFamily:HW.mono, fontSize:10, letterSpacing:'0.14em', color:HW.fg4, textTransform:'uppercase' }}>{s[0]}</span>
              <span style={{ fontFamily:HW.poppins, fontWeight:600, fontSize:15, color:HW.bright }}>{s[1] + (i<2 ? statTick(16.2):0)}</span>
            </span>
          ))}
        </div>
      </div>

      {/* column headers */}
      <div style={{ position:'absolute', top:64, left:0, right:0, height:38, display:'grid', gridTemplateColumns:'1.3fr 1.3fr 0.9fr 1fr', alignItems:'center', padding:'0 28px', borderBottom:`1px solid ${HW.border}` }}>
        {['Caller','Project','Status','Next step'].map((h,i)=>(
          <span key={i} style={{ fontFamily:HW.mono, fontSize:10, letterSpacing:'0.2em', color:HW.fg4, textTransform:'uppercase' }}>{h}</span>
        ))}
      </div>

      {/* rows */}
      <div style={{ position:'absolute', top:110, left:0, right:0, padding:'0 16px' }}>
        {/* NEW lead card */}
        <div style={{ position:'relative', margin:'10px 12px', height:74, borderRadius:12,
          background:hlerp(0.0,1,cardHi)?`rgba(43,233,217,${0.06+0.04*cardHi})`:'transparent',
          border:`1px solid rgba(43,233,217,${0.18+0.22*cardHi})`,
          opacity:cardIn, transform:`translateX(${(1-cardIn)*60}px)`,
          display:'grid', gridTemplateColumns:'1.3fr 1.3fr 0.9fr 1fr', alignItems:'center', padding:'0 12px' }}>
          <span style={{ position:'absolute', left:0, top:12, bottom:12, width:3, borderRadius:3, background:HW.bright }}/>
          <div>
            <div style={{ fontFamily:HW.poppins, fontWeight:500, fontSize:18, color:HW.fg1 }}>Dana Reyes</div>
            <div style={{ fontFamily:HW.mono, fontSize:11, letterSpacing:'0.1em', color:HW.bright, marginTop:3 }}>NEW · just now</div>
          </div>
          <div style={{ fontFamily:HW.poppins, fontWeight:300, fontSize:16, color:HW.fg2 }}>Kitchen remodel<div style={{ fontSize:13, color:HW.fg4 }}>$60–80k · 6–8 wks</div></div>
          <div><span style={{ fontFamily:HW.mono, fontSize:11, fontWeight:600, letterSpacing:'0.1em', color:HW.bright, background:HW.tealsoft, padding:'4px 10px', borderRadius:6 }}>BOOKED</span></div>
          <div style={{ fontFamily:HW.poppins, fontWeight:300, fontSize:15, color:HW.fg2 }}>Confirm Thu 2:00</div>
        </div>

        {/* existing rows */}
        {rows.map((r,i)=>(
          <div key={i} style={{ margin:'2px 12px', height:66, opacity:0.55, borderTop:`1px solid ${HW.border}`,
            display:'grid', gridTemplateColumns:'1.3fr 1.3fr 0.9fr 1fr', alignItems:'center', padding:'0 12px' }}>
            <div style={{ fontFamily:HW.poppins, fontWeight:500, fontSize:17, color:HW.fg2 }}>{r.c}</div>
            <div style={{ fontFamily:HW.poppins, fontWeight:300, fontSize:15, color:HW.fg3 }}>{r.p}</div>
            <div><span style={{ fontFamily:HW.mono, fontSize:10, fontWeight:600, letterSpacing:'0.1em',
              color:r.st==='done'?HW.bright:HW.fg3, padding:'3px 9px', borderRadius:6, border:`1px solid ${HW.border}` }}>{r.s}</span></div>
            <div style={{ fontFamily:HW.poppins, fontWeight:300, fontSize:14, color:HW.fg4 }}>{r.nx}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── connector pulse (phone → hub) at post time ───────────────
function HWConnector({ lt }){
  const x1=628, y1=560, x2=760, y2=300;
  const draw = hdp(lt, 14.4, 0.6);
  const trav = window.clamp((lt-14.8)/0.7, 0, 1);
  const px = hlerp(x1,x2, HE.easeInOutCubic(trav)), py = hlerp(y1,y2, HE.easeInOutCubic(trav));
  const show = lt>14.2 && lt<16.2;
  if(!show) return null;
  return (
    <svg width="1920" height="1080" style={{ position:'absolute', inset:0, pointerEvents:'none' }}>
      <path d={`M ${x1} ${y1} C ${x1+90} ${y1-30}, ${x2-90} ${y2+60}, ${x2} ${y2}`} fill="none"
        stroke={HW.bright} strokeWidth="1.5" opacity="0.5" pathLength="1" strokeDasharray="1" strokeDashoffset={1-draw} />
      {trav>0 && trav<1 && <circle cx={px} cy={py} r="6" fill={HW.bright} style={{ filter:'drop-shadow(0 0 8px rgba(43,233,217,.8))' }}/>}
    </svg>
  );
}

// ── captions (one phrase per beat) ───────────────────────────
function HWCaptions({ lt }){
  const caps = [
    { s:2.4, e:5.5,  k:'01', t:'A call comes in', sub:'Answered 24/7, in your business’s voice' },
    { s:5.5, e:10.9, k:'02', t:'Every detail, captured', sub:'Name, project, budget, timeline' },
    { s:11.0,e:14.3, k:'03', t:'Booked on your calendar', sub:'No phone tag, no missed lead' },
    { s:14.3,e:18.8, k:'04', t:'Posted to the Hub', sub:'Logged with context and the next step' },
    { s:18.8,e:21.4, k:'05', t:'Nothing slips through', sub:'Every call, lead, and task in one view' },
  ];
  return (
    <div style={{ position:'absolute', left:0, right:0, bottom:74, display:'flex', justifyContent:'center', pointerEvents:'none' }}>
      {caps.map((c,i)=>{ const o=hwin(lt,c.s,c.e,0.45); if(o<=0.01) return null;
        return (
          <div key={i} style={{ position:'absolute', textAlign:'center', opacity:o, transform:`translateY(${(1-o)*10}px)` }}>
            <div style={{ display:'inline-flex', alignItems:'center', gap:14, marginBottom:14 }}>
              <span style={{ width:30, height:1, background:HW.accent }}/>
              <span style={{ fontFamily:HW.mono, fontSize:13, letterSpacing:'0.28em', color:HW.bright }}>{c.k} / 05</span>
              <span style={{ width:30, height:1, background:HW.accent }}/>
            </div>
            <div style={{ fontFamily:HW.poppins, fontWeight:400, fontSize:42, letterSpacing:'-0.03em', color:HW.fg1, lineHeight:1 }}>{c.t}</div>
            <div style={{ fontFamily:HW.poppins, fontWeight:300, fontSize:19, color:HW.fg3, marginTop:10 }}>{c.sub}</div>
          </div>
        );
      })}
    </div>
  );
}

// ── header + resolve ─────────────────────────────────────────
function HWChrome({ lt }){
  const head = hrev(lt, 0.3, 0.8);
  const res = hwin(lt, 21.4, HW_DUR, 0.5);
  return (
    <React.Fragment>
      {/* top-left label */}
      <div style={{ position:'absolute', left:80, top:64, opacity:head.opacity*(1-res), transform:`translateY(${head.ty}px)` }}>
        <div style={{ display:'inline-flex', alignItems:'center', gap:16 }}>
          <span style={{ width:40, height:1, background:HW.accent }}/>
          <span style={{ fontFamily:HW.mono, fontSize:15, letterSpacing:'0.28em', color:HW.bright }}>HOW IT WORKS</span>
        </div>
        <div style={{ marginTop:14, fontFamily:HW.poppins, fontWeight:300, fontSize:40, letterSpacing:'-0.03em', color:HW.fg1 }}>
          The AI phone <em style={{ fontStyle:'normal', color:HW.bright, fontWeight:500 }}>receptionist</em>.
        </div>
      </div>

      {/* resolve tagline */}
      {res>0.01 && (
        <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', opacity:res }}>
          <div style={{ fontFamily:HW.poppins, fontWeight:300, fontSize:72, letterSpacing:'-0.04em', color:HW.fg1, textAlign:'center', lineHeight:1.04 }}>
            Every call answered.<br/><span style={{ color:HW.bright }}>Every lead in the Hub.</span>
          </div>
          <div style={{ marginTop:40 }}>
            <span style={{ fontFamily:HW.poppins, display:'inline-flex', alignItems:'baseline', fontSize:46, letterSpacing:'-0.052em', color:HW.fg1 }}>
              <span style={{ fontWeight:300, fontSize:'0.965em', letterSpacing:'-0.056em' }}>branded</span>
              <span style={{ fontWeight:500, fontSize:'0.90em', margin:'0 -0.05em', background:'linear-gradient(315deg,#094856,#147D81 22%,#2BE9D9 50%,#20B4AE 78%,#094856)', WebkitBackgroundClip:'text', backgroundClip:'text', WebkitTextFillColor:'transparent', color:'transparent' }}>+</span>
              <span style={{ fontWeight:600, fontSize:'1.06em', letterSpacing:'-0.064em' }}>Flow</span>
            </span>
          </div>
        </div>
      )}
    </React.Fragment>
  );
}

// ── master scene ─────────────────────────────────────────────
const HW_PD = 3; // pain cold-open seconds
function ReceptionistFlow(){
  return (
    <window.Sprite start={0} end={HW_DUR+HW_PD} keepMounted>
      {({ localTime })=>{
        const raw = localTime, lt = raw - HW_PD;
        const total = HW_DUR + HW_PD;
        const envelope = Math.min( window.clamp(raw/0.5,0,1), window.clamp((total-raw)/0.5,0,1) );
        const stageA = 1 - hwin(lt, HW_DUR-2.6, HW_DUR, 0.5);
        const painO = Math.min( window.clamp((raw-0.2)/0.55,0,1), window.clamp((HW_PD-0.2-raw)/0.5,0,1) );
        return (
          <div style={{ position:'absolute', inset:0, background:HW.bg, opacity:envelope, fontFamily:HW.poppins }}>
            <div style={{ position:'absolute', inset:0, opacity:0.5,
              backgroundImage:'linear-gradient(rgba(255,255,255,.02) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.02) 1px,transparent 1px)',
              backgroundSize:'80px 80px' }}/>
            <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse 70% 60% at 60% 45%, rgba(43,233,217,.06), transparent 60%)' }}/>

            <div style={{ position:'absolute', inset:0, opacity:stageA }}>
              <HWPhone lt={lt}/>
              <HWHub lt={lt}/>
              <HWConnector lt={lt}/>
              <HWCaptions lt={lt}/>
            </div>
            <HWChrome lt={lt}/>

            {painO>0.01 && (
              <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', opacity:painO, padding:'0 12%' }}>
                <div style={{ display:'inline-flex', alignItems:'center', gap:14, marginBottom:26, transform:`translateY(${(1-painO)*-8}px)` }}>
                  <span style={{ width:34, height:1, background:HW.fg4 }}/>
                  <span style={{ fontFamily:HW.mono, fontSize:14, letterSpacing:'0.3em', color:HW.fg3 }}>THE COST OF A MISSED CALL</span>
                </div>
                <div style={{ fontFamily:HW.poppins, fontWeight:300, fontSize:82, lineHeight:1.02, letterSpacing:'-0.04em', color:HW.fg1, textAlign:'center', maxWidth:'17ch', transform:`translateY(${(1-painO)*12}px)` }}>
                  A missed call is a job that calls <span style={{ color:HW.bright }}>someone else</span>.
                </div>
              </div>
            )}
          </div>
        );
      }}
    </window.Sprite>
  );
}

Object.assign(window, { ReceptionistFlow });
