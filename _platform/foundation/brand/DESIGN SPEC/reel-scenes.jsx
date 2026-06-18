// @ds-adherence-ignore -- motion reel scenes (inline styles by design for the animation engine)
// branded+Flow — Brand Motion Reel scenes.
// Composes on top of animations.jsx (Stage/Sprite/Easing/interpolate/clamp on window).
// Story arc: cold-open survey → wordmark forms → Brand → Automate → Nurture → resolve.

const BF = {
  bg:'#141414', ink:'#0E0E0E', deepwell:'#0A0A0A',
  fg1:'rgba(255,255,255,.98)', fg2:'rgba(255,255,255,.82)', fg3:'rgba(255,255,255,.60)', fg4:'rgba(255,255,255,.40)',
  accent:'#21B9B2', bright:'#2BE9D9', light:'#80F2E8', deep:'#094856', mid:'#147D81',
  grad:'linear-gradient(315deg,#094856 0%,#147D81 22%,#2BE9D9 50%,#20B4AE 78%,#094856 100%)',
  border:'rgba(255,255,255,.10)', borderStrong:'rgba(255,255,255,.18)',
  poppins:"'Poppins',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",
  mono:"'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace",
};

const E = window.Easing, lerp = (a,b,t)=>a+(b-a)*t;
const dp = (lt, start, dur, ease=E.easeInOutCubic)=> ease(window.clamp((lt-start)/dur,0,1));
// reveal: returns {opacity, ty} for fade-up entrances
const rev = (lt, start, dur=0.7, dist=22)=>{ const p=dp(lt,start,dur,E.easeOutCubic); return {opacity:p, ty:(1-p)*dist}; };

// ── Wordmark lockup (brand-true: thin "branded", gradient "+", heavy "Flow") ──
function Wordmark({ size=120, color=BF.fg1, plusReveal=1, brandedX=0, flowX=0, op=1 }){
  return (
    <span style={{ fontFamily:BF.poppins, display:'inline-flex', alignItems:'baseline',
      lineHeight:1, letterSpacing:'-0.052em', whiteSpace:'nowrap', fontSize:size, opacity:op }}>
      <span style={{ fontWeight:300, fontSize:'0.965em', letterSpacing:'-0.056em', marginRight:'-0.058em',
        color, transform:`translateX(${brandedX}px)`, display:'inline-block', transition:'none' }}>branded</span>
      <span style={{ fontWeight:500, fontSize:'0.90em', letterSpacing:'-0.048em', margin:'0 -0.05em',
        transform:`translateY(-0.01em) scale(${plusReveal})`, transformOrigin:'center', display:'inline-block',
        background:BF.grad, WebkitBackgroundClip:'text', backgroundClip:'text', WebkitTextFillColor:'transparent', color:'transparent' }}>+</span>
      <span style={{ fontWeight:600, fontSize:'1.06em', letterSpacing:'-0.064em',
        color, transform:`translateX(${flowX}px)`, display:'inline-block' }}>Flow</span>
    </span>
  );
}

// ── Mono eyebrow with leading tick ──
function Eyebrow({ children, color=BF.bright, style }){
  return (
    <span style={{ fontFamily:BF.mono, fontSize:18, fontWeight:500, letterSpacing:'0.14em',
      color, display:'inline-flex', alignItems:'center', gap:16, ...style }}>
      <span style={{ width:40, height:1, background:BF.accent, flexShrink:0 }}/>{children}
    </span>
  );
}

// draw-on line helper (pathLength normalized to 1)
function L({ x1,y1,x2,y2, p, sw=1.6, color=BF.fg2 }){
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={sw}
    pathLength="1" strokeDasharray="1" strokeDashoffset={1-window.clamp(p,0,1)} strokeLinecap="round" />;
}
function Rct({ x,y,w,h, p, sw=1.6, color=BF.fg2 }){
  return <rect x={x} y={y} width={w} height={h} fill="none" stroke={color} strokeWidth={sw}
    pathLength="1" strokeDasharray="1" strokeDashoffset={1-window.clamp(p,0,1)} />;
}
// corner registration bracket
function Bracket({ x,y, dx,dy, len=26, p, color=BF.accent, sw=1.5 }){
  const o = 1-window.clamp(p,0,1);
  return (<g>
    <line x1={x} y1={y} x2={x+dx*len} y2={y} stroke={color} strokeWidth={sw} pathLength="1" strokeDasharray="1" strokeDashoffset={o} strokeLinecap="round"/>
    <line x1={x} y1={y} x2={x} y2={y+dy*len} stroke={color} strokeWidth={sw} pathLength="1" strokeDasharray="1" strokeDashoffset={o} strokeLinecap="round"/>
  </g>);
}

// camera wrapper — subtle continuous motion per scene
function Cam({ progress, fromScale=1.06, toScale=1.0, fromX=0, toX=0, fromY=0, toY=0, children }){
  const s = lerp(fromScale,toScale,E.easeOutSine(progress));
  const x = lerp(fromX,toX,E.easeInOutCubic(progress));
  const y = lerp(fromY,toY,E.easeInOutCubic(progress));
  return <div style={{ position:'absolute', inset:0, transform:`translate(${x}px,${y}px) scale(${s})`, transformOrigin:'center', willChange:'transform' }}>{children}</div>;
}

const giant = { fontFamily:BF.poppins, fontWeight:300, color:BF.fg1, letterSpacing:'-0.05em', lineHeight:0.92, margin:0 };

// ═══════════════════════════════════════════════════════════
// SCENE A — cold open survey + wordmark forms   (0 → 8s)
// ═══════════════════════════════════════════════════════════
function SceneA(){
  return (
    <window.Sprite start={0} end={8.2}>
      {({localTime})=>{
        const cx=960, cy=540;
        // crosshair expand 0–1.6s
        const ch = dp(localTime,0.2,1.4,E.easeOutCubic);
        const chFade = 1 - dp(localTime,3.2,1.2);           // crosshair fades as wordmark forms
        const coordR = rev(localTime,0.8,0.9);
        // wordmark assembly 3.2–5.4
        const brandedX = lerp(-60,0,dp(localTime,3.2,1.0,E.easeOutCubic));
        const flowX    = lerp(60,0,dp(localTime,3.5,1.0,E.easeOutCubic));
        const plus     = E.easeOutBack(window.clamp((localTime-4.0)/0.7,0,1));
        const wmOp     = dp(localTime,3.2,0.8);
        const tag      = rev(localTime,5.4,0.9);
        const eb       = rev(localTime,5.0,0.8);
        return (
          <Cam progress={dp(localTime,0,8.2,E.linear)} fromScale={1.0} toScale={1.05}>
            {/* survey crosshair */}
            <svg width="1920" height="1080" style={{position:'absolute',inset:0,opacity:chFade}}>
              <line x1={cx-460*ch} y1={cy} x2={cx+460*ch} y2={cy} stroke={BF.accent} strokeWidth="1" opacity="0.7"/>
              <line x1={cx} y1={cy-300*ch} x2={cx} y2={cy+300*ch} stroke={BF.accent} strokeWidth="1" opacity="0.7"/>
              <circle cx={cx} cy={cy} r={54*ch} fill="none" stroke={BF.bright} strokeWidth="1.2" opacity="0.85"/>
              <circle cx={cx} cy={cy} r="3" fill={BF.bright} opacity={ch}/>
            </svg>
            <div style={{position:'absolute', left:cx+76, top:cy-58, opacity:coordR.opacity*chFade, transform:`translateY(${coordR.ty}px)`}}>
              <div style={{fontFamily:BF.mono,fontSize:15,letterSpacing:'0.1em',color:BF.fg3}}>34.0259° N</div>
              <div style={{fontFamily:BF.mono,fontSize:15,letterSpacing:'0.1em',color:BF.fg3}}>118.7798° W</div>
              <div style={{fontFamily:BF.mono,fontSize:13,letterSpacing:'0.14em',color:BF.accent,marginTop:8}}>MALIBU · CA</div>
            </div>
            {/* wordmark + tagline */}
            <div style={{position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:38}}>
              <div style={{opacity:eb.opacity, transform:`translateY(${eb.ty}px)`}}><Eyebrow>AI FRONT OFFICE · TRADES FIRST</Eyebrow></div>
              <Wordmark size={150} plusReveal={plus} brandedX={brandedX} flowX={flowX} op={wmOp}/>
              <div style={{opacity:tag.opacity, transform:`translateY(${tag.ty}px)`, fontFamily:BF.poppins, fontWeight:300, fontSize:34, letterSpacing:'0.02em', color:BF.fg2, display:'flex', gap:22}}>
                <span>Brand.</span><span>Automate.</span><span>Nurture.</span>
              </div>
            </div>
          </Cam>
        );
      }}
    </window.Sprite>
  );
}

// ═══════════════════════════════════════════════════════════
// SCENE B — BRAND  (8 → 15.6s)   blueprint elevation draws
// ═══════════════════════════════════════════════════════════
function SceneB(){
  return (
    <window.Sprite start={8} end={15.7}>
      {({localTime})=>{
        const word = rev(localTime,0.1,0.8,30);
        const dot  = dp(localTime,0.7,0.4,E.easeOutBack);
        const eb   = rev(localTime,0.5,0.7);
        const cap  = rev(localTime,5.3,0.8);
        const out  = 1 - dp(localTime,6.9,0.8); // scene-wide fade out
        // blueprint draw timeline (scene-local seconds)
        const bk = dp(localTime,1.0,0.7);                 // brackets
        const fr = dp(localTime,1.5,0.9);                 // frame rect
        const wl = dp(localTime,2.3,0.7);                 // walls
        const rf = dp(localTime,2.9,0.7);                 // roof
        const dr = dp(localTime,3.6,0.6);                 // door
        const wn = dp(localTime,3.9,0.6);                 // windows
        const dim= rev(localTime,4.6,0.7);                // dimension label
        const ox=1180, oy=300, W=560, H=470;              // blueprint frame origin
        return (
          <Cam progress={dp(localTime,0,7.7,E.linear)} fromScale={1.04} toScale={1.0} fromX={20} toX={-14}>
            <div style={{position:'absolute', inset:0, opacity:out}}>
              {/* left — the word */}
              <div style={{position:'absolute', left:140, top:392}}>
                <div style={{opacity:eb.opacity, transform:`translateY(${eb.ty}px)`, marginBottom:30}}><Eyebrow>01 — IDENTITY</Eyebrow></div>
                <div style={{opacity:word.opacity, transform:`translateY(${word.ty}px)`, display:'flex', alignItems:'flex-end'}}>
                  <h1 style={{...giant, fontSize:210}}>Brand</h1>
                  <span style={{fontFamily:BF.poppins, fontWeight:300, fontSize:210, color:BF.bright, transform:`scale(${dot})`, transformOrigin:'bottom', display:'inline-block', lineHeight:0.92}}>.</span>
                </div>
                <div style={{opacity:cap.opacity, transform:`translateY(${cap.ty}px)`, marginTop:34, maxWidth:560,
                  fontFamily:BF.poppins, fontWeight:300, fontSize:27, lineHeight:1.5, color:BF.fg2}}>
                  Who you are. Why you. <span style={{color:BF.bright}}>The brand that compounds</span> with everything you do.
                </div>
              </div>
              {/* right — blueprint elevation */}
              <svg width="1920" height="1080" style={{position:'absolute', inset:0}}>
                <Bracket x={ox} y={oy} dx={1} dy={1} p={bk}/><Bracket x={ox+W} y={oy} dx={-1} dy={1} p={bk}/>
                <Bracket x={ox} y={oy+H} dx={1} dy={-1} p={bk}/><Bracket x={ox+W} y={oy+H} dx={-1} dy={-1} p={bk}/>
                {/* ground + footprint frame */}
                <L x1={ox+30} y1={oy+H-40} x2={ox+W-30} y2={oy+H-40} p={fr} color={BF.fg4} sw={1.2}/>
                {/* walls */}
                <L x1={ox+150} y1={oy+H-40} x2={ox+150} y2={oy+170} p={wl} color={BF.fg2}/>
                <L x1={ox+W-150} y1={oy+H-40} x2={ox+W-150} y2={oy+170} p={wl} color={BF.fg2}/>
                {/* roof */}
                <L x1={ox+120} y1={oy+178} x2={ox+W/2} y2={oy+70} p={rf} color={BF.bright} sw={1.8}/>
                <L x1={ox+W-120} y1={oy+178} x2={ox+W/2} y2={oy+70} p={rf} color={BF.bright} sw={1.8}/>
                {/* door + windows */}
                <Rct x={ox+W/2-38} y={oy+H-200} w={76} h={160} p={dr} color={BF.fg2}/>
                <Rct x={ox+185} y={oy+H-280} w={70} h={70} p={wn} color={BF.fg3}/>
                <Rct x={ox+W-255} y={oy+H-280} w={70} h={70} p={wn} color={BF.fg3}/>
                {/* dimension hairline */}
                <g opacity={dim.opacity}>
                  <L x1={ox+30} y1={oy+H+8} x2={ox+W-30} y2={oy+H+8} p={1} color={BF.accent} sw={1}/>
                  <line x1={ox+30} y1={oy+H+2} x2={ox+30} y2={oy+H+14} stroke={BF.accent} strokeWidth="1"/>
                  <line x1={ox+W-30} y1={oy+H+2} x2={ox+W-30} y2={oy+H+14} stroke={BF.accent} strokeWidth="1"/>
                </g>
              </svg>
              <div style={{position:'absolute', left:ox+W/2, top:oy+H+24, transform:'translateX(-50%)',
                opacity:dim.opacity, fontFamily:BF.mono, fontSize:14, letterSpacing:'0.14em', color:BF.accent}}>5,200 SF · CUSTOM RESIDENTIAL</div>
            </div>
          </Cam>
        );
      }}
    </window.Sprite>
  );
}

// ═══════════════════════════════════════════════════════════
// SCENE C — AUTOMATE  (15.6 → 23.3s)   signal routing + confirms
// ═══════════════════════════════════════════════════════════
function SceneC(){
  const subs = [{y:300,label:'CALLS'},{y:470,label:'FOLLOW-UP'},{y:640,label:'TASKS'}];
  const sx=1140, sy=470, tx=1560;  // super node + target column
  return (
    <window.Sprite start={15.6} end={23.4}>
      {({localTime})=>{
        const word = rev(localTime,0.1,0.8,30);
        const dot  = dp(localTime,0.7,0.4,E.easeOutBack);
        const eb   = rev(localTime,0.5,0.7);
        const cap  = rev(localTime,5.4,0.8);
        const out  = 1 - dp(localTime,6.9,0.8);
        const nodeIn = dp(localTime,1.4,0.6,E.easeOutBack);
        return (
          <Cam progress={dp(localTime,0,7.8,E.linear)} fromScale={1.03} toScale={1.0} fromY={10} toY={-10}>
            <div style={{position:'absolute', inset:0, opacity:out}}>
              <div style={{position:'absolute', left:140, top:392}}>
                <div style={{opacity:eb.opacity, transform:`translateY(${eb.ty}px)`, marginBottom:30}}><Eyebrow>02 — AUTOMATE</Eyebrow></div>
                <div style={{opacity:word.opacity, transform:`translateY(${word.ty}px)`, display:'flex', alignItems:'flex-end'}}>
                  <h1 style={{...giant, fontSize:188}}>Automate</h1>
                  <span style={{fontFamily:BF.poppins, fontWeight:300, fontSize:188, color:BF.bright, transform:`scale(${dot})`, transformOrigin:'bottom', display:'inline-block', lineHeight:0.92}}>.</span>
                </div>
                <div style={{opacity:cap.opacity, transform:`translateY(${cap.ty}px)`, marginTop:34, maxWidth:560,
                  fontFamily:BF.poppins, fontWeight:300, fontSize:27, lineHeight:1.5, color:BF.fg2}}>
                  One voice note from the field, <span style={{color:BF.bright}}>routed and confirmed</span> — no message lost between updates.
                </div>
              </div>
              <svg width="1920" height="1080" style={{position:'absolute', inset:0}}>
                {/* super node */}
                <g opacity={nodeIn} transform={`translate(${sx},${sy}) scale(${nodeIn})`}>
                  <circle r="34" fill="none" stroke={BF.bright} strokeWidth="1.6"/>
                  <circle r="4" fill={BF.bright}/>
                </g>
                {subs.map((s,i)=>{
                  const arrive = 2.1 + i*0.95;             // pulse reaches sub
                  const trav = window.clamp((localTime-(arrive-0.85))/0.85,0,1);
                  const px = lerp(sx, tx, E.easeInOutCubic(trav));
                  const py = lerp(sy, s.y, E.easeInOutCubic(trav));
                  const lineP = dp(localTime,1.7,0.6);
                  const confirmed = localTime > arrive;
                  const cf = dp(localTime,arrive,0.4,E.easeOutBack);
                  return (<g key={i}>
                    <line x1={sx} y1={sy} x2={tx} y2={s.y} stroke={BF.border} strokeWidth="1.4"
                      pathLength="1" strokeDasharray="1" strokeDashoffset={1-lineP}/>
                    {/* traveling pulse */}
                    {trav>0 && trav<1 && <circle cx={px} cy={py} r="6" fill={BF.bright}/>}
                    {/* target node */}
                    <circle cx={tx} cy={s.y} r="26" fill={confirmed?'rgba(43,233,217,0.10)':'none'}
                      stroke={confirmed?BF.bright:BF.fg4} strokeWidth="1.5"/>
                    {confirmed && <path d={`M ${tx-11} ${s.y} l 7 8 l 14 -16`} fill="none" stroke={BF.bright} strokeWidth="2.4"
                      strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1-cf}/>}
                    <text x={tx+44} y={s.y+5} fill={confirmed?BF.fg2:BF.fg4} style={{fontFamily:BF.mono, fontSize:15, letterSpacing:'0.08em'}}>{s.label}</text>
                    {confirmed && <text x={tx+44} y={s.y+26} fill={BF.accent} opacity={cf} style={{fontFamily:BF.mono, fontSize:12, letterSpacing:'0.14em'}}>CONFIRMED</text>}
                  </g>);
                })}
                <text x={sx} y={sy-52} textAnchor="middle" fill={BF.fg2} opacity={nodeIn} style={{fontFamily:BF.mono, fontSize:15, letterSpacing:'0.1em'}}>THE HUB</text>
              </svg>
            </div>
          </Cam>
        );
      }}
    </window.Sprite>
  );
}

// ═══════════════════════════════════════════════════════════
// SCENE D — NURTURE  (23.3 → 31s)   the loop closes
// ═══════════════════════════════════════════════════════════
function SceneD(){
  const cx=1320, cy=540, R=240;
  const pts = [
    {a:-90,label:'BIRTHDAY'},{a:-18,label:'WEATHER'},{a:54,label:'MILESTONE'},
    {a:126,label:'MAINTENANCE'},{a:198,label:'REFERRAL'},
  ];
  return (
    <window.Sprite start={23.3} end={31.1}>
      {({localTime})=>{
        const word = rev(localTime,0.1,0.8,30);
        const dot  = dp(localTime,0.7,0.4,E.easeOutBack);
        const eb   = rev(localTime,0.5,0.7);
        const cap  = rev(localTime,5.5,0.8);
        const out  = 1 - dp(localTime,6.9,0.9);
        const ringP = dp(localTime,1.2,1.0,E.easeOutCubic);
        const rot = localTime*14;                         // slow ring rotation
        const sweep = window.clamp((localTime-2.0)/3.6,0,1); // highlight travels around
        // loop-back: at REFERRAL (last pt) draw line back to center → new house
        const loopP = dp(localTime,4.8,0.9,E.easeInOutCubic);
        const houseP = dp(localTime,5.4,0.6,E.easeOutBack);
        return (
          <Cam progress={dp(localTime,0,7.8,E.linear)} fromScale={1.03} toScale={1.0}>
            <div style={{position:'absolute', inset:0, opacity:out}}>
              <div style={{position:'absolute', left:140, top:392}}>
                <div style={{opacity:eb.opacity, transform:`translateY(${eb.ty}px)`, marginBottom:30}}><Eyebrow>03 — NURTURE</Eyebrow></div>
                <div style={{opacity:word.opacity, transform:`translateY(${word.ty}px)`, display:'flex', alignItems:'flex-end'}}>
                  <h1 style={{...giant, fontSize:188}}>Nurture</h1>
                  <span style={{fontFamily:BF.poppins, fontWeight:300, fontSize:188, color:BF.bright, transform:`scale(${dot})`, transformOrigin:'bottom', display:'inline-block', lineHeight:0.92}}>.</span>
                </div>
                <div style={{opacity:cap.opacity, transform:`translateY(${cap.ty}px)`, marginTop:34, maxWidth:540,
                  fontFamily:BF.poppins, fontWeight:300, fontSize:27, lineHeight:1.5, color:BF.fg2}}>
                  Years of small touches that <span style={{color:BF.bright}}>bring the next job back</span> to your door.
                </div>
              </div>
              <svg width="1920" height="1080" style={{position:'absolute', inset:0}}>
                {/* dashed rotating ring */}
                <g transform={`rotate(${rot} ${cx} ${cy})`}>
                  <circle cx={cx} cy={cy} r={R} fill="none" stroke={BF.fg3} strokeWidth="1.3"
                    strokeDasharray="2 12" pathLength="1" strokeDashoffset={1-ringP} opacity="0.8"/>
                </g>
                {/* loop-back line + new house at center */}
                {(()=>{ const last=pts[4]; const rad=last.a*Math.PI/180; const lx=cx+Math.cos(rad)*R, ly=cy+Math.sin(rad)*R;
                  return <line x1={lx} y1={ly} x2={lerp(lx,cx,loopP)} y2={lerp(ly,cy,loopP)} stroke={BF.bright} strokeWidth="1.8" strokeLinecap="round" opacity={loopP>0?0.9:0}/>; })()}
                <g opacity={houseP} transform={`translate(${cx},${cy}) scale(${houseP})`}>
                  <rect x="-26" y="-6" width="52" height="40" fill="none" stroke={BF.bright} strokeWidth="2"/>
                  <path d="M -34 -6 L 0 -34 L 34 -6" fill="none" stroke={BF.bright} strokeWidth="2" strokeLinejoin="round"/>
                </g>
                {/* touchpoint dots */}
                {pts.map((pt,i)=>{ const rad=pt.a*Math.PI/180; const x=cx+Math.cos(rad)*R, y=cy+Math.sin(rad)*R;
                  const lit = sweep >= (i/pts.length); const isRef = i===4;
                  return (<g key={i}>
                    <circle cx={x} cy={y} r={lit?9:6} fill={lit?BF.bright:BF.fg4}
                      style={{transition:'none'}}/>
                    {lit && <circle cx={x} cy={y} r="16" fill="none" stroke={BF.accent} strokeWidth="1" opacity={isRef?0.9:0.5}/>}
                    <text x={x} y={y - (pt.a> -90 && pt.a<90 ? 24 : 24)} textAnchor="middle"
                      fill={lit?(isRef?BF.bright:BF.fg2):BF.fg4}
                      style={{fontFamily:BF.mono, fontSize:13, letterSpacing:'0.12em'}}>{pt.label}</text>
                  </g>);
                })}
              </svg>
            </div>
          </Cam>
        );
      }}
    </window.Sprite>
  );
}

// ═══════════════════════════════════════════════════════════
// SCENE E — RESOLVE  (31 → 38s)
// ═══════════════════════════════════════════════════════════
function SceneE(){
  return (
    <window.Sprite start={31} end={38}>
      {({localTime})=>{
        const l1 = rev(localTime,0.4,0.9,26);
        const l2 = rev(localTime,1.2,0.9,26);
        const wm = rev(localTime,3.4,0.9,18);
        const tag= rev(localTime,4.2,0.9);
        const out= 1 - dp(localTime,6.2,0.8);
        return (
          <Cam progress={dp(localTime,0,7,E.linear)} fromScale={1.0} toScale={1.06}>
            <div style={{position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', opacity:out}}>
              <div style={{textAlign:'center', maxWidth:1380}}>
                <div style={{opacity:l1.opacity, transform:`translateY(${l1.ty}px)`, fontFamily:BF.poppins, fontWeight:300, fontSize:84, lineHeight:1.08, letterSpacing:'-0.03em', color:BF.fg1}}>The work you are already doing becomes</div>
                <div style={{opacity:l2.opacity, transform:`translateY(${l2.ty}px)`, fontFamily:BF.poppins, fontWeight:300, fontSize:84, lineHeight:1.08, letterSpacing:'-0.03em', color:BF.fg1, marginTop:6}}>
                  <span style={{color:BF.bright}}>the system that moves you forward.</span>
                </div>
              </div>
              <div style={{marginTop:96, opacity:wm.opacity, transform:`translateY(${wm.ty}px)`}}><Wordmark size={96}/></div>
              <div style={{marginTop:30, opacity:tag.opacity, transform:`translateY(${tag.ty}px)`, fontFamily:BF.mono, fontSize:17, letterSpacing:'0.32em', color:BF.fg3}}>BRAND · AUTOMATE · NURTURE</div>
            </div>
          </Cam>
        );
      }}
    </window.Sprite>
  );
}

// ── Persistent atmosphere: drifting blueprint grid + radial glow + vignette ──
function Backdrop(){
  const t = window.useTime();
  const drift = (t*8)%56;
  return (
    <div style={{position:'absolute', inset:0, overflow:'hidden', background:BF.bg}}>
      <div style={{position:'absolute', inset:-60, opacity:0.5,
        backgroundImage:`linear-gradient(${BF.border} 1px, transparent 1px), linear-gradient(90deg, ${BF.border} 1px, transparent 1px)`,
        backgroundSize:'56px 56px', transform:`translate(${-drift}px, ${-drift*0.5}px)`, maskImage:'radial-gradient(ellipse 80% 70% at 50% 50%, #000 30%, transparent 80%)', WebkitMaskImage:'radial-gradient(ellipse 80% 70% at 50% 50%, #000 30%, transparent 80%)'}}/>
      <div style={{position:'absolute', inset:0, background:`radial-gradient(ellipse 70% 55% at 50% 48%, ${ 'rgba(43,233,217,0.07)'} 0%, transparent 60%)`}}/>
      <div style={{position:'absolute', inset:0, boxShadow:'inset 0 0 240px rgba(0,0,0,0.7)', pointerEvents:'none'}}/>
    </div>
  );
}

// ── HUD: corner registration marks, timecode, small wordmark ──
function HUD(){
  const t = window.useTime();
  const tc = `00:${String(Math.floor(t)).padStart(2,'0')}:${String(Math.floor((t%1)*30)).padStart(2,'0')}`;
  const C = ({x,y,dx,dy})=> (<svg width="40" height="40" style={{position:'absolute', left:x, top:y}}>
    <line x1={dx>0?0:40} y1={dy>0?0:40} x2={dx>0?22:18} y2={dy>0?0:40} stroke={BF.borderStrong} strokeWidth="1.5"/>
    <line x1={dx>0?0:40} y1={dy>0?0:40} x2={dx>0?0:40} y2={dy>0?22:18} stroke={BF.borderStrong} strokeWidth="1.5"/>
  </svg>);
  return (<div style={{position:'absolute', inset:0, pointerEvents:'none'}}>
    <C x={40} y={40} dx={1} dy={1}/><C x={1840} y={40} dx={-1} dy={1}/>
    <C x={40} y={1000} dx={1} dy={-1}/><C x={1840} y={1000} dx={-1} dy={-1}/>
    <div style={{position:'absolute', left:54, top:52, fontFamily:BF.mono, fontSize:13, letterSpacing:'0.16em', color:BF.fg4}}>BF · MOTION REEL</div>
    <div style={{position:'absolute', right:56, top:52, fontFamily:BF.mono, fontSize:13, letterSpacing:'0.16em', color:BF.fg4}}>REC {tc}</div>
    <div style={{position:'absolute', left:'50%', bottom:50, transform:'translateX(-50%)'}}><Wordmark size={26} color={BF.fg4} op={0.5}/></div>
  </div>);
}

// ── update data-screen-label on the video root each second (for comments) ──
function LabelSync(){
  const t = window.useTime();
  React.useEffect(()=>{ const root=document.getElementById('reel-root'); if(root) root.setAttribute('data-screen-label', `t=${Math.floor(t)}s`); },[Math.floor(t)]);
  return null;
}

Object.assign(window, { BF, Wordmark, Eyebrow, SceneA, SceneB, SceneC, SceneD, SceneE, Backdrop, HUD, LabelSync });
