// @ds-adherence-ignore -- motion kit (inline styles by design for the animation engine)
// branded+Flow — "How it works" shared KIT (LIGHT theme + pain-point cold open).
// Reusable atoms + scene scaffold for the per-pillar explainer videos.
// Composes on animations.jsx (Stage/Sprite/Easing/clamp on window). Exports → window.HIW.

(function(){
  const C = {
    // DARK brand surface (approved). Lightness lives elsewhere as a complement.
    bg:'#141414', panel:'#1C1C1A', panel2:'#242422', well:'#0E0E0E', screen:'#101010',
    fg1:'rgba(255,255,255,.98)', fg2:'rgba(255,255,255,.82)', fg3:'rgba(255,255,255,.60)', fg4:'rgba(255,255,255,.40)', fg5:'rgba(255,255,255,.26)',
    accent:'#21B9B2',   // flat teal
    bright:'#2BE9D9',   // bright teal — fills, accents
    light:'#80F2E8', deep:'#094856', mid:'#147D81',
    alert:'#e0564b', wait:'#d9a441',
    border:'rgba(255,255,255,.10)', border2:'rgba(255,255,255,.18)',
    tealsoft:'rgba(43,233,217,.12)', tealline:'rgba(43,233,217,.34)',
    poppins:"'Poppins',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",
    mono:"'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace",
  };
  const E = window.Easing, lerp = (a,b,t)=>a+(b-a)*t;
  const dp  = (lt,s,d,e=E.easeInOutCubic)=> e(window.clamp((lt-s)/d,0,1));
  const rev = (lt,s,d=0.7,dist=20)=>{ const p=dp(lt,s,d,E.easeOutCubic); return {opacity:p, ty:(1-p)*dist}; };
  const win = (lt,s,e,f=0.45)=> Math.min( window.clamp((lt-s)/f,0,1), window.clamp((e-lt)/f,0,1) );

  // ── atoms ──────────────────────────────────────────────────
  function Tick({ p=1, size=18, color=C.bright }){
    return (
      <svg width={size} height={size} viewBox="0 0 18 18" style={{ overflow:'visible', display:'block' }}>
        <circle cx="9" cy="9" r="8" fill="none" stroke={color} strokeWidth="1.4" opacity={0.35*p}/>
        <path d="M5 9.2 l2.6 2.6 L13 6.4" fill="none" stroke={color} strokeWidth="1.8"
          strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1-window.clamp(p,0,1)} />
      </svg>
    );
  }

  function Field({ label, value, sub, lt, start, accent=false }){
    const r = rev(lt, start, 0.55, 16);
    const tick = dp(lt, start+0.25, 0.5, E.easeOutCubic);
    return (
      <div style={{ opacity:r.opacity, transform:`translateY(${r.ty}px)`, display:'flex', flexDirection:'column', gap:5, padding:'12px 0', borderBottom:`1px solid ${C.border}` }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <span style={{ fontFamily:C.mono, fontSize:11, letterSpacing:'0.18em', color:C.fg4, textTransform:'uppercase' }}>{label}</span>
          <Tick p={tick}/>
        </div>
        <span style={{ fontFamily:C.poppins, fontWeight:400, fontSize:21, letterSpacing:'-0.01em', color:accent?C.accent:C.fg1, lineHeight:1.1 }}>{value}</span>
        {sub && <span style={{ fontFamily:C.poppins, fontWeight:300, fontSize:14, color:C.fg4 }}>{sub}</span>}
      </div>
    );
  }

  // phone device shell — dark bezel, LIGHT app screen. Pass screen content as children.
  function Phone({ lt, appear=0.2, x=176, y=150, w=452, h=828, children }){
    const f = rev(lt, appear, 0.9, 24);
    return (
      <div style={{ position:'absolute', left:x, top:y, width:w, height:h, opacity:f.opacity, transform:`translateY(${f.ty}px)` }}>
        <div style={{ position:'absolute', inset:0, borderRadius:50, background:'linear-gradient(165deg,#2a2b2e,#141416)',
          boxShadow:'0 40px 80px -20px rgba(0,0,0,.7), inset 0 0 0 1px rgba(255,255,255,.05)' }}/>
        <div style={{ position:'absolute', left:14, top:14, width:w-28, height:h-28, borderRadius:38, background:C.screen, overflow:'hidden', boxShadow:'inset 0 0 0 1px rgba(255,255,255,.04)' }}>
          <div style={{ position:'absolute', top:0, left:0, right:0, height:46, display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 30px' }}>
            <span style={{ fontFamily:C.mono, fontSize:13, color:C.fg3 }}>9:41</span>
            <span style={{ width:88, height:26, background:'#000', borderRadius:14, position:'absolute', left:'50%', top:9, transform:'translateX(-50%)' }}/>
            <span style={{ fontFamily:C.mono, fontSize:12, color:C.fg4 }}>5G</span>
          </div>
          <div style={{ position:'absolute', top:62, left:26, right:26, bottom:24 }}>{children}</div>
        </div>
      </div>
    );
  }

  // generic dashboard panel with header + stat chips + column headers
  function Panel({ lt, appear=0.5, x=748, y=196, w=996, h=720, title, tag, stats, headers, children }){
    const f = rev(lt, appear, 1.0, 26);
    return (
      <div style={{ position:'absolute', left:x, top:y, width:w, height:h, opacity:f.opacity, transform:`translateY(${f.ty}px)` }}>
        <div style={{ position:'absolute', inset:0, borderRadius:18, background:C.panel, border:`1px solid ${C.border}`, boxShadow:'0 40px 90px -30px rgba(0,0,0,.6)' }}/>
        {(title||stats) && (
          <div style={{ position:'absolute', top:0, left:0, right:0, height:64, display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 28px', borderBottom:`1px solid ${C.border}` }}>
            <div style={{ display:'flex', alignItems:'center', gap:14 }}>
              <span style={{ fontFamily:C.poppins, fontWeight:600, fontSize:22, letterSpacing:'-0.03em', color:C.fg1 }}>{title}</span>
              {tag && <span style={{ fontFamily:C.mono, fontSize:11, letterSpacing:'0.18em', color:C.fg4 }}>· {tag}</span>}
            </div>
            {stats && (
              <div style={{ display:'flex', gap:10 }}>
                {stats.map((s,i)=>(
                  <span key={i} style={{ display:'inline-flex', gap:8, alignItems:'baseline', padding:'7px 14px', borderRadius:999, background:C.well, border:`1px solid ${C.border}` }}>
                    <span style={{ fontFamily:C.mono, fontSize:10, letterSpacing:'0.14em', color:C.fg4, textTransform:'uppercase' }}>{s[0]}</span>
                    <span style={{ fontFamily:C.poppins, fontWeight:600, fontSize:15, color:C.accent }}>{s[1]}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
        {headers && (
          <div style={{ position:'absolute', top:64, left:0, right:0, height:38, display:'grid', gridTemplateColumns:headers.cols, alignItems:'center', padding:'0 28px', borderBottom:`1px solid ${C.border}` }}>
            {headers.labels.map((hd,i)=>(<span key={i} style={{ fontFamily:C.mono, fontSize:10, letterSpacing:'0.2em', color:C.fg4, textTransform:'uppercase' }}>{hd}</span>))}
          </div>
        )}
        <div style={{ position:'absolute', top:(headers?110:(title?78:18)), left:0, right:0, bottom:14, padding:'0 16px' }}>{children}</div>
      </div>
    );
  }

  function Pill({ children, tone='neutral' }){
    const map = { teal:[C.bright,C.tealsoft], done:[C.bright,C.tealsoft], wait:[C.fg3,'transparent'], alert:[C.fg1,'rgba(255,255,255,.08)'], neutral:[C.fg3,'transparent'] };
    const [col,bg]=map[tone]||map.neutral;
    return <span style={{ fontFamily:C.mono, fontSize:11, fontWeight:600, letterSpacing:'0.1em', color:col, background:bg, padding:'4px 10px', borderRadius:6, border:bg==='transparent'?`1px solid ${C.border}`:'none' }}>{children}</span>;
  }

  // ── captions (one phrase per beat) ─────────────────────────
  function Captions({ lt, caps, total }){
    const n = total || caps.length;
    return (
      <div style={{ position:'absolute', left:0, right:0, bottom:74, display:'flex', justifyContent:'center', pointerEvents:'none' }}>
        {caps.map((c,i)=>{ const o=win(lt,c.s,c.e,0.45); if(o<=0.01) return null;
          return (
            <div key={i} style={{ position:'absolute', textAlign:'center', opacity:o, transform:`translateY(${(1-o)*10}px)` }}>
              <div style={{ display:'inline-flex', alignItems:'center', gap:14, marginBottom:14 }}>
                <span style={{ width:30, height:1, background:C.accent }}/>
                <span style={{ fontFamily:C.mono, fontSize:13, letterSpacing:'0.28em', color:C.accent }}>{c.k} / {String(n).padStart(2,'0')}</span>
                <span style={{ width:30, height:1, background:C.accent }}/>
              </div>
              <div style={{ fontFamily:C.poppins, fontWeight:400, fontSize:42, letterSpacing:'-0.03em', color:C.fg1, lineHeight:1 }}>{c.t}</div>
              <div style={{ fontFamily:C.poppins, fontWeight:300, fontSize:19, color:C.fg3, marginTop:10 }}>{c.sub}</div>
            </div>
          );
        })}
      </div>
    );
  }

  function Wordmark({ size=46 }){
    return (
      <span style={{ fontFamily:C.poppins, display:'inline-flex', alignItems:'baseline', fontSize:size, letterSpacing:'-0.052em', color:C.fg1 }}>
        <span style={{ fontWeight:300, fontSize:'0.965em', letterSpacing:'-0.056em' }}>branded</span>
        <span style={{ fontWeight:500, fontSize:'0.90em', margin:'0 -0.05em', background:'linear-gradient(315deg,#094856,#147D81 22%,#2BE9D9 50%,#20B4AE 78%,#094856)', WebkitBackgroundClip:'text', backgroundClip:'text', WebkitTextFillColor:'transparent', color:'transparent' }}>+</span>
        <span style={{ fontWeight:600, fontSize:'1.06em', letterSpacing:'-0.064em' }}>Flow</span>
      </span>
    );
  }

  function Chrome({ lt, eyebrow='HOW IT WORKS', title, resolveTitle, resolveAccent, duration }){
    const head = rev(lt, 0.3, 0.8);
    const res = win(lt, duration-2.6, duration, 0.5);
    return (
      <React.Fragment>
        <div style={{ position:'absolute', left:80, top:64, opacity:head.opacity*(1-res), transform:`translateY(${head.ty}px)` }}>
          <div style={{ display:'inline-flex', alignItems:'center', gap:16 }}>
            <span style={{ width:40, height:1, background:C.accent }}/>
            <span style={{ fontFamily:C.mono, fontSize:15, letterSpacing:'0.28em', color:C.accent }}>{eyebrow}</span>
          </div>
          <div style={{ marginTop:14, fontFamily:C.poppins, fontWeight:300, fontSize:40, letterSpacing:'-0.03em', color:C.fg1 }}>{title}</div>
        </div>
        {res>0.01 && (
          <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', opacity:res }}>
            <div style={{ fontFamily:C.poppins, fontWeight:300, fontSize:72, letterSpacing:'-0.04em', color:C.fg1, textAlign:'center', lineHeight:1.04 }}>
              {resolveTitle}<br/><span style={{ color:C.accent, fontWeight:500 }}>{resolveAccent}</span>
            </div>
            <div style={{ marginTop:40 }}><Wordmark/></div>
          </div>
        )}
      </React.Fragment>
    );
  }

  // ── pain cold-open ─────────────────────────────────────────
  function PainCard({ o, pain }){
    return (
      <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', opacity:o, padding:'0 12%' }}>
        <div style={{ display:'inline-flex', alignItems:'center', gap:14, marginBottom:26, transform:`translateY(${(1-o)*-8}px)` }}>
          <span style={{ width:34, height:1, background:C.fg4 }}/>
          <span style={{ fontFamily:C.mono, fontSize:14, letterSpacing:'0.3em', color:C.fg3 }}>{pain.kicker}</span>
        </div>
        <div style={{ fontFamily:C.poppins, fontWeight:300, fontSize:82, lineHeight:1.02, letterSpacing:'-0.04em', color:C.fg1, textAlign:'center', maxWidth:'17ch', transform:`translateY(${(1-o)*12}px)` }}>
          {pain.line}
        </div>
      </div>
    );
  }

  // ── scene scaffold: pain cold-open → body (offset by pain.dur) → resolve ──
  function Scene({ duration, pain, eyebrow, title, resolveTitle, resolveAccent, caps, total, render }){
    const PD = pain ? (pain.dur || 3.0) : 0;
    return (
      <window.Sprite start={0} end={duration} keepMounted>
        {({ localTime })=>{
          const lt = localTime, blt = lt - PD;
          const envelope = Math.min( window.clamp(lt/0.5,0,1), window.clamp((duration-lt)/0.5,0,1) );
          const stageA = 1 - win(lt, duration-2.6, duration, 0.5);
          const painO = pain ? Math.min( window.clamp((lt-0.2)/0.55,0,1), window.clamp((PD-0.2-lt)/0.5,0,1) ) : 0;
          return (
            <div style={{ position:'absolute', inset:0, background:C.bg, opacity:envelope, fontFamily:C.poppins }}>
              <div style={{ position:'absolute', inset:0, opacity:0.5, backgroundImage:'linear-gradient(rgba(255,255,255,.02) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.02) 1px,transparent 1px)', backgroundSize:'80px 80px' }}/>
              <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse 70% 60% at 55% 45%, rgba(43,233,217,.06), transparent 60%)' }}/>
              <div style={{ position:'absolute', inset:0, opacity:stageA }}>
                {render(blt)}
                <Captions lt={blt} caps={caps} total={total}/>
              </div>
              <Chrome lt={blt} eyebrow={eyebrow} title={title} resolveTitle={resolveTitle} resolveAccent={resolveAccent} duration={duration-PD}/>
              {pain && painO>0.01 && <PainCard o={painO} pain={pain}/>}
            </div>
          );
        }}
      </window.Sprite>
    );
  }

  window.HIW = { C, E, lerp, dp, rev, win, Tick, Field, Phone, Panel, Pill, Captions, Wordmark, Chrome, PainCard, Scene };
})();
