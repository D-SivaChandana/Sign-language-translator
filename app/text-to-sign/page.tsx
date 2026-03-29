"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { TextToSignSkeleton } from "@/components/SkeletonUI";

/* ─── ASL fingerspelling map ─────────────────────────────────── */
const ASL_FINGER_SPELL: Record<string, string> = {
  A:"✊", B:"🖐", C:"🤏", D:"👆", E:"🤜", F:"👌",
  G:"👉", H:"🤞", I:"🤙", J:"🤙", K:"✌️", L:"🤟",
  M:"✊", N:"✊", O:"👌", P:"👇", Q:"👇", R:"🤞",
  S:"✊", T:"✊", U:"✌️", V:"✌️", W:"🖖", X:"☝️",
  Y:"🤙", Z:"☝️"," ":"⬜",
};

interface Language { code:string; label:string; flag:string; isEnglish:boolean; googleCode:string; }
const LANGUAGES: Language[] = [
  { code:"en-US", label:"English",   flag:"🇺🇸", isEnglish:true,  googleCode:"en" },
  { code:"hi-IN", label:"Hindi",     flag:"🇮🇳", isEnglish:false, googleCode:"hi" },
  { code:"ta-IN", label:"Tamil",     flag:"🇮🇳", isEnglish:false, googleCode:"ta" },
  { code:"te-IN", label:"Telugu",    flag:"🇮🇳", isEnglish:false, googleCode:"te" },
  { code:"ml-IN", label:"Malayalam", flag:"🇮🇳", isEnglish:false, googleCode:"ml" },
];

async function translateToEnglish(text: string, fromLang: Language): Promise<string> {
  if (fromLang.isEnglish) return text;
  try {
    const url  = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${fromLang.googleCode}|en`;
    const res  = await fetch(url);
    const data = await res.json();
    const translated: string = data?.responseData?.translatedText ?? "";
    return translated && translated.toLowerCase() !== text.toLowerCase() ? translated : text;
  } catch { return text; }
}

interface SignToken { char: string; emoji: string; index: number; }
type MicState = "idle"|"listening"|"translating"|"processing"|"unsupported";

function parseToTokens(text: string): SignToken[] {
  return text.toUpperCase().split("").map((char, i) => ({
    char, emoji: ASL_FINGER_SPELL[char] ?? "❓", index: i,
  }));
}

function SignCard({ token, active }: { token: SignToken; active: boolean }) {
  if (token.char === " ") return <div className="w-4" />;
  return (
    <div style={{ transition:`opacity 0.25s ease ${token.index*28}ms, transform 0.3s cubic-bezier(0.34,1.56,0.64,1) ${token.index*28}ms` }}
         className={`relative flex flex-col items-center justify-between w-14 h-16 rounded-2xl border text-center select-none transition-colors duration-200 ${active?"bg-orange-50 border-orange-300 shadow-md shadow-orange-100":"bg-white border-gray-100 shadow-sm"}`}>
      <span className="text-2xl leading-none mt-2">{token.emoji}</span>
      <span className={`text-[10px] font-bold tracking-widest uppercase pb-1.5 ${active?"text-orange-500":"text-gray-300"}`}>{token.char}</span>
      {active && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-orange-400 border-2 border-white" />}
    </div>
  );
}

function AnimatedHand({ playing }: { playing: boolean }) {
  const [frame, setFrame] = useState(0);
  const frames = ["🤚","✋","🖐","👋","🤟","🤙","👌","✌️","🤞","☝️"];
  useEffect(() => {
    if (!playing) { setFrame(0); return; }
    const t = setInterval(() => setFrame(f => (f+1)%frames.length), 180);
    return () => clearInterval(t);
  }, [playing]);
  return (
    <div className="text-7xl select-none" style={{
      filter: playing?"drop-shadow(0 8px 24px rgba(232,68,10,0.25))":"none",
      transition:"filter 0.3s ease, transform 0.2s ease",
      transform: playing?"scale(1.08)":"scale(1)",
      animation: playing?"sway 1.2s ease-in-out infinite":"none",
    }}>{frames[frame]}</div>
  );
}

function LanguageDropdown({ selected, onChange, disabled }: { selected:Language; onChange:(l:Language)=>void; disabled?:boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  return (
    <div ref={ref} style={{ position:"relative", display:"inline-block" }}>
      <button onClick={() => !disabled && setOpen(o=>!o)} disabled={disabled} className="lang-btn" title="Select input language">
        <span style={{ fontSize:"1rem" }}>{selected.flag}</span>
        <span style={{ fontSize:"0.72rem", fontFamily:"'Syne',sans-serif", fontWeight:700, letterSpacing:"0.04em" }}>{selected.label}</span>
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" style={{ opacity:0.5, marginLeft:2, transform:open?"rotate(180deg)":"none", transition:"transform .2s" }}>
          <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      {open && (
        <div style={{ position:"absolute", top:"calc(100% + 6px)", right:0, background:"#fff", border:"1px solid rgba(10,10,15,0.1)", borderRadius:"16px", padding:"6px", minWidth:"160px", boxShadow:"0 16px 40px rgba(10,10,15,0.12)", zIndex:50 }}>
          {LANGUAGES.map(lang => (
            <button key={lang.code} onClick={() => { onChange(lang); setOpen(false); }}
              style={{ display:"flex", alignItems:"center", gap:"0.6rem", width:"100%", padding:"0.55rem 0.75rem", borderRadius:"10px", border:"none", cursor:"pointer", background:selected.code===lang.code?"rgba(26,107,255,0.07)":"transparent", color:selected.code===lang.code?"#1a6bff":"#0a0a0f", fontFamily:"'DM Sans',sans-serif", fontSize:"0.88rem", fontWeight:500, textAlign:"left", transition:"background .15s" }}
              onMouseEnter={e=>{ if(selected.code!==lang.code)(e.currentTarget as HTMLElement).style.background="rgba(10,10,15,0.04)"; }}
              onMouseLeave={e=>{ if(selected.code!==lang.code)(e.currentTarget as HTMLElement).style.background="transparent"; }}>
              <span style={{ fontSize:"1rem" }}>{lang.flag}</span>
              <span style={{ flex:1 }}>{lang.label}</span>
              {selected.code===lang.code && (
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M2 6l3 3 5-5" stroke="#1a6bff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function MicButton({ state, onToggle }: { state:MicState; onToggle:()=>void }) {
  const isListening   = state==="listening";
  const isUnsupported = state==="unsupported";
  const isBusy        = state==="translating"||state==="processing";
  const label = isListening?"Listening…":state==="translating"?"Translating…":state==="processing"?"Processing…":"Voice";
  return (
    <button onClick={onToggle} disabled={isUnsupported||isBusy} title={isUnsupported?"Not supported":isListening?"Stop":"Voice input"} className="mic-btn"
      style={{ background:isListening?"#1a6bff":isBusy?"rgba(26,107,255,0.12)":"rgba(26,107,255,0.08)", border:`1.5px solid ${isListening?"#1a6bff":"rgba(26,107,255,0.25)"}`, color:"#1a6bff", opacity:isUnsupported?0.35:1, cursor:isUnsupported||isBusy?"not-allowed":"pointer", position:"relative" }}>
      {isListening&&<span style={{ position:"absolute", inset:0, borderRadius:"100px", animation:"mic-pulse 1.4s ease-in-out infinite", background:"rgba(26,107,255,0.18)", pointerEvents:"none" }}/>}
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="9" y="2" width="6" height="11" rx="3"/>
        <path d="M5 10a7 7 0 0 0 14 0"/>
        <line x1="12" y1="19" x2="12" y2="22"/>
        <line x1="9" y1="22" x2="15" y2="22"/>
      </svg>
      <span style={{ fontSize:"0.72rem", fontFamily:"'Syne',sans-serif", fontWeight:700, letterSpacing:"0.05em", whiteSpace:"nowrap" }}>{label}</span>
    </button>
  );
}

export default function TextToSignPage() {
  /* ── Skeleton loading state ── */
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 900);
    return () => clearTimeout(t);
  }, []);
  if (isLoading) return <TextToSignSkeleton />;

  /* ── existing state ── */
  return <TextToSignPageInner />;
}

function TextToSignPageInner() {
  const [input,        setInput]       = useState("");
  const [tokens,       setTokens]      = useState<SignToken[]>([]);
  const [activeIdx,    setActiveIdx]   = useState(-1);
  const [playing,      setPlaying]     = useState(false);
  const [done,         setDone]        = useState(false);
  const [speed,        setSpeed]       = useState(500);
  const [micState,     setMicState]    = useState<MicState>("idle");
  const [interimText,  setInterimText] = useState("");
  const [selectedLang, setSelectedLang] = useState<Language>(LANGUAGES[0]);
  const [translatedFrom, setTranslatedFrom] = useState<{original:string;lang:string}|null>(null);

  const intervalRef    = useRef<ReturnType<typeof setInterval>|null>(null);
  const textareaRef    = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SR = (window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
    if (!SR) setMicState("unsupported");
  }, []);

  const stopPlayback = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setPlaying(false); setActiveIdx(-1);
  }, []);

  const runTranslate = useCallback((text: string) => {
    const trimmed = text.trim(); if (!trimmed) return;
    stopPlayback(); setDone(false);
    const t = parseToTokens(trimmed); setTokens(t);
    setTimeout(() => {
      let idx = 0; setPlaying(true); setActiveIdx(0);
      intervalRef.current = setInterval(() => {
        idx++;
        if (idx >= t.length) { clearInterval(intervalRef.current!); setPlaying(false); setActiveIdx(-1); setDone(true); }
        else setActiveIdx(idx);
      }, speed);
    }, 100);
  }, [speed, stopPlayback]);

  const handleTranslate = useCallback(async () => {
    const raw = input.trim(); if (!raw) return;
    setTranslatedFrom(null);
    if (!selectedLang.isEnglish) {
      setMicState("translating");
      const english = await translateToEnglish(raw, selectedLang);
      setMicState("idle");
      if (english !== raw) { setInput(english.slice(0,80)); setTranslatedFrom({original:raw,lang:selectedLang.label}); runTranslate(english); }
      else runTranslate(raw);
    } else runTranslate(raw);
  }, [input, selectedLang, runTranslate]);

  const handleReplay = () => {
    if (!tokens.length) return; stopPlayback(); setDone(false);
    let idx=0; setPlaying(true); setActiveIdx(0);
    intervalRef.current = setInterval(() => {
      idx++;
      if (idx>=tokens.length){clearInterval(intervalRef.current!);setPlaying(false);setActiveIdx(-1);setDone(true);}
      else setActiveIdx(idx);
    }, speed);
  };

  const stopRecognition = useCallback(() => {
    recognitionRef.current?.stop(); recognitionRef.current=null;
    setInterimText(""); setMicState("idle");
  }, []);

  const startRecognition = useCallback(() => {
    const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
    if (!SR) return;
    const rec=new SR(); rec.lang=selectedLang.code; rec.interimResults=true; rec.continuous=false; rec.maxAlternatives=1;
    rec.onstart=()=>setMicState("listening");
    rec.onresult=async(e:any)=>{
      let interim="",final="";
      for(let i=e.resultIndex;i<e.results.length;i++){
        const t=e.results[i][0].transcript;
        if(e.results[i].isFinal)final+=t; else interim+=t;
      }
      setInterimText(interim);
      if(final){
        const spoken=final.trim().slice(0,80); setInterimText(""); recognitionRef.current=null;
        if(!selectedLang.isEnglish){
          setMicState("translating"); setInput(spoken); setTranslatedFrom(null);
          const english=await translateToEnglish(spoken,selectedLang);
          const display=english.slice(0,80); setInput(display);
          if(english!==spoken)setTranslatedFrom({original:spoken,lang:selectedLang.label});
          setMicState("idle"); runTranslate(display);
        } else { setInput(spoken); setMicState("processing"); setTimeout(()=>{setMicState("idle");runTranslate(spoken);},300); }
      }
    };
    rec.onerror=(e:any)=>{if(e.error!=="no-speech"&&e.error!=="aborted")console.warn(e.error);stopRecognition();};
    rec.onend=()=>{setInterimText("");recognitionRef.current=null;setMicState(s=>s==="listening"?"idle":s);};
    recognitionRef.current=rec; rec.start();
  }, [selectedLang, runTranslate, stopRecognition]);

  const toggleMic=()=>{if(micState==="listening")stopRecognition();else if(micState==="idle")startRecognition();};

  useEffect(()=>()=>{if(intervalRef.current)clearInterval(intervalRef.current);stopRecognition();},[stopRecognition]);

  const currentToken=activeIdx>=0?tokens[activeIdx]:null;
  const hasOutput=tokens.length>0;
  const isListening=micState==="listening";
  const isBusy=micState==="translating"||micState==="processing";
  const displayText=isListening&&interimText?interimText:input;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');
        body{font-family:'DM Sans',sans-serif;background:#f5f3ee;color:#0a0a0f;}
        @keyframes sway{0%,100%{transform:scale(1.08) rotate(-4deg)}50%{transform:scale(1.08) rotate(4deg)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse-ring{0%{box-shadow:0 0 0 0 rgba(232,68,10,.35)}70%{box-shadow:0 0 0 14px rgba(232,68,10,0)}100%{box-shadow:0 0 0 0 rgba(232,68,10,0)}}
        @keyframes mic-pulse{0%{transform:scale(1);opacity:.6}50%{transform:scale(1.55);opacity:0}100%{transform:scale(1);opacity:0}}
        @keyframes wave{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1.2)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        .pulse-ring{animation:pulse-ring 1.4s ease-in-out infinite;}
        .fade-up{animation:fadeUp .5s ease both;}
        .translate-btn{background:#e8440a;color:#fff;font-family:'Syne',sans-serif;font-weight:700;font-size:.85rem;letter-spacing:.06em;text-transform:uppercase;border:none;cursor:pointer;padding:.9rem 2.25rem;border-radius:100px;transition:transform .2s cubic-bezier(.34,1.56,.64,1),box-shadow .2s,background .2s;}
        .translate-btn:hover:not(:disabled){transform:translateY(-2px) scale(1.03);box-shadow:0 12px 28px rgba(232,68,10,.3);}
        .translate-btn:disabled{opacity:.45;cursor:not-allowed;}
        .ghost-btn{background:transparent;color:#8a8680;font-family:'Syne',sans-serif;font-weight:700;font-size:.8rem;letter-spacing:.05em;text-transform:uppercase;border:1px solid rgba(10,10,15,.12);cursor:pointer;padding:.85rem 1.75rem;border-radius:100px;transition:color .2s,border-color .2s,transform .2s;}
        .ghost-btn:hover:not(:disabled){color:#0a0a0f;border-color:rgba(10,10,15,.3);transform:translateY(-1px);}
        .ghost-btn:disabled{opacity:.3;cursor:not-allowed;}
        .mic-btn{display:inline-flex;align-items:center;gap:.5rem;padding:.7rem 1.15rem;border-radius:100px;transition:transform .2s cubic-bezier(.34,1.56,.64,1),box-shadow .2s;overflow:hidden;}
        .mic-btn:not(:disabled):hover{transform:translateY(-2px);box-shadow:0 10px 24px rgba(26,107,255,.24);}
        .lang-btn{display:inline-flex;align-items:center;gap:.45rem;padding:.65rem 1rem;border-radius:100px;background:rgba(10,10,15,.04);border:1.5px solid rgba(10,10,15,.1);color:#0a0a0f;cursor:pointer;transition:border-color .2s,background .2s,transform .2s;}
        .lang-btn:hover:not(:disabled){background:rgba(10,10,15,.07);border-color:rgba(10,10,15,.2);transform:translateY(-1px);}
        .lang-btn:disabled{opacity:.35;cursor:not-allowed;}
        .speed-track{-webkit-appearance:none;appearance:none;height:4px;border-radius:2px;outline:none;cursor:pointer;background:linear-gradient(to right,#e8440a var(--val,50%),#e5e2db var(--val,50%));}
        .speed-track::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:#e8440a;border:2px solid white;box-shadow:0 2px 6px rgba(232,68,10,.4);cursor:pointer;}
        .wave-bar{width:3px;border-radius:2px;background:#1a6bff;transform-origin:center;}
      `}</style>

      <nav style={{backdropFilter:"blur(12px)",WebkitBackdropFilter:"blur(12px)"}} className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-6 md:px-12 h-16 bg-[#f5f3ee]/85 border-b border-black/[0.07]">
        <a href="/" style={{fontFamily:"'Syne',sans-serif",fontWeight:800,letterSpacing:"-0.02em"}} className="flex items-center gap-2 text-[#0a0a0f] no-underline text-base">
          <span className="w-2 h-2 rounded-full bg-[#e8440a] inline-block"/>SignBridge
        </a>
        <div className="flex items-center gap-3">
          <a href="/sign-to-text" className="text-[#8a8680] no-underline text-sm font-medium px-4 py-1.5 rounded-full border border-black/10 hover:text-[#0a0a0f] hover:border-black/25 transition-colors hidden sm:block">Sign → Text</a>
          <span style={{background:"rgba(232,68,10,0.08)",fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:"0.68rem",letterSpacing:"0.1em"}} className="text-[#e8440a] uppercase px-3 py-1 rounded-full border border-[#e8440a]/20">Text → Sign</span>
        </div>
      </nav>

      <main className="min-h-screen pt-28 pb-20 px-5 md:px-10 max-w-4xl mx-auto">
        <div className="mb-10 fade-up">
          <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#e8440a] mb-3">Translation Mode</p>
          <h1 style={{fontFamily:"'Syne',sans-serif",fontWeight:800,letterSpacing:"-0.04em",lineHeight:1}} className="text-4xl md:text-6xl text-[#0a0a0f] mb-4">Text<br/><span className="text-[#e8440a]">→ Sign</span></h1>
          <p className="text-[#8a8680] text-base font-light max-w-[44ch] leading-relaxed">Type or speak in any language — we'll translate to English then fingerspell it in ASL.</p>
        </div>

        <div className="bg-white rounded-3xl border border-black/[0.07] shadow-sm p-6 md:p-8 mb-5 fade-up" style={{animationDelay:"0.1s"}}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <label className="text-xs font-semibold tracking-widest uppercase text-[#8a8680]">Your Message</label>
            <div className="flex items-center gap-2">
              <LanguageDropdown selected={selectedLang} onChange={lang=>{setSelectedLang(lang);setTranslatedFrom(null);}} disabled={isListening||isBusy}/>
              <MicButton state={micState} onToggle={toggleMic}/>
            </div>
          </div>

          {!selectedLang.isEnglish&&(
            <div className="flex items-center gap-2 mb-3 px-3 py-2 rounded-xl" style={{background:"rgba(26,107,255,0.04)",border:"1px solid rgba(26,107,255,0.12)"}}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1a6bff" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 1 0 20M2 12h20"/></svg>
              <p className="text-xs text-[#1a6bff] font-medium">Speaking in <strong>{selectedLang.label}</strong> — will auto-translate to English before signing</p>
            </div>
          )}

          {translatedFrom&&(
            <div className="flex items-start gap-2 mb-3 px-3 py-2.5 rounded-xl" style={{background:"rgba(6,214,160,0.06)",border:"1px solid rgba(6,214,160,0.2)"}}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginTop:2,flexShrink:0}}><path d="M5 12l5 5L20 7"/></svg>
              <p className="text-xs text-emerald-700 leading-relaxed"><strong>Translated from {translatedFrom.lang}:</strong> <span className="opacity-70 italic">"{translatedFrom.original}"</span></p>
            </div>
          )}

          {isListening&&(
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl mb-3" style={{background:"rgba(26,107,255,0.06)",border:"1px solid rgba(26,107,255,0.18)"}}>
              <div className="flex items-center gap-[3px] h-5">
                {[0,1,2,3,4].map(i=>(<div key={i} className="wave-bar" style={{height:"100%",animation:`wave 0.8s ease-in-out infinite`,animationDelay:`${i*0.12}s`}}/>))}
              </div>
              <p className="text-[#1a6bff] text-sm font-medium flex-1">
                {interimText?<><span className="opacity-50">Hearing ({selectedLang.label}): </span><em className="not-italic">{interimText}</em></>:`Listening in ${selectedLang.label} — speak now…`}
              </p>
              <button onClick={stopRecognition} className="text-[10px] font-bold tracking-widest uppercase text-[#1a6bff] opacity-60 hover:opacity-100 transition-opacity">Cancel</button>
            </div>
          )}

          {micState==="translating"&&(
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl mb-3" style={{background:"rgba(232,68,10,0.05)",border:"1px solid rgba(232,68,10,0.15)"}}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#e8440a" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 1 0 20M2 12h20"/></svg>
              <p className="text-sm text-[#e8440a] font-medium">Translating {selectedLang.label} → English…</p>
            </div>
          )}

          <textarea ref={textareaRef} value={displayText}
            onChange={e=>{if(!isListening&&!isBusy)setInput(e.target.value.slice(0,80));}}
            onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();handleTranslate();}}}
            placeholder={isListening?`Listening in ${selectedLang.label}…`:`Type in ${selectedLang.label} or click Voice →`}
            maxLength={80} rows={3} readOnly={isListening||isBusy}
            className="w-full resize-none rounded-2xl border px-4 py-3.5 text-base text-[#0a0a0f] placeholder-[#c4bfb8] outline-none transition-all font-light leading-relaxed"
            style={{background:isListening?"rgba(26,107,255,0.03)":micState==="translating"?"rgba(232,68,10,0.02)":"#faf9f6",borderColor:isListening?"rgba(26,107,255,0.25)":micState==="translating"?"rgba(232,68,10,0.2)":"rgba(10,10,15,0.07)",boxShadow:isListening?"0 0 0 3px rgba(26,107,255,0.08)":"none"}}/>

          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-[#c4bfb8]">{input.length}/80</span>
            <span className="text-xs text-[#c4bfb8] hidden sm:block">{isListening?`🎙 Listening in ${selectedLang.label}…`:"↵ Enter to translate"}</span>
          </div>

          <div className="mt-5 pt-5 border-t border-black/[0.06] flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1 flex items-center gap-3">
              <span className="text-xs text-[#8a8680] font-medium whitespace-nowrap">Speed</span>
              <input type="range" min={100} max={900} step={50} value={1000-speed} onChange={e=>setSpeed(1000-Number(e.target.value))} className="speed-track flex-1" style={{"--val":`${((1000-speed-100)/800)*100}%`} as React.CSSProperties}/>
              <span className="text-xs text-[#8a8680] font-medium whitespace-nowrap">{speed<=200?"Fast":speed<=500?"Normal":"Slow"}</span>
            </div>
            <div className="flex gap-3">
              <button className="ghost-btn" onClick={handleReplay} disabled={!hasOutput||playing}>Replay</button>
              <button className="translate-btn" onClick={handleTranslate} disabled={!input.trim()||playing||isListening||isBusy}>
                {playing?"Signing…":micState==="translating"?"Translating…":"Translate →"}
              </button>
            </div>
          </div>
        </div>

        {hasOutput&&(
          <div className="bg-white rounded-3xl border border-black/[0.07] shadow-sm overflow-hidden fade-up" style={{animationDelay:"0.15s"}}>
            <div className="flex flex-col items-center justify-center py-14 px-6 bg-gradient-to-b from-[#faf9f6] to-white relative border-b border-black/[0.06]">
              {playing&&(<div className="absolute top-5 right-5 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-[#e8440a] pulse-ring"/><span className="text-xs font-semibold text-[#e8440a] tracking-widest uppercase">Live</span></div>)}
              {done&&!playing&&(<div className="absolute top-5 right-5 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-400"/><span className="text-xs font-semibold text-emerald-500 tracking-widest uppercase">Done</span></div>)}
              <AnimatedHand playing={playing}/>
              {currentToken&&currentToken.char!==" "&&(
                <div className="mt-5 text-center fade-up" key={activeIdx}>
                  <p style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:"clamp(2.5rem,8vw,4.5rem)",letterSpacing:"-0.04em"}} className="text-[#0a0a0f] leading-none">{currentToken.char}</p>
                  <p className="text-[#8a8680] text-sm mt-1 font-light">ASL Handshape</p>
                </div>
              )}
              {!playing&&!done&&<p className="text-[#c4bfb8] text-sm mt-4 font-light">Press Translate to begin</p>}
              {done&&(
                <div className="mt-4 text-center fade-up">
                  <p className="text-emerald-500 text-sm font-medium">Translation complete ✓</p>
                  {translatedFrom&&<p className="text-[#8a8680] text-xs mt-0.5 font-light">{translatedFrom.lang}: "{translatedFrom.original}"</p>}
                  <p className="text-[#8a8680] text-xs mt-0.5 font-light">English: "{input}"</p>
                </div>
              )}
              {playing&&tokens.length>0&&(
                <div className="absolute bottom-0 inset-x-0 h-0.5 bg-black/[0.05]">
                  <div className="h-full bg-[#e8440a] transition-all duration-300" style={{width:`${((activeIdx+1)/tokens.length)*100}%`}}/>
                </div>
              )}
            </div>
            <div className="p-6">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#8a8680] mb-4">Fingerspelling Sequence</p>
              <div className="flex flex-wrap gap-2">
                {tokens.map((token,i)=>token.char===" "?<div key={i} className="w-4"/>:<SignCard key={i} token={token} active={activeIdx===i}/>)}
              </div>
            </div>
            <div className="px-6 pb-6 flex flex-wrap gap-x-6 gap-y-2">
              {[["🤟","L"],["✌️","V / U"],["🤙","Y / I"],["👌","F / O"],["✊","A / S / M"]].map(([emoji,label])=>(
                <div key={label} className="flex items-center gap-2 text-xs text-[#8a8680]"><span>{emoji}</span><span className="font-medium">{label}</span></div>
              ))}
              <span className="text-xs text-[#c4bfb8] ml-auto self-center">ASL Fingerspelling Reference</span>
            </div>
          </div>
        )}

        {!hasOutput&&(
          <div className="flex flex-col items-center justify-center py-20 text-center fade-up" style={{animationDelay:"0.2s"}}>
            <div className="w-20 h-20 rounded-3xl flex items-center justify-center text-4xl mb-5" style={{background:"rgba(232,68,10,0.07)"}}>🤟</div>
            <p style={{fontFamily:"'Syne',sans-serif",fontWeight:700}} className="text-[#0a0a0f] text-lg mb-2">Ready to Sign</p>
            <p className="text-[#8a8680] text-sm font-light max-w-[36ch]">Pick a language, type or speak — we'll translate it to English then show you each letter in ASL.</p>
          </div>
        )}
      </main>
    </>
  );
}
