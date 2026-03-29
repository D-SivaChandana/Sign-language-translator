"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { SignToTextSkeleton } from "@/components/SkeletonUI";

/* ═══════════════════════════════════════════════════
   LANGUAGE CONFIG
═══════════════════════════════════════════════════ */
interface Language { code:string; label:string; flag:string; isEnglish:boolean; googleCode:string; }
const LANGUAGES: Language[] = [
  { code:"en-US", label:"English",   flag:"🇺🇸", isEnglish:true,  googleCode:"en" },
  { code:"hi-IN", label:"Hindi",     flag:"🇮🇳", isEnglish:false, googleCode:"hi" },
  { code:"ta-IN", label:"Tamil",     flag:"🇮🇳", isEnglish:false, googleCode:"ta" },
  { code:"te-IN", label:"Telugu",    flag:"🇮🇳", isEnglish:false, googleCode:"te" },
  { code:"ml-IN", label:"Malayalam", flag:"🇮🇳", isEnglish:false, googleCode:"ml" },
];

async function translateFromEnglish(text:string,toLang:Language):Promise<string>{
  if(toLang.isEnglish||!text.trim())return text;
  try{
    const data=await(await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${toLang.googleCode}`)).json();
    const out:string=data?.responseData?.translatedText??"";
    return out&&out.toLowerCase()!==text.toLowerCase()?out:text;
  }catch{return text;}
}

/* ═══════════════════════════════════════════════════
   TYPES
═══════════════════════════════════════════════════ */
interface LM{x:number;y:number;z:number;}
interface Prediction{letter:string;confidence:number;}
type CameraState="idle"|"requesting"|"active"|"error";

/* ═══════════════════════════════════════════════════
   MEDIAPIPE LANDMARK INDICES — UNCHANGED
═══════════════════════════════════════════════════ */
const W=0,T4=4,T1=1;
const I0=5,I1=6,I3=8,M0=9,M1=10,M3=12,R0=13,R1=14,R3=16,P0=17,P1=18,P3=20;

const d3=(a:LM,b:LM)=>Math.sqrt((a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2);
function normalize(raw:LM[]):LM[]{const ref=raw[W],scale=d3(raw[W],raw[M0])||1;return raw.map(p=>({x:(p.x-ref.x)/scale,y:(p.y-ref.y)/scale,z:(p.z-ref.z)/scale}));}
const up  =(lm:LM[],tip:number,pip:number)=>lm[tip].y<lm[pip].y-0.05;
const down=(lm:LM[],tip:number,mcp:number)=>lm[tip].y>lm[mcp].y-0.02;
const tipD=(lm:LM[],a:number,b:number)=>d3(lm[a],lm[b]);

/* ═══════════════════════════════════════════════════
   ASL CLASSIFIER — UNCHANGED
═══════════════════════════════════════════════════ */
function classify(raw:LM[]):Prediction|null{
  if(!raw||raw.length<21)return null;
  const lm=normalize(raw);
  const iE=up(lm,I3,I1),iC=down(lm,I3,I0),mE=up(lm,M3,M1),mC=down(lm,M3,M0);
  const rE=up(lm,R3,R1),rC=down(lm,R3,R0),pE=up(lm,P3,P1),pC=down(lm,P3,P0);
  const allCurl=iC&&mC&&rC&&pC,allExt=iE&&mE&&rE&&pE;
  const tTip=lm[T4],tMcp=lm[T1],iTip=lm[I3],mTip=lm[M3],rTip=lm[R3];
  const tUp=tTip.y<tMcp.y-0.18,tDown=tTip.y>tMcp.y+0.18;
  if(allCurl&&!tUp&&!tDown&&tipD(lm,T4,I0)>0.14)return{letter:"A",confidence:0.88};
  if(allExt&&Math.abs(iTip.x-mTip.x)<0.18&&Math.abs(mTip.x-rTip.x)<0.18&&tTip.x<lm[I0].x+0.08)return{letter:"B",confidence:0.90};
  {const iM=!iE&&!iC,mM=!mE&&!mC,rM=!rE&&!rC,pM=!pE&&!pC,td=tipD(lm,T4,I3);if(iM&&mM&&rM&&pM&&td>0.25&&td<0.70)return{letter:"C",confidence:0.82};}
  if(iE&&mC&&rC&&pC&&tipD(lm,T4,M3)<0.28)return{letter:"D",confidence:0.85};
  if(tipD(lm,I3,T4)<0.30&&tipD(lm,M3,T4)<0.32&&tipD(lm,R3,T4)<0.36&&tipD(lm,P3,T4)<0.42)return{letter:"E",confidence:0.84};
  if(!iE&&mE&&rE&&pE&&tipD(lm,T4,I3)<0.22)return{letter:"F",confidence:0.85};
  if(!iE&&!mE&&!rE&&pE&&iC&&mC&&rC)return{letter:"I",confidence:0.91};
  if(iE&&!mE&&!rE&&!pE&&mC&&rC&&pC&&tTip.x<lm[I0].x-0.10)return{letter:"L",confidence:0.91};
  if(!iE&&!mE&&!rE&&!pE&&!iC&&tipD(lm,T4,I3)<0.22)return{letter:"O",confidence:0.83};
  if(iE&&mE&&!rE&&!pE&&rC&&pC&&Math.abs(iTip.x-mTip.x)<0.13)return{letter:"U",confidence:0.87};
  if(iE&&mE&&!rE&&!pE&&rC&&pC&&Math.abs(iTip.x-mTip.x)>=0.13)return{letter:"V",confidence:0.87};
  if(iE&&mE&&rE&&!pE&&pC)return{letter:"W",confidence:0.85};
  if(!iE&&!mE&&!rE&&pE&&iC&&mC&&rC&&tTip.x<lm[I0].x-0.05)return{letter:"Y",confidence:0.89};
  return null;
}

/* ═══════════════════════════════════════════════════
   DRAW SKELETON — UNCHANGED
═══════════════════════════════════════════════════ */
const SEGS:[number,number][]=[
  [0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],
  [0,9],[9,10],[10,11],[11,12],[0,13],[13,14],[14,15],[15,16],
  [0,17],[17,18],[18,19],[19,20],[5,9],[9,13],[13,17],
];
const TIPS=new Set([4,8,12,16,20]);
function drawSkeleton(ctx:CanvasRenderingContext2D,lm:LM[],w:number,h:number,hit:boolean){
  const col=hit?"#e8440a":"#1a6bff",glow=hit?"rgba(232,68,10,0.5)":"rgba(26,107,255,0.4)";
  ctx.clearRect(0,0,w,h);ctx.shadowColor=glow;ctx.shadowBlur=10;ctx.lineWidth=2.5;ctx.strokeStyle=col;
  for(const[a,b]of SEGS){ctx.beginPath();ctx.moveTo(lm[a].x*w,lm[a].y*h);ctx.lineTo(lm[b].x*w,lm[b].y*h);ctx.stroke();}
  ctx.shadowBlur=16;
  for(let i=0;i<21;i++){const t=TIPS.has(i);ctx.beginPath();ctx.arc(lm[i].x*w,lm[i].y*h,t?5.5:3.5,0,Math.PI*2);ctx.fillStyle=t?"#fff":col;ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.fill();ctx.stroke();}
  ctx.shadowBlur=0;
}

/* ═══════════════════════════════════════════════════
   LANGUAGE DROPDOWN
═══════════════════════════════════════════════════ */
function LanguageDropdown({selected,onChange}:{selected:Language;onChange:(l:Language)=>void}){
  const[open,setOpen]=useState(false);const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{const h=(e:MouseEvent)=>{if(ref.current&&!ref.current.contains(e.target as Node))setOpen(false);};document.addEventListener("mousedown",h);return()=>document.removeEventListener("mousedown",h);},[]);
  return(
    <div ref={ref} style={{position:"relative",display:"inline-block"}}>
      <button onClick={()=>setOpen(o=>!o)} style={{display:"inline-flex",alignItems:"center",gap:"0.4rem",padding:"0.5rem 1rem",borderRadius:"100px",background:"rgba(10,10,15,0.04)",border:"1.5px solid rgba(10,10,15,0.1)",color:"#0a0a0f",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontSize:"0.82rem",fontWeight:500,whiteSpace:"nowrap",transition:"border-color .2s,background .2s"}}
        onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.background="rgba(10,10,15,0.08)";}}
        onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background="rgba(10,10,15,0.04)";}}>
        <span style={{fontSize:"1rem"}}>{selected.flag}</span><span>{selected.label}</span>
        <svg width="9" height="9" viewBox="0 0 10 10" fill="none" style={{opacity:.45,transform:open?"rotate(180deg)":"none",transition:"transform .2s",flexShrink:0}}>
          <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      {open&&(<div style={{position:"absolute",top:"calc(100% + 6px)",right:0,background:"#fff",border:"1px solid rgba(10,10,15,0.09)",borderRadius:"16px",padding:"5px",minWidth:"158px",boxShadow:"0 16px 40px rgba(10,10,15,0.12)",zIndex:300}}>
        {LANGUAGES.map(lang=>(<button key={lang.code} onClick={()=>{onChange(lang);setOpen(false);}}
          style={{display:"flex",alignItems:"center",gap:"0.55rem",width:"100%",padding:"0.5rem 0.75rem",borderRadius:"10px",border:"none",cursor:"pointer",background:selected.code===lang.code?"rgba(26,107,255,0.07)":"transparent",color:selected.code===lang.code?"#1a6bff":"#0a0a0f",fontFamily:"'DM Sans',sans-serif",fontSize:"0.85rem",fontWeight:500,transition:"background .12s"}}
          onMouseEnter={e=>{if(selected.code!==lang.code)(e.currentTarget as HTMLElement).style.background="rgba(10,10,15,0.04)";}}
          onMouseLeave={e=>{if(selected.code!==lang.code)(e.currentTarget as HTMLElement).style.background="transparent";}}>
          <span style={{fontSize:"1rem"}}>{lang.flag}</span><span style={{flex:1}}>{lang.label}</span>
          {selected.code===lang.code&&(<svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="#1a6bff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>)}
        </button>))}
      </div>)}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   PAGE — skeleton shown for 900ms then real UI
═══════════════════════════════════════════════════ */
export default function SignToTextPage(){
  /* ── Skeleton loading ── */
  const[isLoading,setIsLoading]=useState(true);
  useEffect(()=>{const t=setTimeout(()=>setIsLoading(false),900);return()=>clearTimeout(t);},[]);
  if(isLoading)return<SignToTextSkeleton/>;
  return<SignToTextPageInner/>;
}

function SignToTextPageInner(){
  const videoRef =useRef<HTMLVideoElement>(null);
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const streamRef=useRef<MediaStream|null>(null);
  const handsRef =useRef<any>(null);
  const camUtRef =useRef<any>(null);
  const lockRef  =useRef(false);
  const lastRef  =useRef<string|null>(null);
  const idRef    =useRef(0);

  const[camState, setCamState]=useState<CameraState>("idle");
  const[errMsg,   setErrMsg  ]=useState("");
  const[mpReady,  setMpReady ]=useState(false);
  const[handSeen, setHandSeen]=useState(false);
  const[current,  setCurrent ]=useState<Prediction|null>(null);
  const[history,  setHistory ]=useState<{id:number;letter:string;conf:number;ts:Date;translated?:string}[]>([]);
  const[word,     setWord    ]=useState("");
  const[sentence, setSentence]=useState("");
  const[selectedLang,     setSelectedLang    ]=useState<Language>(LANGUAGES[0]);
  const[translatedLatest, setTranslatedLatest]=useState<string|null>(null);
  const[isTranslating,    setIsTranslating   ]=useState(false);
  const[isSpeaking,       setIsSpeaking      ]=useState(false);

  useEffect(()=>{
    const inject=(src:string)=>new Promise<void>((res,rej)=>{
      if(document.querySelector(`script[src="${src}"]`)){res();return;}
      const s=document.createElement("script");s.src=src;s.crossOrigin="anonymous";s.onload=()=>res();s.onerror=()=>rej();document.head.appendChild(s);
    });
    (async()=>{try{await inject("https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/hands.js");await inject("https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils@0.3.1640029074/camera_utils.js");setMpReady(true);}catch{setErrMsg("Failed to load MediaPipe. Check your internet connection.");}})();
  },[]);

  const onResults=useCallback((res:any)=>{
    const canvas=canvasRef.current,video=videoRef.current;if(!canvas||!video)return;
    const ctx=canvas.getContext("2d");if(!ctx)return;
    canvas.width=video.videoWidth||640;canvas.height=video.videoHeight||480;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const hasHand=res.multiHandLandmarks?.length>0;setHandSeen(hasHand);
    if(!hasHand){lastRef.current=null;setCurrent(null);return;}
    const raw:LM[]=res.multiHandLandmarks[0];const pred=classify(raw);setCurrent(pred);
    drawSkeleton(ctx,raw,canvas.width,canvas.height,!!pred);
    if(pred&&pred.letter!==lastRef.current&&!lockRef.current){
      lastRef.current=pred.letter;lockRef.current=true;
      const lang=selectedLang;
      const entry={id:++idRef.current,letter:pred.letter,conf:pred.confidence,ts:new Date()};
      setHistory(h=>[entry,...h].slice(0,40));setTranslatedLatest(null);
      if(!lang.isEnglish){
        setIsTranslating(true);
        translateFromEnglish(pred.letter,lang).then(translated=>{
          setIsTranslating(false);
          const t=translated!==pred.letter?translated:null;setTranslatedLatest(t);
          setHistory(h=>h.map(e=>e.id===entry.id?{...e,translated:t??undefined}:e));
        });
      }
      setTimeout(()=>{lockRef.current=false;},1500);
    }
    if(!pred)lastRef.current=null;
  },[selectedLang]);

  const startCamera=async()=>{
    if(!mpReady)return;setCamState("requesting");setErrMsg("");
    try{
      const stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280},height:{ideal:720},facingMode:"user"},audio:false});
      streamRef.current=stream;const v=videoRef.current!;v.srcObject=stream;await v.play();
      const w:any=window;
      const hands=new w.Hands({locateFile:(f:string)=>`https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/${f}`});
      hands.setOptions({maxNumHands:1,modelComplexity:1,minDetectionConfidence:0.72,minTrackingConfidence:0.65});
      hands.onResults(onResults);handsRef.current=hands;
      const cam=new w.Camera(v,{onFrame:async()=>{await hands.send({image:v});},width:1280,height:720});
      cam.start();camUtRef.current=cam;setCamState("active");
    }catch(e:any){
      const msg=e?.message??"";setErrMsg(msg.includes("denied")?"Camera permission denied.":`Error: ${msg}`);setCamState("error");
    }
  };

  const stopCamera=useCallback(()=>{
    camUtRef.current?.stop();streamRef.current?.getTracks().forEach(t=>t.stop());handsRef.current?.close();
    streamRef.current=camUtRef.current=handsRef.current=null;
    if(videoRef.current)videoRef.current.srcObject=null;
    const c=canvasRef.current;if(c)c.getContext("2d")?.clearRect(0,0,c.width,c.height);
    setCamState("idle");setHandSeen(false);setCurrent(null);
  },[]);

  useEffect(()=>()=>stopCamera(),[stopCamera]);
  useEffect(()=>{if(handsRef.current)handsRef.current.onResults(onResults);},[onResults]);

  const addLetter=(l:string)=>setWord(w=>w+l);
  const backspace =()=>setWord(w=>w.slice(0,-1));
  const addSpace  =()=>{if(!word.trim())return;setSentence(s=>(s+(s?" ":"")+word).trim());setWord("");};
  const clearAll  =()=>{setWord("");setSentence("");};

  const speakText=useCallback((text:string,lang:Language)=>{
    if(!text||typeof window==="undefined")return;
    window.speechSynthesis?.cancel();
    const utt=new SpeechSynthesisUtterance(text);utt.lang=lang.code;
    const voices=window.speechSynthesis.getVoices();
    const match=voices.find(v=>v.lang===lang.code)??voices.find(v=>v.lang.startsWith(lang.googleCode))??undefined;
    if(match)utt.voice=match;
    utt.onstart=()=>setIsSpeaking(true);utt.onend=()=>setIsSpeaking(false);utt.onerror=()=>setIsSpeaking(false);
    window.speechSynthesis.speak(utt);
  },[]);

  const speakLatest=useCallback(()=>{
    if(!current)return;speakText(!selectedLang.isEnglish&&translatedLatest?translatedLatest:current.letter,selectedLang);
  },[current,selectedLang,translatedLatest,speakText]);

  const speakFull=useCallback(()=>{
    const full=(sentence+(word?" "+word:"")).trim();if(!full)return;
    if(!selectedLang.isEnglish){translateFromEnglish(full,selectedLang).then(t=>speakText(t,selectedLang));}
    else speakText(full,selectedLang);
  },[sentence,word,selectedLang,speakText]);

  const pct=(c:number)=>Math.round(c*100);

  return(
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
        html,body{height:100%;overflow:hidden;}
        body{font-family:'DM Sans',sans-serif;background:#f5f3ee;color:#0a0a0f;}
        @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideR{from{opacity:0;transform:translateX(10px)}to{opacity:1;transform:translateX(0)}}
        @keyframes blink {0%,100%{opacity:1}50%{opacity:.2}}
        @keyframes cursor{0%,100%{opacity:1}49%{opacity:1}50%{opacity:0}99%{opacity:0}}
        @keyframes spin  {to{transform:rotate(360deg)}}
        .fade-in{animation:fadeIn .4s ease both;}.slide-r{animation:slideR .3s ease both;}
        .spin-icon{animation:spin .9s linear infinite;display:inline-block;}
        .rec-dot{animation:blink 1.2s ease-in-out infinite;}.cur-blink{animation:cursor 1s step-end infinite;}
        .btn-orange{background:#e8440a;color:#fff;font-family:'Syne',sans-serif;font-weight:700;font-size:.8rem;letter-spacing:.06em;text-transform:uppercase;border:none;cursor:pointer;padding:.7rem 1.6rem;border-radius:100px;white-space:nowrap;transition:transform .18s cubic-bezier(.34,1.56,.64,1),box-shadow .18s;}
        .btn-orange:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 10px 22px rgba(232,68,10,.3);}
        .btn-orange:disabled{opacity:.38;cursor:not-allowed;}
        .btn-blue{background:#1a6bff;color:#fff;font-family:'Syne',sans-serif;font-weight:700;font-size:.8rem;letter-spacing:.06em;text-transform:uppercase;border:none;cursor:pointer;padding:.7rem 1.6rem;border-radius:100px;white-space:nowrap;transition:transform .18s cubic-bezier(.34,1.56,.64,1),box-shadow .18s;}
        .btn-blue:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 10px 22px rgba(26,107,255,.3);}
        .btn-blue:disabled{opacity:.38;cursor:not-allowed;}
        .btn-ghost{background:transparent;color:#8a8680;font-family:'Syne',sans-serif;font-weight:700;font-size:.76rem;letter-spacing:.05em;text-transform:uppercase;border:1px solid rgba(10,10,15,.12);cursor:pointer;padding:.65rem 1.2rem;border-radius:100px;white-space:nowrap;transition:color .15s,border-color .15s,transform .15s;}
        .btn-ghost:hover{color:#0a0a0f;border-color:rgba(10,10,15,.28);transform:translateY(-1px);}
        .btn-sm{background:#fff;color:#0a0a0f;font-family:'Syne',sans-serif;font-weight:700;font-size:.72rem;letter-spacing:.04em;text-transform:uppercase;border:1px solid rgba(10,10,15,.1);cursor:pointer;padding:.65rem 1.1rem;border-radius:8px;white-space:nowrap;transition:background .15s,border-color .15s;flex-shrink:0;}
        .btn-sm:hover:not(:disabled){background:#f0ede8;border-color:rgba(10,10,15,.2);}
        .btn-sm:disabled{opacity:.35;cursor:not-allowed;}
        .conf-bar{height:3px;border-radius:2px;background:linear-gradient(to right,#1a6bff,#06d6a0);transition:width .4s ease;}
        ::-webkit-scrollbar{width:4px;}::-webkit-scrollbar-track{background:transparent;}::-webkit-scrollbar-thumb{background:rgba(10,10,15,.1);border-radius:2px;}
      `}</style>

      <nav style={{backdropFilter:"blur(12px)",WebkitBackdropFilter:"blur(12px)"}} className="fixed top-0 inset-x-0 z-50 h-14 flex items-center justify-between px-6 md:px-10 bg-[#f5f3ee]/90 border-b border-black/[0.07]">
        <a href="/" style={{fontFamily:"'Syne',sans-serif",fontWeight:800,letterSpacing:"-0.02em"}} className="flex items-center gap-2 text-[#0a0a0f] no-underline text-[0.95rem]">
          <span className="w-2 h-2 rounded-full bg-[#e8440a] inline-block"/>SignBridge
        </a>
        <div className="flex items-center gap-2">
          <a href="/text-to-sign" className="text-[#8a8680] no-underline text-xs font-medium px-3 py-1.5 rounded-full border border-black/10 hover:text-[#0a0a0f] hover:border-black/25 transition-colors hidden sm:block">Text → Sign</a>
          <span style={{background:"rgba(26,107,255,0.08)",fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:"0.68rem",letterSpacing:"0.1em"}} className="text-[#1a6bff] uppercase px-3 py-1 rounded-full border border-[#1a6bff]/20">Sign → Text</span>
        </div>
      </nav>

      <div style={{height:"100dvh",paddingTop:"3.5rem",display:"flex",flexDirection:"column"}}>
        <div style={{flex:1,display:"flex",flexDirection:"row",gap:"12px",padding:"12px",minHeight:0,overflow:"hidden"}}>

          {/* ── LEFT 50%: camera ── */}
          <div style={{width:"50%",flexShrink:0,display:"flex",flexDirection:"column",gap:"10px",minHeight:0}}>
            <div style={{flex:1,position:"relative",background:"#0a0a0f",borderRadius:"20px",overflow:"hidden",border:"1px solid rgba(10,10,15,0.08)",minHeight:0}}>
              <video ref={videoRef} autoPlay playsInline muted style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",transform:"scaleX(-1)",display:camState==="active"?"block":"none"}}/>
              <canvas ref={canvasRef} style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",transform:"scaleX(-1)",pointerEvents:"none",display:camState==="active"?"block":"none"}}/>
              {camState==="idle"&&(<div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:"12px"}}>
                <div style={{width:64,height:64,borderRadius:16,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.8rem",background:"rgba(26,107,255,0.08)",border:"1px solid rgba(26,107,255,0.18)"}}>📷</div>
                <p style={{fontFamily:"'Syne',sans-serif",fontWeight:700,color:"rgba(255,255,255,0.7)",fontSize:"0.95rem"}}>{mpReady?"Camera Off":"Loading MediaPipe…"}</p>
                {!mpReady&&(<div style={{display:"flex",gap:6}}>{[0,1,2].map(i=>(<span key={i} style={{width:8,height:8,borderRadius:"50%",background:"#1a6bff",animation:`blink 1s ease-in-out infinite`,animationDelay:`${i*0.18}s`}}/>))}</div>)}
              </div>)}
              {camState==="requesting"&&(<div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>{[0,1,2].map(i=>(<span key={i} style={{width:10,height:10,borderRadius:"50%",background:"#1a6bff",animation:`blink 1s ease-in-out infinite`,animationDelay:`${i*0.18}s`}}/>))}</div>)}
              {camState==="error"&&(<div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:10,padding:"0 24px",textAlign:"center"}}><span style={{fontSize:"2.5rem"}}>⚠️</span><p style={{fontFamily:"'Syne',sans-serif",fontWeight:700,color:"white",fontSize:"0.9rem"}}>{errMsg}</p></div>)}
              {camState==="active"&&(<>
                {(["top-2 left-2","top-2 right-2","bottom-2 left-2","bottom-2 right-2"]as const).map((pos,i)=>(
                  <div key={i} className={`absolute ${pos}`} style={{width:22,height:22,pointerEvents:"none",borderTop:i<2?`1.5px solid ${handSeen?"#e8440a":"rgba(26,107,255,.45)"}`:"none",borderBottom:i>=2?`1.5px solid ${handSeen?"#e8440a":"rgba(26,107,255,.45)"}`:"none",borderLeft:i%2===0?`1.5px solid ${handSeen?"#e8440a":"rgba(26,107,255,.45)"}`:"none",borderRight:i%2===1?`1.5px solid ${handSeen?"#e8440a":"rgba(26,107,255,.45)"}`:"none",borderRadius:["5px 0 0 0","0 5px 0 0","0 0 0 5px","0 0 5px 0"][i],transition:"border-color .3s"}}/>
                ))}
                <div style={{position:"absolute",top:10,left:10,display:"flex",alignItems:"center",gap:6,background:"rgba(0,0,0,0.5)",backdropFilter:"blur(6px)",padding:"3px 10px",borderRadius:100}}>
                  <span className="rec-dot" style={{width:6,height:6,borderRadius:"50%",background:"#ef4444",display:"inline-block"}}/>
                  <span style={{color:"white",fontSize:"0.6rem",fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase"}}>Live</span>
                </div>
                <div style={{position:"absolute",top:10,right:10,display:"flex",alignItems:"center",gap:5,backdropFilter:"blur(6px)",padding:"3px 10px",borderRadius:100,background:handSeen?"rgba(232,68,10,.12)":"rgba(0,0,0,.3)",border:handSeen?"1px solid rgba(232,68,10,.4)":"1px solid rgba(255,255,255,.1)",transition:"all .3s"}}>
                  <span style={{width:6,height:6,borderRadius:"50%",background:handSeen?"#e8440a":"rgba(255,255,255,.25)",transition:"background .3s"}}/>
                  <span style={{fontSize:"0.6rem",fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",color:handSeen?"#e8440a":"rgba(255,255,255,.3)",transition:"color .3s"}}>{handSeen?"Hand":"No Hand"}</span>
                </div>
                {current&&(<div key={current.letter} className="slide-r" style={{position:"absolute",bottom:12,left:12,display:"flex",alignItems:"center",gap:10,backdropFilter:"blur(8px)",padding:"8px 14px",borderRadius:14,background:"rgba(232,68,10,.14)",border:"1px solid rgba(232,68,10,.32)"}}>
                  <span style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:"2rem",color:"#e8440a",lineHeight:1}}>{current.letter}</span>
                  <div><p style={{color:"white",fontSize:"0.65rem",fontWeight:600}}>ASL</p><p style={{color:"rgba(255,255,255,0.45)",fontSize:"0.6rem"}}>{pct(current.confidence)}%</p></div>
                </div>)}
                {!current&&handSeen&&(<div style={{position:"absolute",bottom:12,left:12,display:"flex",alignItems:"center",gap:6,backdropFilter:"blur(8px)",padding:"8px 14px",borderRadius:14,background:"rgba(26,107,255,.09)",border:"1px solid rgba(26,107,255,.22)"}}>
                  {[0,1,2].map(i=>(<span key={i} style={{width:5,height:5,borderRadius:"50%",background:"#1a6bff",animation:`blink .9s ease-in-out infinite`,animationDelay:`${i*.2}s`}}/>))}
                  <p style={{color:"#1a6bff",fontSize:"0.72rem",marginLeft:2}}>Reading…</p>
                </div>)}
              </>)}
            </div>
            <div style={{display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
              {camState!=="active"?(<button className="btn-orange" onClick={startCamera} disabled={camState==="requesting"||!mpReady}>{camState==="requesting"?"Starting…":!mpReady?"Loading…":"Start Camera →"}</button>):(<button className="btn-ghost" onClick={stopCamera}>■ Stop Camera</button>)}
              {camState==="active"&&(<p style={{color:"#8a8680",fontSize:"0.72rem",fontWeight:400}}>Signs detected automatically</p>)}
            </div>
            <div style={{background:"white",borderRadius:14,border:"1px solid rgba(10,10,15,0.07)",padding:"10px 14px",display:"flex",alignItems:"center",gap:6,flexWrap:"wrap",flexShrink:0}}>
              <span style={{fontSize:"0.65rem",fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",color:"#8a8680",marginRight:4}}>Signs</span>
              {["A","B","C","D","E","F","I","L","O","U","V","W","Y"].map(l=>(<span key={l} style={{width:26,height:26,display:"flex",alignItems:"center",justifyContent:"center",borderRadius:7,fontSize:"0.72rem",fontWeight:700,fontFamily:"'Syne',sans-serif",background:current?.letter===l?"#e8440a":"rgba(10,10,15,0.05)",color:current?.letter===l?"#fff":"#0a0a0f",transition:"all .2s"}}>{l}</span>))}
            </div>
          </div>

          {/* ── RIGHT 50%: output panel ── */}
          <div style={{width:"50%",display:"flex",flexDirection:"column",gap:"10px",minHeight:0}}>

            {/* Detection + translation card */}
            <div style={{background:"white",borderRadius:20,border:"1px solid rgba(10,10,15,0.07)",boxShadow:"0 1px 4px rgba(10,10,15,0.04)",padding:"20px",flexShrink:0}} className="fade-in">
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
                <div>
                  <p style={{fontSize:"0.65rem",fontWeight:700,letterSpacing:"0.12em",textTransform:"uppercase",color:"#8a8680"}}>Detected Sign</p>
                  {!selectedLang.isEnglish&&(<p style={{fontSize:"0.68rem",color:"#1a6bff",marginTop:2}}>+ Translating to {selectedLang.label}</p>)}
                </div>
                <LanguageDropdown selected={selectedLang} onChange={lang=>{setSelectedLang(lang);setTranslatedLatest(null);}}/>
              </div>

              {current?(
                <div key={current.letter} className="slide-r">
                  <div style={{display:"flex",gap:16,alignItems:"flex-start"}}>
                    <div style={{flexShrink:0,width:88,height:88,borderRadius:18,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(232,68,10,0.07)",border:"1.5px solid rgba(232,68,10,0.15)"}}>
                      <span style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:"3.2rem",color:"#e8440a",lineHeight:1}}>{current.letter}</span>
                    </div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{marginBottom:10}}>
                        <p style={{fontSize:"0.62rem",fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",color:"#8a8680",marginBottom:2}}>English (ASL)</p>
                        <p style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:"1.8rem",letterSpacing:"-0.02em",color:"#0a0a0f",lineHeight:1}}>{current.letter}</p>
                      </div>
                      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}>
                        <div style={{flex:1,height:4,borderRadius:2,background:"rgba(10,10,15,0.06)",overflow:"hidden"}}><div className="conf-bar" style={{width:`${pct(current.confidence)}%`}}/></div>
                        <span style={{fontSize:"0.68rem",color:"#8a8680",flexShrink:0,fontWeight:500}}>{pct(current.confidence)}% conf.</span>
                      </div>
                      <div style={{borderRadius:12,padding:"10px 14px",background:"rgba(26,107,255,0.05)",border:"1px solid rgba(26,107,255,0.15)",minHeight:52}}>
                        <p style={{fontSize:"0.62rem",fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",color:"#1a6bff",marginBottom:4}}>
                          {selectedLang.flag} {selectedLang.label}{selectedLang.isEnglish&&<span style={{opacity:0.5}}> (same)</span>}
                        </p>
                        {selectedLang.isEnglish?(<p style={{fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:"1.3rem",color:"#1a6bff",lineHeight:1}}>{current.letter}</p>)
                          :isTranslating?(<div style={{display:"flex",alignItems:"center",gap:6}}><span className="spin-icon" style={{color:"#1a6bff",fontSize:"0.85rem"}}>↻</span><span style={{fontSize:"0.8rem",color:"#1a6bff"}}>Translating…</span></div>)
                          :translatedLatest?(<p style={{fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:"1.3rem",color:"#1a6bff",lineHeight:1.2}}>{translatedLatest}</p>)
                          :(<p style={{fontSize:"0.8rem",color:"#c4bfb8",fontStyle:"italic"}}>—</p>)}
                      </div>
                    </div>
                  </div>
                  <div style={{display:"flex",gap:8,marginTop:14}}>
                    <button className="btn-blue" style={{flex:1}} onClick={()=>addLetter(current.letter)}>+ Add to Word</button>
                    <button className="btn-orange" onClick={speakLatest} disabled={isSpeaking} title={`Speak in ${selectedLang.label}`}>{isSpeaking?"⏸":"▶"} {selectedLang.isEnglish?"Speak":`Speak ${selectedLang.flag}`}</button>
                  </div>
                </div>
              ):(
                <div style={{display:"flex",alignItems:"center",gap:16,padding:"8px 0"}}>
                  <div style={{width:72,height:72,borderRadius:16,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"2rem",background:"rgba(10,10,15,0.04)",flexShrink:0}}>🤚</div>
                  <div>
                    <p style={{fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:"0.95rem",color:"#0a0a0f",marginBottom:4}}>{camState==="active"?"Waiting for a sign…":"Start camera to begin"}</p>
                    <p style={{fontSize:"0.78rem",color:"#c4bfb8",fontWeight:400}}>{camState==="active"?"Show your hand and hold a gesture":"Click Start Camera →"}</p>
                  </div>
                </div>
              )}
            </div>

            {/* History card */}
            <div style={{background:"white",borderRadius:20,border:"1px solid rgba(10,10,15,0.07)",boxShadow:"0 1px 4px rgba(10,10,15,0.04)",padding:16,flex:1,minHeight:0,display:"flex",flexDirection:"column",gap:10}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
                <p style={{fontSize:"0.65rem",fontWeight:700,letterSpacing:"0.12em",textTransform:"uppercase",color:"#8a8680"}}>
                  Detection History
                  {history.length>0&&(<span style={{marginLeft:6,padding:"1px 7px",borderRadius:100,fontSize:"0.6rem",background:"rgba(26,107,255,0.08)",color:"#1a6bff"}}>{history.length}</span>)}
                </p>
                {history.length>0&&(<button className="btn-ghost" style={{padding:"3px 10px",fontSize:"0.65rem"}} onClick={()=>setHistory([])}>Clear</button>)}
              </div>
              {history.length===0?(
                <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center"}}><p style={{color:"#c4bfb8",fontSize:"0.8rem",textAlign:"center"}}>No detections yet</p></div>
              ):(
                <div style={{flex:1,overflowY:"auto",display:"flex",flexDirection:"column",gap:6}}>
                  {history.map((h,i)=>(
                    <div key={h.id} onClick={()=>addLetter(h.letter)} title="Click to add to word"
                      style={{display:"flex",alignItems:"center",gap:12,padding:"10px 12px",borderRadius:14,border:"1px solid rgba(10,10,15,0.05)",cursor:"pointer",transition:"background .15s",opacity:Math.max(0.35,1-i*0.04)}}
                      onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.background="#faf9f6";}}
                      onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background="transparent";}}>
                      <div style={{width:36,height:36,borderRadius:10,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(232,68,10,0.07)"}}>
                        <span style={{fontFamily:"'Syne',sans-serif",fontWeight:800,color:"#e8440a",fontSize:"1.1rem"}}>{h.letter}</span>
                      </div>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
                          <span style={{fontSize:"0.82rem",fontWeight:600,color:"#0a0a0f"}}>{h.letter}</span>
                          {h.translated&&(<><span style={{color:"#c4bfb8",fontSize:"0.78rem"}}>→</span><span style={{fontSize:"0.82rem",fontWeight:600,color:"#1a6bff",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",maxWidth:140}}>{h.translated}</span></>)}
                        </div>
                        <div style={{height:3,borderRadius:2,background:"rgba(10,10,15,0.05)",overflow:"hidden"}}><div className="conf-bar" style={{width:`${pct(h.conf)}%`}}/></div>
                      </div>
                      <span style={{fontSize:"0.62rem",color:"#c4bfb8",flexShrink:0}}>{h.ts.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit",second:"2-digit"})}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom word builder */}
        <div style={{flexShrink:0,borderTop:"1px solid rgba(10,10,15,0.07)",background:"white",padding:"12px 16px",display:"flex",flexDirection:"row",alignItems:"center",gap:10}}>
          {sentence&&(<div style={{width:"100%",display:"flex",alignItems:"center",gap:8,padding:"8px 14px",borderRadius:12,background:"#faf9f6",border:"1px solid rgba(10,10,15,0.06)",marginBottom:8}}>
            <p style={{fontSize:"0.88rem",color:"#0a0a0f",flex:1,fontWeight:300,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{sentence}</p>
            <span style={{fontSize:"0.62rem",color:"#c4bfb8",flexShrink:0}}>sentence</span>
          </div>)}
          <div style={{flex:1,display:"flex",alignItems:"center",padding:"10px 16px",borderRadius:14,background:"#f5f3ee",border:"1px solid rgba(10,10,15,0.07)",minHeight:46,overflow:"hidden"}}>
            {word?(<p style={{fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:"1.5rem",letterSpacing:"-0.02em",color:"#0a0a0f",lineHeight:1}}>{word}<span className="cur-blink" style={{display:"inline-block",width:2,height:20,background:"#e8440a",marginLeft:2,verticalAlign:"middle"}}/></p>):(<p style={{fontSize:"0.88rem",color:"#c4bfb8",fontWeight:300}}>Build a word by adding letters…</p>)}
          </div>
          <div style={{display:"flex",alignItems:"center",gap:8,flexShrink:0}}>
            <button className="btn-sm" onClick={backspace} disabled={!word}>⌫ Back</button>
            <button className="btn-sm" onClick={addSpace}  disabled={!word}>Space ↵</button>
            <button className="btn-ghost" onClick={clearAll}>Clear</button>
            <button className="btn-orange" onClick={speakFull} disabled={!word&&!sentence}>▶ {selectedLang.isEnglish?"Speak":`Speak ${selectedLang.flag}`}</button>
          </div>
        </div>
      </div>
    </>
  );
}
