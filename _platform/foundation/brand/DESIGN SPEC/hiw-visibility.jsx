// @ds-adherence-ignore -- motion scene (inline styles by design)
// branded+Flow — "How it works: Visibility / Presence". Composes window.HIW kit.
// Flow: profiles go stale → posts scheduled & published → reviews answered → presence kept up, weekly.

(function(){
  const { C, E, lerp, dp, rev, win, Tick, Panel, Pill, Scene } = window.HIW;
  const DUR = 22;

  // weekly content calendar (4 weeks x small)
  function Calendar({ lt }){
    const cols = ['MON','WED','FRI'];
    const weeks = 4;
    return (
      <div style={{ position:'absolute', left:180, top:250, width:500 }}>
        <div style={{ fontFamily:C.mono, fontSize:11, letterSpacing:'0.2em', color:C.fg4, marginBottom:14 }}>CONTENT CALENDAR · 4 WEEKS</div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12 }}>
          {Array.from({length:weeks*3}).map((_,i)=>{
            const appear = dp(lt, 1.4 + i*0.18, 0.5, E.easeOutBack);
            const isPost = (i%3===0) || (i%5===0);
            return (
              <div key={i} style={{ height:78, borderRadius:10, border:`1px solid ${C.border}`, background: isPost? C.tealsoft : C.panel,
                opacity:appear, transform:`scale(${0.7+0.3*appear})`, position:'relative', overflow:'hidden' }}>
                {isPost && <span style={{ position:'absolute', top:8, left:10, width:7, height:7, borderRadius:'50%', background:C.bright }}/>}
                <span style={{ position:'absolute', bottom:8, left:10, fontFamily:C.mono, fontSize:9, letterSpacing:'0.1em', color:C.fg5 }}>{cols[i%3]}</span>
                {isPost && <span style={{ position:'absolute', bottom:8, right:10, fontFamily:C.mono, fontSize:9, color:C.bright }}>POST</span>}
              </div>
            );
          })}
        </div>
        <div style={{ marginTop:18, display:'inline-flex' }}><Pill tone="teal">1 post / week · auto-scheduled</Pill></div>
      </div>
    );
  }

  // right panel: live presence channels
  function Channel({ lt, start, name, metric, delta, action, done }){
    const r = rev(lt, start, 0.55, 16);
    const act = dp(lt, start+0.6, 0.6);
    return (
      <div style={{ opacity:r.opacity, transform:`translateY(${r.ty}px)`, display:'grid', gridTemplateColumns:'1.2fr 1fr 1.1fr', alignItems:'center', height:84, padding:'0 18px', borderBottom:`1px solid ${C.border}` }}>
        <div>
          <div style={{ fontFamily:C.poppins, fontWeight:500, fontSize:19, color:C.fg1 }}>{name}</div>
          <div style={{ fontFamily:C.poppins, fontWeight:300, fontSize:14, color:C.fg4, marginTop:2 }}>{metric}</div>
        </div>
        <div style={{ fontFamily:C.poppins, fontWeight:500, fontSize:18, color:C.bright }}>{delta}</div>
        <div style={{ justifySelf:'end', display:'flex', alignItems:'center', gap:10, opacity:act }}>
          <span style={{ fontFamily:C.poppins, fontWeight:300, fontSize:15, color:C.fg2 }}>{action}</span>
          <Tick p={act} size={16}/>
        </div>
      </div>
    );
  }

  function render(lt){
    return (
      <React.Fragment>
        <Calendar lt={lt}/>
        {/* publish pulse from calendar to channels */}
        {lt>5.0 && lt<6.4 && (()=>{ const d=dp(lt,5.0,0.8);
          return <svg width="1920" height="1080" style={{ position:'absolute', inset:0, pointerEvents:'none' }}>
            <path d="M 690 360 C 720 360, 720 320, 748 310" fill="none" stroke={C.bright} strokeWidth="1.4" opacity="0.4" pathLength="1" strokeDasharray="1" strokeDashoffset={1-d}/>
          </svg>; })()}
        <Panel lt={lt} x={748} y={196} w={996} h={680} title="Presence" tag="THIS WEEK"
          stats={[['Posts', String(Math.round(1*dp(lt,5.2,2)))],['Replies', String(Math.round(3*dp(lt,7,3)))]]}
          headers={{ cols:'1.2fr 1fr 1.1fr', labels:['Channel','7-day','Handled'] }}>
          <Channel lt={lt} start={5.4} name="Instagram"      metric="Weekly post published"   delta="+1 post"    action="Scheduled"/>
          <Channel lt={lt} start={6.4} name="Google Business" metric="Profile + post updated"   delta="+312 views" action="Posted"/>
          <Channel lt={lt} start={7.4} name="Reviews"        metric="3 new · all answered"     delta="4.9 ★"      action="Replied"/>
          <Channel lt={lt} start={8.4} name="Website"        metric="Project added to gallery" delta="live"       action="Updated"/>
        </Panel>
      </React.Fragment>
    );
  }

  const caps = [
    { s:1.4, e:5.0,  k:'01', t:'A month of presence, planned', sub:'One post a week — already scheduled' },
    { s:5.0, e:7.4,  k:'02', t:'Published for you', sub:'Instagram, Google Business, website' },
    { s:7.4, e:10.0, k:'03', t:'Reviews answered', sub:'Every one — on brand, on time' },
    { s:10.0,e:18.8, k:'04', t:'You never become the marketer', sub:'Visibility, handled — not promises' },
  ];

  window.VisibilityFlow = () => (
    <Scene duration={DUR+3} eyebrow="HOW IT WORKS"
      pain={{ dur:3, kicker:'WHILE YOU\u2019RE ON THE JOB', line:<span>The posts stop and the profile <span style={{color:C.bright}}>goes stale</span>.</span> }}
      title={<span>Your <em style={{fontStyle:'normal',color:C.accent,fontWeight:500}}>visibility</em>, kept up.</span>}
      resolveTitle={'Always-on presence \u2014'} resolveAccent={'without lifting a finger.'}
      caps={caps} render={render}/>
  );
})();
