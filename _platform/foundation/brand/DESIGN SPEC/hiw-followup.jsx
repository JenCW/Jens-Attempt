// @ds-adherence-ignore -- motion scene (inline styles by design)
// branded+Flow — "How it works: Follow-up". Composes window.HIW kit.
// Flow: leads go quiet → automated multi-touch over days → stays warm → replies → booked.

(function(){
  const { C, E, lerp, dp, rev, win, Tick, Phone, Panel, Pill, Scene } = window.HIW;
  const DUR = 23;

  function Bubble({ lt, start, side, day, channel, text }){
    const r = rev(lt, start, 0.55, 16);
    const out = side==='out';
    return (
      <div style={{ opacity:r.opacity, transform:`translateY(${r.ty}px)`, display:'flex', flexDirection:'column', alignItems:out?'flex-end':'flex-start', marginBottom:12 }}>
        {(day||channel) && <span style={{ fontFamily:C.mono, fontSize:10, letterSpacing:'0.14em', color:C.fg4, marginBottom:5 }}>{day}{channel?' · '+channel:''}</span>}
        <div style={{ maxWidth:'86%', padding:'11px 14px', borderRadius:14, fontFamily:C.poppins, fontWeight:300, fontSize:16, lineHeight:1.4,
          background: out ? C.tealsoft : C.panel, border:`1px solid ${ out ? C.tealline : C.border }`,
          color: out ? C.light : C.fg2, borderBottomRightRadius:out?4:14, borderBottomLeftRadius:out?14:4 }}>{text}</div>
      </div>
    );
  }

  const touches = [
    { tch:'Touch 1', ch:'Text',  d:'Day 1',  at:2.0 },
    { tch:'Touch 2', ch:'Email', d:'Day 3',  at:4.0 },
    { tch:'Touch 3', ch:'Call',  d:'Day 7',  at:6.0 },
    { tch:'Touch 4', ch:'Text',  d:'Day 12', at:8.0 },
  ];

  function SeqRow({ lt, t, i, replied }){
    const r = rev(lt, 1.6 + i*0.5, 0.5, 14);
    const sent = dp(lt, t.at+0.2, 0.5);
    return (
      <div style={{ opacity:r.opacity, transform:`translateX(${(1-r.opacity)*30}px)`, display:'grid', gridTemplateColumns:'0.8fr 1fr 0.6fr', alignItems:'center', height:62, padding:'0 16px', borderBottom:`1px solid ${C.border}` }}>
        <span style={{ fontFamily:C.poppins, fontWeight:500, fontSize:17, color:C.fg1 }}>{t.tch}</span>
        <span style={{ fontFamily:C.poppins, fontWeight:300, fontSize:15, color:C.fg3 }}>{t.ch} · {t.d}</span>
        <span style={{ justifySelf:'end', display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ fontFamily:C.mono, fontSize:10, letterSpacing:'0.12em', color:C.fg4, opacity:sent }}>SENT</span>
          <Tick p={sent} size={16}/>
        </span>
      </div>
    );
  }

  function render(lt){
    const replied = lt>9.4;
    const booked = lt>11.2;
    const warm = dp(lt, 5.0, 1.2);
    return (
      <React.Fragment>
        <Phone lt={lt} x={176} y={150}>
          {/* contact header */}
          <div style={{ background:C.panel, border:`1px solid ${C.border}`, borderRadius:16, padding:'14px 16px', marginBottom:16, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div>
              <div style={{ fontFamily:C.poppins, fontWeight:500, fontSize:22, color:C.fg1 }}>Dana Reyes</div>
              <div style={{ fontFamily:C.poppins, fontWeight:300, fontSize:14, color: replied?C.bright:C.fg4, marginTop:2 }}>
                {booked?'Booked · Thu 2:00':replied?'Replied · warm':'Estimate sent · no reply'}
              </div>
            </div>
            <Pill tone={booked?'teal':replied?'teal':'wait'}>{booked?'BOOKED':replied?'WARM':'QUIET'}</Pill>
          </div>
          <Bubble lt={lt} start={2.0} side="out" day="Day 1"  channel="Text"  text="Hi Dana — following up on your kitchen estimate." />
          <Bubble lt={lt} start={4.0} side="out" day="Day 3"  channel="Email" text="Happy to answer any questions, no rush." />
          <Bubble lt={lt} start={6.0} side="out" day="Day 7"  channel="Call"  text="Left a friendly voicemail — opening Thu?" />
          <Bubble lt={lt} start={9.6} side="in"  day="Day 12" channel=""      text="Yes! Thursday works great." />
          {booked && (()=>{ const r=rev(lt,11.4,0.6,16); const tk=dp(lt,11.9,0.5);
            return (
              <div style={{ marginTop:6, background:C.tealsoft, border:`1px solid ${C.tealline}`, borderRadius:14, padding:'12px 16px', opacity:r.opacity, transform:`translateY(${r.ty}px)`, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div>
                  <div style={{ fontFamily:C.mono, fontSize:11, letterSpacing:'0.18em', color:C.bright }}>BOOKED</div>
                  <div style={{ fontFamily:C.poppins, fontWeight:400, fontSize:18, color:C.fg1, marginTop:4 }}>Thu · 2:00 PM</div>
                </div>
                <Tick p={tk} size={22}/>
              </div>
            );
          })()}
        </Phone>

        <Panel lt={lt} x={748} y={196} w={996} h={620} title="Follow-up sequence" tag="AUTOMATED"
          stats={[['Touches', String(Math.round(4*dp(lt,2.0,7)))],['Status', '']]}>
          <div style={{ padding:'4px 12px' }}>
            {touches.map((t,i)=><SeqRow key={i} lt={lt} t={t} i={i}/>)}
          </div>
          {/* warm → booked status strip */}
          <div style={{ position:'absolute', left:28, right:28, bottom:26, display:'flex', alignItems:'center', gap:16, opacity:warm }}>
            <span style={{ fontFamily:C.mono, fontSize:11, letterSpacing:'0.18em', color:C.fg4 }}>LEAD STATUS</span>
            <div style={{ flex:1, height:6, borderRadius:3, background:C.well, position:'relative', overflow:'hidden' }}>
              <div style={{ position:'absolute', left:0, top:0, bottom:0, width:`${Math.round(lerp(35,100,dp(lt,5,7)))}%`, background:'linear-gradient(90deg,#147D81,#2BE9D9)' }}/>
            </div>
            <span style={{ fontFamily:C.poppins, fontWeight:500, fontSize:16, color:C.bright }}>{booked?'Booked':'Warming'}</span>
          </div>
        </Panel>
      </React.Fragment>
    );
  }

  const caps = [
    { s:1.6, e:5.0,  k:'01', t:'Most leads go quiet', sub:'Not ready today doesn’t mean not ready' },
    { s:5.0, e:8.4,  k:'02', t:'We keep reaching out', sub:'Text, email, call — on a schedule' },
    { s:8.4, e:11.2, k:'03', t:'For months, not one-and-done', sub:'Warm, never a cold chase' },
    { s:11.2,e:19.8, k:'04', t:'Until they’re ready to book', sub:'Then it lands on your calendar' },
  ];

  window.FollowupFlow = () => (
    <Scene duration={DUR+3} eyebrow="HOW IT WORKS"
      pain={{ dur:3, kicker:'SLOW LEADS GO QUIET', line:<span>Not ready today &mdash; so they <span style={{color:C.bright}}>never come back</span>.</span> }}
      title={<span>Automated <em style={{fontStyle:'normal',color:C.accent,fontWeight:500}}>follow-up</em>.</span>}
      resolveTitle={'Slow leads stay warm \u2014'} resolveAccent={'booked when they\u2019re ready.'}
      caps={caps} render={render}/>
  );
})();
