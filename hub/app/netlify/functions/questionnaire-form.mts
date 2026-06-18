import type { Context } from "@netlify/functions";

const AIRTABLE_API_KEY = process.env.AIRTABLE_API_KEY!;
const BASE_ID = "appYXzdeB0MUlwqFN";
const TABLE_ID = "tbloircAyTUAz9RcH";

export default async (req: Request, _context: Context) => {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (!id) return new Response("Missing questionnaire ID", { status: 400 });

  let record: Record<string, unknown>;
  try {
    const res = await fetch(`https://api.airtable.com/v0/${BASE_ID}/${TABLE_ID}/${id}`, {
      headers: { Authorization: `Bearer ${AIRTABLE_API_KEY}` },
    });
    if (!res.ok) throw new Error(`Airtable ${res.status}`);
    record = ((await res.json()) as { fields: Record<string, unknown> }).fields;
  } catch {
    return new Response("Questionnaire not found", { status: 404 });
  }

  const market = (record["Market"] as string) || "Your Business";
  const leadName = (record["Lead Name"] as string) || "";
  let sections: Array<{ title: string; questions: Array<{ id: number; text: string; type: string; options?: string[]; scaleLabels?: string[] }> }> = [];
  try { sections = JSON.parse((record["Questions JSON"] as string) || "[]"); } catch { return new Response("Invalid questionnaire data", { status: 500 }); }

  const totalQuestions = sections.reduce((s, sec) => s + sec.questions.length, 0);
  const greeting = leadName ? `Hi ${leadName},` : "Hi,";
  const siteUrl = "https://hub.brandedandflow.com";
  const totalSections = sections.length;

  function renderQuestion(q: { id: number; text: string; type: string; options?: string[]; scaleLabels?: string[] }): string {
    if (q.type === "choice" && q.options?.length) {
      return `<div class="question">
        <div class="q-label"><span class="q-num">${q.id}.</span>${q.text}</div>
        <div class="radio-group">${q.options.map((opt) => `
          <label class="radio-opt"><input type="radio" name="q_${q.id}" value="${opt.replace(/"/g, "&quot;")}" onchange="track()"><div class="dot"></div><span>${opt}</span></label>`).join("")}
        </div></div>`;
    }
    if (q.type === "scale" && q.options?.length) {
      const labels = q.scaleLabels || [];
      return `<div class="question">
        <div class="q-label"><span class="q-num">${q.id}.</span>${q.text}</div>
        <div class="scale-row">
          ${labels[0] ? `<span class="scale-label">${labels[0]}</span>` : ""}
          <div class="scale-dots">${q.options.map((v) => `
            <label class="scale-dot"><input type="radio" name="q_${q.id}" value="${v}" onchange="track()"><div class="sdot">${v}</div></label>`).join("")}
          </div>
          ${labels[1] ? `<span class="scale-label">${labels[1]}</span>` : ""}
        </div></div>`;
    }
    return `<div class="question">
      <div class="q-label"><span class="q-num">${q.id}.</span>${q.text}</div>
      <textarea name="q_${q.id}" placeholder="Your answer..." oninput="track()"></textarea></div>`;
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Discovery — ${market} | branded+flow</title>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Poppins',sans-serif;background:#141414;color:rgba(255,255,255,.92);line-height:1.65;-webkit-font-smoothing:antialiased;min-height:100vh}
.bar{position:fixed;top:0;left:0;height:3px;z-index:100;background:linear-gradient(90deg,#21B9B2,#2BE9D9);transition:width .4s cubic-bezier(.22,1,.36,1);box-shadow:0 0 12px rgba(43,233,217,.4)}
.wrap{max-width:680px;margin:0 auto;padding:0 20px}
header{padding:40px 0 32px;text-align:center;border-bottom:1px solid rgba(255,255,255,.08);margin-bottom:40px}
.logo{font-size:26px;font-weight:700;letter-spacing:-.02em}.logo span{color:#2BE9D9}
.sub{font-size:12px;text-transform:uppercase;letter-spacing:.12em;color:rgba(255,255,255,.4);font-weight:500;margin-top:4px}
.step{display:none;animation:fadeUp .4s cubic-bezier(.22,1,.36,1) both}
.step.active{display:block}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
.step-indicator{text-align:center;margin-bottom:32px}
.step-dots{display:flex;justify-content:center;gap:8px;margin-bottom:12px}
.sdot-nav{width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.12);transition:all .3s}
.sdot-nav.done{background:#21B9B2}.sdot-nav.current{background:#2BE9D9;box-shadow:0 0 8px rgba(43,233,217,.4)}
.step-label{font-size:13px;color:rgba(255,255,255,.4);letter-spacing:.05em}
.step-label strong{color:#2BE9D9}
.sec-title{font-size:15px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:#2BE9D9;margin-bottom:24px;padding-bottom:10px;border-bottom:1px solid rgba(43,233,217,.2)}
.question{margin-bottom:28px;padding-left:14px;border-left:2px solid rgba(255,255,255,.08);transition:border-color .3s}
.question:focus-within{border-left-color:#2BE9D9}
.q-label{font-size:15px;font-weight:500;margin-bottom:8px;color:rgba(255,255,255,.9)}
.q-num{color:#2BE9D9;font-weight:600;margin-right:6px}
textarea{width:100%;min-height:90px;padding:12px 14px;font-family:inherit;font-size:15px;line-height:1.6;background:#1C1C1A;color:rgba(255,255,255,.92);border:1px solid rgba(255,255,255,.1);border-radius:8px;resize:vertical;outline:none;transition:border-color .25s,box-shadow .25s}
textarea:focus{border-color:#21B9B2;box-shadow:0 0 0 3px rgba(43,233,217,.12)}
textarea::placeholder{color:rgba(255,255,255,.25);font-style:italic}
.radio-group{display:flex;flex-direction:column;gap:8px}
.radio-opt{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:8px;background:#1C1C1A;border:1px solid rgba(255,255,255,.08);cursor:pointer;transition:all .2s;font-size:15px;color:rgba(255,255,255,.65)}
.radio-opt:hover{border-color:rgba(43,233,217,.3);background:#242422}
.radio-opt input{display:none}
.dot{width:18px;height:18px;border-radius:50%;border:2px solid rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:all .2s}
.dot::after{content:'';width:9px;height:9px;border-radius:50%;background:#2BE9D9;transform:scale(0);transition:transform .2s cubic-bezier(.22,1,.36,1)}
.radio-opt input:checked~.dot{border-color:#2BE9D9}
.radio-opt input:checked~.dot::after{transform:scale(1)}
.radio-opt input:checked~span{color:rgba(255,255,255,.95)}
.scale-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.scale-label{font-size:12px;color:rgba(255,255,255,.4);min-width:60px}
.scale-dots{display:flex;gap:8px}
.scale-dot{cursor:pointer}
.scale-dot input{display:none}
.scale-dot .sdot{width:40px;height:40px;border-radius:50%;border:2px solid rgba(255,255,255,.12);display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:600;color:rgba(255,255,255,.5);transition:all .2s}
.scale-dot input:checked~.sdot{border-color:#2BE9D9;background:rgba(43,233,217,.15);color:#2BE9D9}
.scale-dot:hover .sdot{border-color:rgba(43,233,217,.4)}
.nav{display:flex;justify-content:space-between;align-items:center;padding:32px 0 64px;gap:16px}
.nav-btn{padding:14px 32px;font-family:inherit;font-size:15px;font-weight:600;border-radius:8px;cursor:pointer;transition:all .3s cubic-bezier(.22,1,.36,1)}
.btn-back{background:transparent;border:1px solid rgba(255,255,255,.15);color:rgba(255,255,255,.6)}
.btn-back:hover{border-color:rgba(255,255,255,.3);color:rgba(255,255,255,.9)}
.btn-next{background:linear-gradient(135deg,#21B9B2,#2BE9D9);color:#0E0E0E;border:none;box-shadow:0 4px 20px rgba(43,233,217,.2)}
.btn-next:hover{transform:translateY(-1px);box-shadow:0 6px 28px rgba(43,233,217,.3)}
.btn-next:disabled{opacity:.5;cursor:wait;transform:none;box-shadow:none}
.intro-box{padding:16px;border-radius:8px;background:rgba(43,233,217,.06);border:1px solid rgba(43,233,217,.15);margin-top:16px}
.intro-box strong{color:#2BE9D9}
.intro p{font-size:15px;color:rgba(255,255,255,.7);margin-bottom:12px;line-height:1.7}
.intro strong{color:rgba(255,255,255,.95)}
.success{text-align:center;padding:80px 20px;display:none}
.success h2{font-size:28px;font-weight:600;margin-bottom:12px;color:#2BE9D9}
.success p{font-size:16px;color:rgba(255,255,255,.65);max-width:480px;margin:0 auto 12px}
footer{text-align:center;padding:24px 0;font-size:12px;color:rgba(255,255,255,.2);border-top:1px solid rgba(255,255,255,.04)}
@media(max-width:600px){.wrap{padding:0 16px}header{padding:28px 0 24px}.logo{font-size:22px}.nav-btn{padding:12px 20px;font-size:14px}.scale-row{flex-direction:column;align-items:flex-start}}
</style>
</head>
<body>
<div class="bar" id="bar" style="width:0%"></div>
<div class="wrap">
<header><div class="logo">branded<span>+</span>flow</div><div class="sub">Discovery Questionnaire</div></header>

<form id="form">
<!-- Step 0: Intro -->
<div class="step active" data-step="0">
<div class="intro">
<p>${greeting}</p>
<p>Before I build anything for you, I need to understand your business at a level most people skip.</p>
<p><strong>This takes about 35–40 minutes.</strong> Most questions are quick picks — a handful need a real answer from you. Block the time. Grab something to drink. No interruptions.</p>
<p>Every question here is designed to find one thing — <strong>your differentiator.</strong> The thing that makes you different from everyone else doing roughly the same work. That differentiator is the foundation of everything we build: your brand, your website, your lead flow, your referrals.</p>
<p>Without it, you're just another option. With it, you're the obvious choice for the right people.</p>
<div class="intro-box"><strong>Ground rule:</strong> Don't write the marketing version. Write the version you'd tell someone over a beer. Real names, real stories, real opinions.</div>
</div>
<div class="nav" style="justify-content:flex-end"><button type="button" class="nav-btn btn-next" onclick="go(1)">Let's Go</button></div>
</div>

${sections.map((sec, si) => `
<!-- Step ${si + 1}: ${sec.title} -->
<div class="step" data-step="${si + 1}">
<div class="step-indicator">
<div class="step-dots">${sections.map((_, i) => `<div class="sdot-nav" data-dot="${i}"></div>`).join("")}</div>
<div class="step-label"><strong>${sec.title}</strong> — ${si + 1} of ${totalSections}</div>
</div>
<div class="sec-title">${sec.title}</div>
${sec.questions.map(q => renderQuestion(q)).join("")}
<div class="nav">
<button type="button" class="nav-btn btn-back" onclick="go(${si})">Back</button>
${si === totalSections - 1
  ? `<button type="submit" class="nav-btn btn-next" id="submitBtn">Submit</button>`
  : `<button type="button" class="nav-btn btn-next" onclick="go(${si + 2})">Next</button>`}
</div>
</div>`).join("")}
</form>

<div class="success" id="success">
<h2>Got it. Thank you.</h2>
<p>Your answers are in. I'll dig into this and come back to you with what I find — no fluff, just the real picture.</p>
<p style="margin-top:20px">— Jen</p>
</div>
<footer>branded<span style="color:#2BE9D9">+</span>flow</footer>
</div>

<script>
const total=${totalSections + 1};let cur=0;
function go(n){
  document.querySelectorAll('.step').forEach(s=>s.classList.remove('active'));
  const next=document.querySelector('[data-step="'+n+'"]');
  if(next){next.classList.add('active');cur=n;window.scrollTo({top:0,behavior:'smooth'});}
  document.querySelectorAll('.sdot-nav').forEach((d,i)=>{
    d.className='sdot-nav';
    if(i<n-1)d.classList.add('done');
    if(i===n-1)d.classList.add('current');
  });
  document.getElementById('bar').style.width=((n/total)*100)+'%';
  track();
}
function track(){
  const f=document.getElementById('form');
  let a=0;
  f.querySelectorAll('textarea').forEach(t=>{if(t.value.trim())a++});
  const rn=new Set();f.querySelectorAll('input[type=radio]:checked').forEach(r=>rn.add(r.name));
  a+=rn.size;
}
document.getElementById('form').addEventListener('submit',async e=>{
  e.preventDefault();
  const btn=document.getElementById('submitBtn');
  btn.disabled=true;btn.textContent='Submitting...';
  const fd=new FormData(e.target);const r={};
  for(const[k,v]of fd.entries())r[k]=v;
  e.target.querySelectorAll('textarea').forEach(t=>{if(t.name&&t.value.trim())r[t.name]=t.value.trim()});
  try{
    const res=await fetch('${siteUrl}/.netlify/functions/questionnaire-submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({recordId:'${id}',responses:r})});
    const d=await res.json();if(!d.ok)throw new Error(d.error||'Failed');
    document.getElementById('form').style.display='none';
    document.getElementById('success').style.display='block';
    document.getElementById('bar').style.width='100%';
    window.scrollTo({top:0,behavior:'smooth'});
  }catch(err){btn.disabled=false;btn.textContent='Submit';alert('Something went wrong: '+err.message);}
});
</script>
</body></html>`;

  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
};
