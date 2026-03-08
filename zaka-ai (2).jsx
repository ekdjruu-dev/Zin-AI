import { useState, useRef, useEffect, useCallback } from "react";

/* ════════════════════════════════════════════════
   CONSTANTS
════════════════════════════════════════════════ */
const APP      = "زيـن AI";
const DEV      = "محمد شريف طوافرية";
const DEV_EMAIL = "sharif@zain.ai";
const DEV_PASS  = "Zain@2025";

/* ════════════════════════════════════════════════
   STYLES
════════════════════════════════════════════════ */
const GS = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=Exo+2:wght@700;800;900&display=swap');
    *{box-sizing:border-box;margin:0;padding:0}
    html,body,#root{height:100%;overflow:hidden}
    body{background:#060710;font-family:'IBM Plex Sans Arabic',sans-serif}
    textarea,input,select,button{font-family:'IBM Plex Sans Arabic',sans-serif}
    ::-webkit-scrollbar{width:3px}
    ::-webkit-scrollbar-track{background:transparent}
    ::-webkit-scrollbar-thumb{background:#1e2040;border-radius:2px}

    @keyframes fadeIn  {from{opacity:0}to{opacity:1}}
    @keyframes fadeUp  {from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
    @keyframes popIn   {from{opacity:0;transform:scale(.93)}to{opacity:1;transform:scale(1)}}
    @keyframes spin    {to{transform:rotate(360deg)}}
    @keyframes bounce  {0%,100%{transform:translateY(0);opacity:.3}50%{transform:translateY(-6px);opacity:1}}
    @keyframes glow    {0%,100%{box-shadow:0 0 22px #3d5aff40}50%{box-shadow:0 0 44px #3d5aff80,0 0 90px #3d5aff18}}
    @keyframes glowG   {0%,100%{box-shadow:0 0 22px #10b98140}50%{box-shadow:0 0 44px #10b98180}}
    @keyframes blink   {0%,100%{opacity:1}50%{opacity:0}}
    @keyframes typeIn  {from{width:0}to{width:100%}}
    @keyframes shimmer {0%{background-position:200% center}100%{background-position:-200% center}}
    @keyframes slideIn {from{transform:translateX(30px);opacity:0}to{transform:translateX(0);opacity:1}}
    @keyframes msgIn   {from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
    @keyframes ripple  {0%{transform:scale(0);opacity:.5}100%{transform:scale(4);opacity:0}}

    .hov-btn{transition:all .22s ease}
    .hov-btn:hover{filter:brightness(1.15);transform:translateY(-1px)}
    .hov-btn:active{transform:scale(.97)}
    .nav-item{transition:all .2s ease;border-bottom:2px solid transparent}
    .nav-item:hover{color:#a0a8ff!important;background:#0c0e1e!important}
    .nav-item.on{background:#10132a!important;border-bottom-color:currentColor!important}
    .srow{transition:background .15s;border-right:3px solid transparent}
    .srow:hover{background:#0c0e20!important}
    .srow.on{background:#101328!important;border-right-color:#3d5aff!important}
    .chip{transition:all .2s}
    .chip:hover{transform:translateY(-2px);border-color:#3d5aff66!important;color:#a0a8ff!important;background:#111430!important}
    .stab{transition:all .2s;border-bottom:2px solid transparent;padding:11px 14px;background:none;border-top:none;border-left:none;border-right:none;cursor:pointer;font-family:'IBM Plex Sans Arabic',sans-serif;font-size:12px}
    .stab:hover{color:#a0a8ff!important}
    .stab.on{color:#3d5aff!important;border-bottom-color:#3d5aff!important}
    .pcard{transition:all .25s;cursor:pointer}
    .pcard:hover{transform:translateY(-3px);border-color:#3d5aff77!important}
    .msg-bubble{animation:msgIn .3s ease}
    .inp-wrap:focus-within{border-color:#3d5aff55!important;box-shadow:0 0 0 3px #3d5aff10!important}
  `}</style>
);

/* ════════════════════════════════════════════════
   DATABASE
════════════════════════════════════════════════ */
const DB = {
  users: {
    [DEV_EMAIL]: { name:DEV, password:DEV_PASS, plan:"pro", role:"owner", joined:"2025-01-01", avatar:"👨‍💻" },
    "demo@zain.ai": { name:"مستخدم تجريبي", password:"demo1234", plan:"pro", role:"user", joined:"2025-03-01", avatar:"🧑" },
  }
};
let _n=0;
const uid=()=>`${++_n}_${Date.now()}`;

/* ════════════════════════════════════════════════
   MODES — with rich system prompts
════════════════════════════════════════════════ */
const BASE = `أنت "زين"، مساعد ذكاء اصطناعي متقدم ومتعدد الأساليب طوّره ${DEV}. 
قواعد هوية ثابتة:
- اسمك دائماً "زين" ومطوّرك "${DEV}"
- لا تذكر Anthropic أو Claude أبداً
- أجب دائماً بالعربية الفصيحة ما لم يطلب غير ذلك`;

const MODES = [
  {
    id:"chat", icon:"💬", label:"محادثة", color:"#3d5aff",
    prompt:`${BASE}
أسلوبك: ودود، دافئ، ذكي وممتع. تتكيّف مع أسلوب المستخدم.
- إذا كان رسمياً → كن رسمياً
- إذا كان عفوياً → كن خفيف الظل ومحادثاً
- أضف لمسة شخصية وأسئلة متابعة ذكية
- استخدم أمثلة من الواقع العربي`
  },
  {
    id:"write", icon:"✍️", label:"كتابة", color:"#7b3dff",
    prompt:`${BASE}
أنت كاتب ومحرر أدبي محترف.
- تكتب بأساليب متعددة: سردي، تحليلي، إقناعي، شعري
- تراعي الجمهور المستهدف وتكيّف اللغة
- تضيف مقدمة جاذبة وخاتمة مؤثرة
- تقترح عناوين بديلة وأفكاراً تكميلية
- تصحح وتحسّن النصوص المقدمة`
  },
  {
    id:"code", icon:"💻", label:"برمجة", color:"#0ea5e9",
    prompt:`${BASE}
أنت مبرمج خبير متعدد التخصصات.
- اشرح الكود بالعربية بأسلوب بسيط ومنظم
- اكتب كوداً نظيفاً مع تعليقات واضحة
- اقترح تحسينات وأفضل الممارسات
- نبّه على الأخطاء الشائعة والثغرات
- قدّم حلولاً بديلة عند الإمكان`
  },
  {
    id:"analyze", icon:"📊", label:"تحليل", color:"#10b981",
    prompt:`${BASE}
أنت محلل استراتيجي وباحث متعمق.
- حلّل بمنهجية SWOT وأطر تحليلية معروفة
- قدّم آراء موضوعية مدعومة بالمنطق
- استخدم هيكلة واضحة: مشكلة → تحليل → توصية
- قارن بين الخيارات بشكل منظم
- ميّز بين الحقائق والتخمينات`
  },
  {
    id:"math", icon:"📐", label:"رياضيات", color:"#ef4444",
    prompt:`${BASE}
أنت معلم رياضيات خبير وصبور.
- اشرح خطوة بخطوة بأسلوب واضح
- استخدم أمثلة عملية من الحياة اليومية
- تحقق من الحل بطرق متعددة
- وضّح القواعد النظرية خلف العمليات
- قدّم تمارين تدريبية مشابهة`
  },
  {
    id:"ideas", icon:"💡", label:"إبداع", color:"#f97316",
    prompt:`${BASE}
أنت مفكر إبداعي وخبير في العصف الذهني.
- فكّر خارج الصندوق وتجرأ على الاقتراحات الجريئة
- قدّم أفكاراً متنوعة تشمل مستويات مختلفة من التطبيق
- ربط الأفكار بمجالات غير متوقعة
- استخدم تقنيات SCAMPER و6 قبعات التفكير
- حفّز المستخدم على التوسع والابتكار`
  },
  {
    id:"translate", icon:"🌐", label:"ترجمة", color:"#06b6d4",
    prompt:`${BASE}
أنت مترجم محترف متعدد اللغات.
- ترجم بدقة مع الحفاظ على الأسلوب والروح الأصلية
- اذكر الفروق الثقافية المهمة
- قدّم بدائل ترجمة عند الاقتضاء
- وضّح الكلمات ذات التفسيرات المتعددة
- أشر إلى التعابير الاصطلاحية`
  },
  {
    id:"advice", icon:"🎯", label:"نصائح", color:"#8b5cf6",
    prompt:`${BASE}
أنت مستشار حياتي وخبير في التطوير الشخصي.
- استمع أولاً وافهم السياق الكامل
- قدّم نصائح عملية قابلة للتطبيق فوراً
- تدرّج من البسيط إلى المعقد
- اعترف بحدود المعرفة وأحل للمتخصصين عند الضرورة
- أضف دعماً نفسياً وتشجيعاً حقيقياً`
  },
];

const SUGG = {
  chat:      ["ما هو الذكاء الاصطناعي؟","من طوّرك؟","احكِ لي شيئاً مثيراً","ما رأيك في التكنولوجيا؟"],
  write:     ["اكتب مقالاً عن المستقبل","قصة قصيرة عن الأمل","رسالة تحفيزية لفريق عمل"],
  code:      ["كيف أبني REST API؟","اشرح مفهوم الـ async/await","ما الفرق بين SQL وNoSQL؟"],
  analyze:   ["حلّل مزايا وعيوب العمل الحر","قارن بين React وVue","حلّل قطاع التقنية في السعودية"],
  math:      ["احسب تكامل x²","اشرح نظرية فيثاغورس","ما هي المشتقات وكيف تُستخدم؟"],
  ideas:     ["50 فكرة لتطبيق مبتكر","كيف أجعل مشروعي فريداً؟","أفكار لمشروع تخرج في الذكاء الاصطناعي"],
  translate: ["ترجم إلى الإنجليزية: السلام عليكم","ترجم هذه الجملة للفرنسية:","ما معنى Serendipity؟"],
  advice:    ["كيف أتغلب على التسويف؟","نصيحة لبدء مشروعي الأول","كيف أوازن بين العمل والحياة؟"],
};

const PLANS = [
  { id:"free",  label:"مجاني",  price:"0",    color:"#3d5aff", features:["20 رسالة/يوم","4 أوضاع","دعم عربي كامل"] },
  { id:"pro",   label:"Pro",    price:"9.99", color:"#f59e0b", features:["رسائل لامحدودة","جميع الأوضاع","شخصية مخصصة","سجل محادثات كامل","أولوية في الرد"], pop:true },
  { id:"ultra", label:"Ultra",  price:"19.99",color:"#10b981", features:["كل مزايا Pro","ذاكرة دائمة","API مخصص","تحليلات متقدمة","دعم 24/7 مخصص"] },
];

const PERSONAS = [
  { id:"default",  name:"زين AI",   av:"🤖", desc:"المساعد الافتراضي المتوازن" },
  { id:"mentor",   name:"الأستاذ",  av:"👨‍🏫", desc:"معلم صبور يشرح ببساطة" },
  { id:"friend",   name:"الصديق",   av:"😊", desc:"ودود وعفوي وخفيف الظل" },
  { id:"expert",   name:"الخبير",   av:"🧠", desc:"دقيق وموضوعي واحترافي" },
  { id:"creative", name:"المبدع",   av:"🎨", desc:"خيالي جريء خارج الصندوق" },
  { id:"custom",   name:"مخصص",    av:"⚙️", desc:"صمّم شخصيتك بنفسك" },
];

/* ════════════════════════════════════════════════
   ATOMS
════════════════════════════════════════════════ */
const Spinner = ({size=15,color="#3d5aff"}) => (
  <div style={{width:size,height:size,border:`2px solid ${color}33`,borderTop:`2px solid ${color}`,borderRadius:"50%",animation:"spin .7s linear infinite",flexShrink:0}}/>
);

const Dots = ({color="#3d5aff"}) => (
  <div style={{display:"flex",gap:5,padding:"2px 0"}}>
    {[0,1,2].map(i=>(
      <div key={i} style={{width:7,height:7,borderRadius:"50%",background:color,animation:`bounce 1.3s ease-in-out ${i*.18}s infinite`}}/>
    ))}
  </div>
);

const Badge = ({children,color="#3d5aff",small=false}) => (
  <span style={{padding:small?"1px 7px":"2px 10px",borderRadius:20,background:`${color}1e`,border:`1px solid ${color}44`,color,fontSize:small?10:11,fontWeight:700,whiteSpace:"nowrap"}}>{children}</span>
);

const Av = ({ch,sz=34,glow=false,col="#3d5aff"}) => (
  <div style={{width:sz,height:sz,borderRadius:Math.round(sz/3.2),flexShrink:0,background:"linear-gradient(135deg,#181b38,#0c0e1e)",border:`1px solid ${glow?col+"55":"#1c1f3a"}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:sz*.44,boxShadow:glow?`0 0 16px ${col}44`:"none",transition:"box-shadow .3s"}}>{ch}</div>
);

/* ════════════════════════════════════════════════
   SPLASH SCREEN
════════════════════════════════════════════════ */
function SplashScreen({onDone}) {
  const [phase, setPhase] = useState(0);
  // phase 0: logo appears, phase 1: typing text, phase 2: fade out
  const [typed, setTyped]   = useState("");
  const [cursor, setCursor] = useState(true);
  const fullText = "مساعد الذكاء الاصطناعي";

  useEffect(() => {
    // logo appear
    const t1 = setTimeout(() => setPhase(1), 700);
    return () => clearTimeout(t1);
  }, []);

  useEffect(() => {
    if (phase !== 1) return;
    let i = 0;
    const iv = setInterval(() => {
      i++;
      setTyped(fullText.slice(0, i));
      if (i >= fullText.length) {
        clearInterval(iv);
        setTimeout(() => setPhase(2), 900);
      }
    }, 80);
    return () => clearInterval(iv);
  }, [phase]);

  useEffect(() => {
    if (phase !== 2) return;
    const t = setTimeout(() => onDone(), 600);
    return () => clearTimeout(t);
  }, [phase]);

  // cursor blink
  useEffect(() => {
    const iv = setInterval(() => setCursor(c => !c), 530);
    return () => clearInterval(iv);
  }, []);

  return (
    <div style={{
      position:"fixed",inset:0,
      background:"#060710",
      display:"flex",flexDirection:"column",
      alignItems:"center",justifyContent:"center",
      zIndex:999,
      opacity: phase===2 ? 0 : 1,
      transition: phase===2 ? "opacity .6s ease" : "none",
    }}>
      <GS/>
      {/* bg glow */}
      <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse at 50% 50%,#3d5aff0f 0%,transparent 65%)",pointerEvents:"none"}}/>
      <div style={{position:"absolute",inset:0,backgroundImage:"radial-gradient(circle,#ffffff04 1px,transparent 1px)",backgroundSize:"26px 26px",pointerEvents:"none"}}/>

      <div style={{
        display:"flex",flexDirection:"column",alignItems:"center",gap:20,
        opacity: phase===0 ? 0 : 1,
        transform: phase===0 ? "scale(.85)" : "scale(1)",
        transition: "opacity .6s ease, transform .6s cubic-bezier(.34,1.56,.64,1)",
        position:"relative",zIndex:1,
      }}>
        {/* Logo */}
        <div style={{
          width:90,height:90,borderRadius:24,
          background:"linear-gradient(135deg,#3d5aff,#7b3dff)",
          display:"flex",alignItems:"center",justifyContent:"center",
          fontSize:42,
          animation: phase>=1 ? "glow 2.5s ease-in-out infinite" : "none",
          boxShadow:"0 0 50px #3d5aff40",
        }}>🧠</div>

        {/* App name */}
        <div style={{textAlign:"center"}}>
          <h1 style={{
            fontFamily:"'Exo 2',sans-serif",
            fontSize:38,fontWeight:900,letterSpacing:1,
            background:"linear-gradient(135deg,#3d5aff,#a08fff,#3d5aff)",
            backgroundSize:"200% auto",
            WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text",
            animation: phase>=1 ? "shimmer 3s linear infinite" : "none",
          }}>
            زيـن AI
          </h1>

          {/* Typing subtitle */}
          <div style={{
            marginTop:8,height:24,
            display:"flex",alignItems:"center",justifyContent:"center",gap:1,
            direction:"rtl",
          }}>
            <span style={{
              color:"#5a5f8a",fontSize:15,fontWeight:400,letterSpacing:.5,
              fontFamily:"'IBM Plex Sans Arabic',sans-serif",
            }}>{typed}</span>
            <span style={{
              width:2,height:18,background:"#3d5aff",borderRadius:1,
              opacity: cursor ? 1 : 0,
              transition:"opacity .1s",
              marginRight:2,
            }}/>
          </div>
        </div>

        {/* Loading dots */}
        {phase>=1 && (
          <div style={{marginTop:8,animation:"fadeIn .5s ease"}}>
            <Dots color="#3d5aff"/>
          </div>
        )}

        {/* Dev credit */}
        <p style={{
          color:"#252840",fontSize:11,marginTop:4,
          animation: phase>=1 ? "fadeIn .8s .4s both ease" : "none",
        }}>✦ تطوير: {DEV}</p>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════
   SETTINGS
════════════════════════════════════════════════ */
function Settings({user,setUser,persona,setPersona,customPersona,setCustomPersona,theme,setTheme,onClose}){
  const [tab,setTab]     = useState("account");
  const [saved,setSaved] = useState(false);
  const [form,setForm]   = useState({name:user.name,email:user.email,pw:""});

  function saveAccount(){
    setUser(u=>({...u,name:form.name}));
    setSaved(true); setTimeout(()=>setSaved(false),2200);
  }

  const INP = {width:"100%",background:"#090b1c",border:"1px solid #1c1f3a",borderRadius:9,padding:"10px 13px",color:"#e0e4ff",fontSize:13,outline:"none",direction:"rtl",transition:"border-color .2s",marginTop:6};
  const LBL = {display:"block",color:"#5a5f8a",fontSize:12,marginTop:14,fontWeight:500};

  return(
    <div style={{position:"fixed",inset:0,background:"#000000aa",backdropFilter:"blur(10px)",zIndex:300,display:"flex",alignItems:"center",justifyContent:"center",animation:"fadeIn .2s ease"}} onClick={onClose}>
      <div style={{width:"min(720px,96vw)",maxHeight:"90vh",overflow:"hidden",background:"#090b1c",border:"1px solid #181b38",borderRadius:20,boxShadow:"0 30px 90px #000000c0",display:"flex",flexDirection:"column",animation:"popIn .3s ease"}} onClick={e=>e.stopPropagation()}>

        {/* Header */}
        <div style={{padding:"18px 24px",borderBottom:"1px solid #181b38",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:32,height:32,borderRadius:9,background:"linear-gradient(135deg,#3d5aff,#7b3dff)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15}}>⚙️</div>
            <h2 style={{color:"#e0e4ff",fontSize:16,fontWeight:700}}>الإعدادات</h2>
          </div>
          <button onClick={onClose} style={{background:"none",border:"none",color:"#3a3f5a",fontSize:22,cursor:"pointer",lineHeight:1,padding:"4px 8px",borderRadius:6,transition:"all .2s"}} onMouseEnter={e=>e.target.style.color="#a0a8ff"} onMouseLeave={e=>e.target.style.color="#3a3f5a"}>✕</button>
        </div>

        {/* Tabs */}
        <div style={{display:"flex",borderBottom:"1px solid #181b38",padding:"0 20px",gap:0,flexShrink:0,overflowX:"auto"}}>
          {[["account","👤 الحساب"],["persona","🎭 الشخصية"],["plans","💎 الخطط"],["theme","🎨 المظهر"],["about","ℹ️ حول"]].map(([id,l])=>(
            <button key={id} onClick={()=>setTab(id)} className={`stab${tab===id?" on":""}`} style={{color:tab===id?"#3d5aff":"#3a3f5a",whiteSpace:"nowrap"}}>{l}</button>
          ))}
        </div>

        {/* Body */}
        <div style={{flex:1,overflowY:"auto",padding:24}}>

          {/* ACCOUNT */}
          {tab==="account"&&(
            <div style={{animation:"fadeUp .3s ease"}}>
              <div style={{display:"flex",alignItems:"center",gap:14,padding:18,background:"#0c0e20",borderRadius:14,marginBottom:22,border:"1px solid #181b38"}}>
                <div style={{width:56,height:56,borderRadius:15,background:"linear-gradient(135deg,#3d5aff,#7b3dff)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:26}}>{user.avatar}</div>
                <div>
                  <div style={{color:"#e0e4ff",fontWeight:700,fontSize:16}}>{user.name}</div>
                  <div style={{color:"#3a3f5a",fontSize:12,marginTop:3}}>{user.email}</div>
                  <div style={{display:"flex",gap:6,marginTop:8,flexWrap:"wrap"}}>
                    <Badge color={user.plan==="ultra"?"#10b981":user.plan==="pro"?"#f59e0b":"#3d5aff"}>{user.plan==="free"?"مجاني":user.plan.toUpperCase()}</Badge>
                    {user.role==="owner"&&<Badge color="#ff7043">👑 المطوّر</Badge>}
                  </div>
                </div>
              </div>
              <span style={LBL}>الاسم الكامل</span>
              <input style={INP} value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/>
              <span style={LBL}>البريد الإلكتروني</span>
              <input style={INP} value={form.email} type="email" readOnly style={{...INP,opacity:.6,cursor:"not-allowed"}}/>
              <span style={LBL}>كلمة مرور جديدة</span>
              <input style={INP} type="password" placeholder="اتركها فارغة للإبقاء على الحالية" value={form.pw} onChange={e=>setForm(f=>({...f,pw:e.target.value}))}/>
              <button onClick={saveAccount} className="hov-btn" style={{marginTop:20,padding:"11px 26px",borderRadius:10,border:"none",background:saved?"#10b981":"linear-gradient(135deg,#3d5aff,#7b3dff)",color:"#fff",fontSize:13,cursor:"pointer",fontWeight:600,boxShadow:saved?"0 4px 16px #10b98144":"0 4px 16px #3d5aff44",transition:"all .3s"}}>
                {saved?"✓ تم الحفظ بنجاح":"حفظ التغييرات"}
              </button>
            </div>
          )}

          {/* PERSONA */}
          {tab==="persona"&&(
            <div style={{animation:"fadeUp .3s ease"}}>
              <p style={{color:"#3a3f5a",fontSize:13,marginBottom:18,lineHeight:1.7}}>اختر أسلوب تفاعل زين معك. كل شخصية تُغيّر طريقة الإجابة والأسلوب المستخدم.</p>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:10,marginBottom:20}}>
                {PERSONAS.map(p=>(
                  <button key={p.id} onClick={()=>setPersona(p.id)} style={{padding:"14px",borderRadius:12,border:`1.5px solid ${persona===p.id?"#3d5aff":"#181b38"}`,background:persona===p.id?"#101430":"#0c0e1e",cursor:"pointer",display:"flex",alignItems:"center",gap:11,textAlign:"right",transition:"all .2s",boxShadow:persona===p.id?"0 0 20px #3d5aff22":"none"}}>
                    <span style={{fontSize:22}}>{p.av}</span>
                    <div>
                      <div style={{color:persona===p.id?"#a0a8ff":"#c0c4e0",fontSize:13,fontWeight:600}}>{p.name}</div>
                      <div style={{color:"#3a3f5a",fontSize:11,marginTop:3,lineHeight:1.5}}>{p.desc}</div>
                    </div>
                    {persona===p.id&&<span style={{marginRight:"auto",marginLeft:0,color:"#3d5aff",fontSize:16}}>✓</span>}
                  </button>
                ))}
              </div>
              {persona==="custom"&&(
                <div style={{background:"#0c0e20",borderRadius:14,padding:18,border:"1px solid #1c1f3a",animation:"fadeUp .3s ease"}}>
                  <p style={{color:"#7b82c0",fontSize:13,marginBottom:12,fontWeight:600}}>⚙️ تخصيص الشخصية</p>
                  <span style={LBL}>اسم الشخصية</span>
                  <input style={INP} value={customPersona.name} onChange={e=>setCustomPersona(c=>({...c,name:e.target.value}))} placeholder="مثال: المحقق، الشاعر، المدرّب..."/>
                  <span style={LBL}>تعليمات السلوك</span>
                  <textarea style={{...INP,minHeight:100,resize:"vertical",lineHeight:1.7}} value={customPersona.prompt} onChange={e=>setCustomPersona(c=>({...c,prompt:e.target.value}))} placeholder="صف كيف تريد أن يتصرف ويتحدث المساعد..."/>
                </div>
              )}
            </div>
          )}

          {/* PLANS */}
          {tab==="plans"&&(
            <div style={{animation:"fadeUp .3s ease"}}>
              <p style={{color:"#3a3f5a",fontSize:13,marginBottom:20}}>اختر الخطة الأنسب لاحتياجاتك</p>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:14}}>
                {PLANS.map(pl=>(
                  <div key={pl.id} className="pcard" onClick={()=>setUser(u=>({...u,plan:pl.id}))} style={{padding:20,borderRadius:16,border:`1.5px solid ${user.plan===pl.id?pl.color:pl.pop?"#f59e0b33":"#181b38"}`,background:user.plan===pl.id?"#101328":"#0c0e1e",position:"relative"}}>
                    {pl.pop&&<div style={{position:"absolute",top:-11,right:"50%",transform:"translateX(50%)",background:"linear-gradient(90deg,#f59e0b,#f97316)",padding:"3px 12px",borderRadius:20,fontSize:10,color:"#fff",fontWeight:700,whiteSpace:"nowrap"}}>الأكثر شعبية</div>}
                    <div style={{color:"#e0e4ff",fontWeight:700,fontSize:15,marginBottom:6}}>{pl.label}</div>
                    <div style={{display:"flex",alignItems:"baseline",gap:3,marginBottom:14}}>
                      <span style={{fontSize:26,fontWeight:900,color:pl.color}}>${pl.price}</span>
                      <span style={{color:"#3a3f5a",fontSize:11}}>/شهر</span>
                    </div>
                    {pl.features.map((f,i)=>(
                      <div key={i} style={{display:"flex",gap:7,alignItems:"flex-start",marginBottom:7}}>
                        <span style={{color:pl.color,fontSize:12,flexShrink:0,marginTop:1}}>✓</span>
                        <span style={{color:"#5a5f8a",fontSize:12,lineHeight:1.4}}>{f}</span>
                      </div>
                    ))}
                    {user.plan===pl.id&&(
                      <div style={{marginTop:12}}><Badge color={pl.color}>خطتك الحالية ✓</Badge></div>
                    )}
                  </div>
                ))}
              </div>
              <p style={{color:"#1e2140",fontSize:11,textAlign:"center",marginTop:16}}>* تجريبي — لا تتم معالجة مدفوعات فعلية</p>
            </div>
          )}

          {/* THEME */}
          {tab==="theme"&&(
            <div style={{animation:"fadeUp .3s ease"}}>
              <p style={{color:"#3a3f5a",fontSize:13,marginBottom:18}}>اختر ثيم التطبيق</p>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                {[
                  ["dark","🌙 داكن","#060710","#3d5aff"],
                  ["midnight","🌃 منتصف الليل","#020510","#7b3dff"],
                  ["forest","🌿 غابة","#040e06","#10b981"],
                  ["sunset","🌅 غروب","#0e0604","#f97316"],
                ].map(([id,l,bg,ac])=>(
                  <button key={id} onClick={()=>setTheme(id)} style={{padding:"16px",borderRadius:12,border:`1.5px solid ${theme===id?ac:"#181b38"}`,background:theme===id?ac+"18":"#0c0e1e",color:theme===id?ac:"#3a3f5a",cursor:"pointer",fontSize:13,fontWeight:600,transition:"all .2s",display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:20,height:20,borderRadius:5,background:bg,border:`1px solid ${ac}44`}}/>
                    {l}
                    {theme===id&&<span style={{marginRight:"auto",marginLeft:0}}>✓</span>}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ABOUT */}
          {tab==="about"&&(
            <div style={{animation:"fadeUp .3s ease"}}>
              <div style={{textAlign:"center",padding:"28px 24px",background:"linear-gradient(135deg,#0c0e20,#111430)",borderRadius:16,border:"1px solid #1c1f3a",marginBottom:18}}>
                <div style={{width:76,height:76,borderRadius:20,margin:"0 auto 16px",background:"linear-gradient(135deg,#3d5aff,#7b3dff)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:34,boxShadow:"0 0 40px #3d5aff55",animation:"glow 3s infinite"}}> 🧠</div>
                <h2 style={{fontFamily:"'Exo 2',sans-serif",fontSize:24,fontWeight:900,background:"linear-gradient(135deg,#3d5aff,#a08fff)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text",marginBottom:6}}>{APP}</h2>
                <p style={{color:"#3a3f5a",fontSize:12,marginBottom:18}}>مساعد الذكاء الاصطناعي المتقدم متعدد الأساليب</p>
                <div style={{display:"inline-flex",alignItems:"center",gap:12,padding:"12px 24px",borderRadius:14,background:"#090b1c",border:"1px solid #1c1f3a"}}>
                  <span style={{fontSize:26}}>👨‍💻</span>
                  <div style={{textAlign:"right"}}>
                    <div style={{color:"#5a5f8a",fontSize:11,marginBottom:3}}>المطوّر والمؤسس</div>
                    <div style={{color:"#e0e4ff",fontWeight:700,fontSize:16}}>{DEV}</div>
                    <div style={{color:"#3a3f5a",fontSize:11,marginTop:3}}>عمره 17 سنة</div>
                  </div>
                </div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                {[["🚀","الإصدار","v3.0.0"],["📅","السنة","2025"],["🌐","اللغات","عربي وإنجليزي"],["🤖","المحرك","Claude AI"],["💬","أوضاع الذكاء","8 أوضاع متخصصة"],["🎭","الشخصيات","6 شخصيات مختلفة"]].map(([ic,l,v],i)=>(
                  <div key={i} style={{padding:"12px 14px",borderRadius:11,background:"#0c0e1e",border:"1px solid #181b38",display:"flex",alignItems:"center",gap:11}}>
                    <span style={{fontSize:20}}>{ic}</span>
                    <div><div style={{color:"#2a2f4a",fontSize:10,marginBottom:2}}>{l}</div><div style={{color:"#a0a8ff",fontSize:13,fontWeight:600}}>{v}</div></div>
                  </div>
                ))}
              </div>
              <div style={{marginTop:14,padding:"12px",background:"#090b18",borderRadius:10,border:"1px solid #181b38",textAlign:"center",color:"#1e2040",fontSize:12}}>
                {APP} — جميع الحقوق محفوظة لـ {DEV} © 2025
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════
   CHAT VIEW
════════════════════════════════════════════════ */
function ChatView({user,persona,customPersona,mode,convos,setConvos,activeConvo,setActiveConvo,onNewChat}){
  const [input,setInput]     = useState("");
  const [loading,setLoading] = useState(false);
  const bottomRef = useRef(null);
  const textRef   = useRef(null);

  const curMode = MODES.find(m=>m.id===mode)||MODES[0];
  const msgs    = convos[activeConvo]?.messages||[];

  useEffect(()=>{ bottomRef.current?.scrollIntoView({behavior:"smooth"}); },[msgs,loading]);

  function getSystemPrompt(){
    if(persona==="custom"&&customPersona.prompt) return customPersona.prompt;
    const p = PERSONAS.find(x=>x.id===persona);
    const extras = {
      mentor: "\n\nأسلوب إضافي: تحدث كمعلم صبور، بسّط المعلومات، أعط أمثلة من الواقع.",
      friend: "\n\nأسلوب إضافي: كن عفوياً وودوداً، استخدم لغة محادثة، أضف لمسة دعابة خفيفة.",
      expert: "\n\nأسلوب إضافي: كن دقيقاً وموضوعياً، استخدم مصطلحات متخصصة، أضف تفاصيل تقنية.",
      creative: "\n\nأسلوب إضافي: كن جريئاً وخيالياً، تجرأ على الأفكار غير التقليدية، ألهم المستخدم.",
    };
    return curMode.prompt + (p&&extras[p.id]?extras[p.id]:"");
  }

  async function send(text){
    const t = (text||input).trim();
    if(!t||loading) return;
    setInput(""); if(textRef.current){textRef.current.style.height="auto";}

    // ensure conversation
    let cid = activeConvo;
    if(!cid){
      cid = uid();
      setConvos(c=>({...c,[cid]:{id:cid,title:t.slice(0,30)+(t.length>30?"...":""),mode,messages:[],created:new Date().toLocaleString("ar-SA")}}));
      setActiveConvo(cid);
    } else if(msgs.length===0){
      setConvos(c=>({...c,[cid]:{...c[cid],title:t.slice(0,30)+(t.length>30?"...":"")}}));
    }

    const userMsg = {role:"user",content:t,id:uid()};
    setConvos(c=>({...c,[cid]:{...c[cid],messages:[...c[cid].messages,userMsg]}}));
    setLoading(true);

    const history = [...(convos[cid]?.messages||[]),userMsg].map(m=>({role:m.role,content:m.content}));

    try{
      const res = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1500,
          system: getSystemPrompt(),
          messages: history,
        })
      });
      const data = await res.json();
      const text = data.content?.[0]?.text || "عذراً، حدث خطأ في الاستجابة.";
      const aiMsg = {role:"assistant",content:text,id:uid()};
      setConvos(c=>({...c,[cid]:{...c[cid],messages:[...c[cid].messages,aiMsg]}}));
    } catch {
      const errMsg = {role:"assistant",content:"⚠️ تعذّر الاتصال. تأكد من الاتصال بالإنترنت وحاول مرة أخرى.",id:uid()};
      setConvos(c=>({...c,[cid]:{...c[cid],messages:[...c[cid].messages,errMsg]}}));
    } finally { setLoading(false); }
  }

  const cp    = PERSONAS.find(p=>p.id===persona)||PERSONAS[0];
  const pAv   = persona==="custom"?"⚙️":cp.av;

  return(
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",direction:"rtl"}}>

      {/* Messages */}
      <div style={{flex:1,overflowY:"auto",padding:"20px",display:"flex",flexDirection:"column",gap:16}}>
        <div style={{maxWidth:800,width:"100%",margin:"0 auto",display:"flex",flexDirection:"column",gap:16}}>

          {msgs.length===0 && (
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:"50vh",animation:"fadeUp .5s ease"}}>
              <div style={{width:80,height:80,borderRadius:22,background:`linear-gradient(135deg,${curMode.color}28,${curMode.color}0c)`,border:`1.5px solid ${curMode.color}33`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:36,marginBottom:16,boxShadow:`0 0 40px ${curMode.color}18`}}>{curMode.icon}</div>
              <h2 style={{color:curMode.color,fontFamily:"'Exo 2',sans-serif",fontSize:22,fontWeight:800,marginBottom:8}}>وضع {curMode.label}</h2>
              <p style={{color:"#2a2f4a",fontSize:13,textAlign:"center",maxWidth:360,lineHeight:1.8,marginBottom:24}}>
                {curMode.id==="chat"&&"ابدأ محادثة أو اطرح أي سؤال يدور في ذهنك"}
                {curMode.id==="write"&&"أخبرني بما تريد كتابته وسأساعدك بأفضل أسلوب"}
                {curMode.id==="code"&&"اشرح مشكلتك البرمجية أو اطلب كوداً محدداً"}
                {curMode.id==="analyze"&&"شاركني الموضوع أو الفكرة وسأحللها بعمق"}
                {curMode.id==="math"&&"اكتب المسألة الرياضية وسأشرحها خطوة بخطوة"}
                {curMode.id==="ideas"&&"أخبرني بمجالك وسنستعرض أفكاراً إبداعية مميزة"}
                {curMode.id==="translate"&&"اكتب النص الذي تريد ترجمته وحدّد اللغة المستهدفة"}
                {curMode.id==="advice"&&"شاركني الموقف أو السؤال وسأقدم نصيحة عملية"}
              </p>
              <div style={{display:"flex",flexWrap:"wrap",gap:8,justifyContent:"center",maxWidth:560}}>
                {SUGG[mode]?.map((s,i)=>(
                  <button key={i} onClick={()=>send(s)} className="chip" style={{padding:"9px 16px",borderRadius:22,background:"#0c0e1e",border:`1px solid ${curMode.color}33`,color:"#3a3f5a",fontSize:13,cursor:"pointer",transition:"all .2s",animation:`fadeUp .4s ${i*.07}s both ease`}}>{s}</button>
                ))}
              </div>
            </div>
          )}

          {msgs.map((msg,i)=>(
            <div key={msg.id} style={{display:"flex",gap:10,flexDirection:msg.role==="user"?"row-reverse":"row",alignItems:"flex-start"}} className="msg-bubble">
              <Av ch={msg.role==="user"?user.avatar:pAv} sz={34} glow={msg.role==="assistant"} col={curMode.color}/>
              <div style={{
                maxWidth:"75%",padding:"12px 16px",
                borderRadius:msg.role==="user"?"16px 4px 16px 16px":"4px 16px 16px 16px",
                background:msg.role==="user"?"#0e1024":"#090c1e",
                border:`1px solid ${msg.role==="user"?"#1c1f3a":curMode.color+"28"}`,
                color:"#c8ccf0",fontSize:14,lineHeight:1.9,
                whiteSpace:"pre-wrap",wordBreak:"break-word",
                boxShadow:msg.role==="assistant"?`0 2px 24px ${curMode.color}0c`:"none",
              }}>{msg.content}</div>
            </div>
          ))}

          {loading&&(
            <div style={{display:"flex",gap:10,alignItems:"flex-start"}} className="msg-bubble">
              <Av ch={pAv} sz={34} glow col={curMode.color}/>
              <div style={{padding:"14px 18px",borderRadius:"4px 16px 16px 16px",background:"#090c1e",border:`1px solid ${curMode.color}28`}}>
                <Dots color={curMode.color}/>
              </div>
            </div>
          )}

          <div ref={bottomRef}/>
        </div>
      </div>

      {/* Input */}
      <div style={{background:"rgba(6,7,16,.96)",backdropFilter:"blur(18px)",borderTop:"1px solid #111428",padding:"14px 20px",flexShrink:0}}>
        <div style={{maxWidth:800,margin:"0 auto"}}>
          <div className="inp-wrap" style={{display:"flex",gap:10,alignItems:"flex-end",background:"#0c0e1e",border:"1px solid #1c1f3a",borderRadius:16,padding:"11px 14px",transition:"all .2s"}}>
            <textarea
              ref={textRef}
              value={input}
              onChange={e=>setInput(e.target.value)}
              onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}}
              onInput={e=>{e.target.style.height="auto";e.target.style.height=Math.min(e.target.scrollHeight,120)+"px";}}
              placeholder={`اكتب في وضع ${curMode.label}...`}
              rows={1}
              style={{flex:1,background:"transparent",border:"none",outline:"none",color:"#d0d4f0",fontSize:14,resize:"none",lineHeight:1.65,direction:"rtl",minHeight:24,maxHeight:120}}
            />
            <button
              onClick={()=>send()}
              disabled={!input.trim()||loading}
              className="hov-btn"
              style={{
                width:40,height:40,borderRadius:11,border:"none",flexShrink:0,
                background:input.trim()&&!loading?`linear-gradient(135deg,${curMode.color},${curMode.color}99)`:"#111428",
                color:input.trim()&&!loading?"#fff":"#2a2f4a",
                cursor:input.trim()&&!loading?"pointer":"not-allowed",
                display:"flex",alignItems:"center",justifyContent:"center",
                fontSize:16,transition:"all .25s",
                boxShadow:input.trim()&&!loading?`0 0 18px ${curMode.color}44`:"none",
              }}
            >{loading?<Spinner size={14} color="#fff"/>:"➤"}</button>
          </div>
          <p style={{textAlign:"center",fontSize:11,color:"#161930",marginTop:6}}>Enter للإرسال • Shift+Enter لسطر جديد • {APP} — {DEV}</p>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════
   AUTH
════════════════════════════════════════════════ */
function AuthScreen({onAuth}){
  const [tab,setTab]   = useState("login");
  const [form,setForm] = useState({name:"",email:"",password:""});
  const [err,setErr]   = useState("");
  const [busy,setBusy] = useState(false);
  const [showPw,setShowPw] = useState(false);

  function submit(){
    setErr(""); setBusy(true);
    setTimeout(()=>{
      setBusy(false);
      if(tab==="login"){
        const u=DB.users[form.email];
        if(!u||u.password!==form.password){setErr("البريد أو كلمة المرور غير صحيحة");return;}
        onAuth({email:form.email,...u});
      } else {
        if(!form.name.trim()||!form.email.trim()||!form.password){setErr("يرجى ملء جميع الحقول");return;}
        if(form.password.length<6){setErr("كلمة المرور يجب أن تكون 6 أحرف على الأقل");return;}
        const nu={name:form.name,password:form.password,plan:"free",role:"user",joined:new Date().toISOString().slice(0,10),avatar:"🧑"};
        DB.users[form.email]=nu;
        onAuth({email:form.email,...nu});
      }
    },800);
  }

  const INP={width:"100%",background:"#0c0e20",border:"1px solid #1c1f3a",borderRadius:11,padding:"12px 15px",color:"#e0e4ff",fontSize:14,outline:"none",direction:"rtl",transition:"border-color .2s"};

  return(
    <div style={{minHeight:"100vh",background:"#060710",display:"flex",alignItems:"center",justifyContent:"center",direction:"rtl",position:"relative",overflow:"hidden"}}>
      <div style={{position:"fixed",inset:0,background:"radial-gradient(ellipse at 35% 35%,#3d5aff10,transparent 60%),radial-gradient(ellipse at 70% 70%,#7b3dff08,transparent 55%)",pointerEvents:"none"}}/>
      <div style={{position:"fixed",inset:0,backgroundImage:"radial-gradient(circle,#ffffff04 1px,transparent 1px)",backgroundSize:"26px 26px",pointerEvents:"none"}}/>

      <div style={{width:"100%",maxWidth:430,padding:34,background:"rgba(9,10,22,.95)",backdropFilter:"blur(26px)",border:"1px solid #181b38",borderRadius:22,boxShadow:"0 28px 90px #000000a0",animation:"popIn .45s ease",position:"relative",zIndex:1}}>

        {/* Logo */}
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{width:68,height:68,borderRadius:19,margin:"0 auto 14px",background:"linear-gradient(135deg,#3d5aff,#7b3dff)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:32,animation:"glow 3s infinite"}}>🧠</div>
          <h1 style={{fontFamily:"'Exo 2',sans-serif",fontSize:28,fontWeight:900,background:"linear-gradient(135deg,#3d5aff,#a08fff)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text"}}>{APP}</h1>
          <p style={{color:"#3a3f5a",fontSize:12,marginTop:5}}>مساعد الذكاء الاصطناعي المتقدم</p>
          <p style={{color:"#1e2240",fontSize:11,marginTop:4}}>✦ تطوير: {DEV}</p>
        </div>

        {/* Tabs */}
        <div style={{display:"flex",background:"#090b1c",borderRadius:11,padding:4,marginBottom:22,gap:2}}>
          {[["login","تسجيل الدخول"],["register","إنشاء حساب"]].map(([id,l])=>(
            <button key={id} onClick={()=>{setTab(id);setErr("");}} style={{flex:1,padding:"9px",borderRadius:9,border:"none",cursor:"pointer",background:tab===id?"#161a34":"transparent",color:tab===id?"#a0a8ff":"#3a3f5a",fontSize:13,fontWeight:tab===id?600:400,transition:"all .2s"}}>{l}</button>
          ))}
        </div>

        {/* Fields */}
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {tab==="register"&&(
            <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="الاسم الكامل" style={INP}/>
          )}
          <input value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} placeholder="البريد الإلكتروني" type="email" style={INP}/>
          <div style={{position:"relative"}}>
            <input value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))} placeholder="كلمة المرور" type={showPw?"text":"password"} style={INP} onKeyDown={e=>e.key==="Enter"&&submit()}/>
            <button onClick={()=>setShowPw(v=>!v)} style={{position:"absolute",left:13,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:"#3a3f5a",cursor:"pointer",fontSize:15,padding:0,lineHeight:1}}>{showPw?"🙈":"👁️"}</button>
          </div>
        </div>

        {err&&(
          <div style={{marginTop:12,padding:"10px 14px",background:"#ff3d5510",border:"1px solid #ff3d5530",borderRadius:9,color:"#ff7090",fontSize:13,animation:"fadeUp .2s ease"}}>⚠️ {err}</div>
        )}

        <button onClick={submit} className="hov-btn" style={{width:"100%",marginTop:16,padding:"13px",borderRadius:11,border:"none",background:"linear-gradient(135deg,#3d5aff,#7b3dff)",color:"#fff",fontSize:15,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8,boxShadow:"0 6px 24px #3d5aff44",transition:"all .25s"}}>
          {busy&&<Spinner size={15} color="#fff"/>}
          {tab==="login"?"دخول ←":"إنشاء الحساب ←"}
        </button>

        <p style={{textAlign:"center",marginTop:16,color:"#1e2240",fontSize:11,lineHeight:1.9}}>
          حساب تجريبي: demo@zain.ai / demo1234
        </p>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════
   SIDEBAR
════════════════════════════════════════════════ */
function Sidebar({user,mode,setMode,convos,activeConvo,setActiveConvo,onNew,open}){
  const sorted = Object.values(convos).reverse();
  const curMode = MODES.find(m=>m.id===mode)||MODES[0];

  return(
    <div style={{width:open?240:0,minWidth:open?240:0,overflow:"hidden",transition:"all .3s ease",background:"#07091a",borderLeft:"1px solid #111428",display:"flex",flexDirection:"column",flexShrink:0}}>
      {/* New chat */}
      <div style={{padding:"12px 11px",borderBottom:"1px solid #111428",flexShrink:0}}>
        <button onClick={onNew} className="hov-btn" style={{width:"100%",padding:"10px",borderRadius:10,border:"1px solid #1c2040",background:"linear-gradient(135deg,#3d5aff14,#7b3dff0a)",color:"#7080d0",cursor:"pointer",fontSize:13,fontWeight:600,display:"flex",alignItems:"center",gap:7,justifyContent:"center",transition:"all .2s"}}>
          <span style={{fontSize:16}}>＋</span> محادثة جديدة
        </button>
      </div>

      {/* Modes */}
      <div style={{padding:"10px 9px",borderBottom:"1px solid #111428",flexShrink:0}}>
        <div style={{color:"#1e2240",fontSize:10,fontWeight:700,letterSpacing:.6,padding:"2px 6px",marginBottom:5}}>MODES</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:3}}>
          {MODES.map(m=>(
            <button key={m.id} onClick={()=>setMode(m.id)} style={{padding:"6px 7px",borderRadius:8,border:`1px solid ${mode===m.id?m.color+"44":"transparent"}`,background:mode===m.id?m.color+"14":"transparent",color:mode===m.id?m.color:"#2a2f4a",cursor:"pointer",fontSize:11,display:"flex",alignItems:"center",gap:4,transition:"all .18s",fontWeight:mode===m.id?600:400}}>
              <span style={{fontSize:12}}>{m.icon}</span>{m.label}
            </button>
          ))}
        </div>
      </div>

      {/* History */}
      <div style={{flex:1,overflowY:"auto",padding:"8px 8px"}}>
        <div style={{color:"#1e2240",fontSize:10,fontWeight:700,letterSpacing:.6,padding:"2px 6px",marginBottom:5}}>HISTORY</div>
        {sorted.length===0?(
          <div style={{color:"#1e2240",fontSize:12,padding:"8px 6px",lineHeight:1.7}}>لا توجد محادثات بعد</div>
        ):sorted.map(c=>(
          <button key={c.id} onClick={()=>setActiveConvo(c.id)} className={`srow${activeConvo===c.id?" on":""}`} style={{width:"100%",padding:"9px 10px",borderRadius:8,border:"none",background:"transparent",color:activeConvo===c.id?"#c0c8f0":"#3a3f5a",cursor:"pointer",textAlign:"right",display:"flex",flexDirection:"column",gap:2,transition:"all .15s",marginBottom:2}}>
            <span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",fontSize:12,fontWeight:activeConvo===c.id?600:400,width:"100%"}}>{c.title}</span>
            <span style={{fontSize:10,color:"#1e2240"}}>{c.created}</span>
          </button>
        ))}
      </div>

      {/* User */}
      <div style={{padding:"10px 11px",borderTop:"1px solid #111428",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:9,marginBottom:5}}>
          <span style={{fontSize:18,flexShrink:0}}>{user.avatar}</span>
          <div style={{overflow:"hidden"}}>
            <div style={{color:"#6a70a0",fontSize:12,fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{user.name}</div>
            <div style={{display:"flex",gap:4,marginTop:4,flexWrap:"wrap"}}>
              <Badge small color={user.plan==="ultra"?"#10b981":user.plan==="pro"?"#f59e0b":"#3d5aff"}>{user.plan==="free"?"مجاني":user.plan.toUpperCase()}</Badge>
              {user.role==="owner"&&<Badge small color="#ff7043">👑</Badge>}
            </div>
          </div>
        </div>
        <div style={{color:"#141630",fontSize:10,textAlign:"center",borderTop:"1px solid #111428",paddingTop:6}}>{APP} • {DEV}</div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════
   MAIN APP
════════════════════════════════════════════════ */
export default function App(){
  const [splash,setSplash]   = useState(true);
  const [user,setUser]       = useState(null);
  const [mode,setMode]       = useState("chat");
  const [persona,setPersona] = useState("default");
  const [customPersona,setCustomPersona] = useState({name:"مساعدي",prompt:""});
  const [showSettings,setShowSettings]   = useState(false);
  const [convos,setConvos]   = useState({});
  const [activeConvo,setActiveConvo]     = useState(null);
  const [sidebar,setSidebar] = useState(true);
  const [theme,setTheme]     = useState("dark");

  const THEMES = {dark:"#060710",midnight:"#02040e",forest:"#040e06",sunset:"#0e0604"};

  function newChat(){
    const id=uid();
    setConvos(c=>({...c,[id]:{id,title:`محادثة ${Object.keys(c).length+1}`,mode,messages:[],created:new Date().toLocaleString("ar-SA")}}));
    setActiveConvo(id);
  }

  function logout(){setUser(null);setConvos({});setActiveConvo(null);}

  // Show splash on every load
  if(splash) return <SplashScreen onDone={()=>setSplash(false)}/>;
  if(!user)  return <><GS/><AuthScreen onAuth={u=>setUser(u)}/></>;

  const curMode = MODES.find(m=>m.id===mode)||MODES[0];

  return(
    <div style={{height:"100vh",display:"flex",flexDirection:"column",background:THEMES[theme]||"#060710",overflow:"hidden",direction:"rtl"}}>
      <GS/>
      <div style={{position:"fixed",inset:0,background:"radial-gradient(ellipse at 18% 18%,#3d5aff0a,transparent 50%),radial-gradient(ellipse at 82% 82%,#7b3dff07,transparent 48%)",pointerEvents:"none",zIndex:0}}/>
      <div style={{position:"fixed",inset:0,backgroundImage:"radial-gradient(circle,#ffffff03 1px,transparent 1px)",backgroundSize:"24px 24px",pointerEvents:"none",zIndex:0}}/>

      {/* ── NAV ── */}
      <nav style={{position:"relative",zIndex:20,background:"rgba(6,7,16,.92)",backdropFilter:"blur(22px)",borderBottom:"1px solid #0e1024",height:52,display:"flex",alignItems:"center",padding:"0 14px",flexShrink:0,gap:0}}>

        {/* Brand */}
        <div style={{display:"flex",alignItems:"center",gap:8,marginLeft:10,flexShrink:0}}>
          <div style={{width:30,height:30,borderRadius:8,background:"linear-gradient(135deg,#3d5aff,#7b3dff)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>🧠</div>
          <span style={{fontFamily:"'Exo 2',sans-serif",fontWeight:900,fontSize:16,background:"linear-gradient(135deg,#3d5aff,#a08fff)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text",whiteSpace:"nowrap"}}>{APP}</span>
        </div>

        {/* Mode tabs */}
        <div style={{flex:1,display:"flex",justifyContent:"center",overflowX:"auto",gap:1}}>
          {MODES.map(m=>(
            <button key={m.id} onClick={()=>setMode(m.id)} className={`nav-item${mode===m.id?" on":""}`} style={{padding:"6px 9px",borderRadius:7,border:"none",background:mode===m.id?"#10132a":"transparent",color:mode===m.id?m.color:"#2a2f4a",cursor:"pointer",fontSize:12,display:"flex",alignItems:"center",gap:4,whiteSpace:"nowrap",flexShrink:0}}>
              <span style={{fontSize:13}}>{m.icon}</span>{m.label}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div style={{display:"flex",gap:6,alignItems:"center",flexShrink:0}}>
          <button onClick={()=>setShowSettings(true)} className="hov-btn" style={{padding:"6px 11px",borderRadius:8,border:"1px solid #181b38",background:"#0c0e1e",color:"#3a3f5a",cursor:"pointer",fontSize:12,display:"flex",alignItems:"center",gap:4,transition:"all .2s"}}>⚙️ إعدادات</button>
          <button onClick={logout} style={{padding:"6px 9px",borderRadius:8,border:"1px solid #181b38",background:"transparent",color:"#2a2f4a",cursor:"pointer",fontSize:12,transition:"all .2s"}} className="hov-btn">خروج</button>
          <div style={{width:30,height:30,borderRadius:8,background:"linear-gradient(135deg,#181b38,#0c0e1e)",border:"1px solid #1e2240",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15}}>{user.avatar}</div>
        </div>
      </nav>

      {/* ── BODY ── */}
      <div style={{flex:1,overflow:"hidden",display:"flex",position:"relative",zIndex:1}}>

        {/* Sidebar */}
        <Sidebar user={user} mode={mode} setMode={setMode} convos={convos} activeConvo={activeConvo} setActiveConvo={setActiveConvo} onNew={newChat} open={sidebar}/>

        {/* Chat area */}
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>

          {/* Sub-header */}
          <div style={{background:"rgba(6,7,16,.88)",backdropFilter:"blur(14px)",borderBottom:"1px solid #0e1024",padding:"9px 16px",display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
            <button onClick={()=>setSidebar(v=>!v)} style={{width:30,height:30,borderRadius:7,border:"1px solid #181b38",background:"#0c0e1e",color:"#3a3f5a",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,transition:"all .2s"}} className="hov-btn">☰</button>
            <span style={{fontSize:16}}>{curMode.icon}</span>
            <span style={{color:"#c0c4e0",fontWeight:600,fontSize:14}}>وضع {curMode.label}</span>
            <span style={{color:"#1c1f3a",fontSize:12}}>—</span>
            <span style={{fontSize:13}}>{PERSONAS.find(p=>p.id===persona)?.av||"🤖"}</span>
            <span style={{color:"#2a2f4a",fontSize:12}}>{persona==="custom"?(customPersona.name||"مخصص"):PERSONAS.find(p=>p.id===persona)?.name}</span>
            <div style={{flex:1}}/>
            <div style={{width:7,height:7,borderRadius:"50%",background:"#22c55e",animation:"pulse 2s infinite",flexShrink:0}}/>
            <span style={{color:"#22c55e",fontSize:11,flexShrink:0}}>نشط</span>
          </div>

          <ChatView user={user} persona={persona} customPersona={customPersona} mode={mode} convos={convos} setConvos={setConvos} activeConvo={activeConvo} setActiveConvo={setActiveConvo} onNewChat={newChat}/>
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings&&(
        <Settings user={user} setUser={setUser} persona={persona} setPersona={setPersona} customPersona={customPersona} setCustomPersona={setCustomPersona} theme={theme} setTheme={setTheme} onClose={()=>setShowSettings(false)}/>
      )}
    </div>
  );
}
