"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Fingerprint, BookOpen, HelpCircle, Lock, Mic, MicOff, Send, ShieldCheck, Sparkles, Trash2, Volume2, VolumeX, X } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import "./studio.css";
import Avatar3D from "./Avatar3D";

type Mode = "guide" | "learn" | "twin";
type Message = { id: number; role: "user" | "assistant"; text: string; meta?: string; citation?: {title:string;url:string;course:string} };
type Lesson = {id:string;title:string;course:string;slug:string};
type SpeechRecognitionLike = { lang: string; interimResults: boolean; onresult: ((event: any) => void) | null; onerror: ((event: any) => void) | null; onend: (() => void) | null; start: () => void; stop: () => void };
const MODES: {id:Mode; icon:typeof Sparkles; label:string; sub:string; intro:string; prompt:string}[] = [
  {id:"guide", icon:Sparkles, label:"Your guide", sub:"Find your next step", intro:"Hi, I’m Nia, your digital guide. I can help you brainstorm scripts or practise customer conversations. I do not currently browse the web. What are you working toward?", prompt:"Help me find my next step on DINORT ONE."},
  {id:"learn", icon:BookOpen, label:"Learning companion", sub:"Explore and practise", intro:"Let’s learn together. Ask a question, or tell me what you’d like to practise. Check important answers against your lesson and a teacher.", prompt:"Help me make a learning plan for documentary storytelling."},
  {id:"twin", icon:Fingerprint, label:"My digital twin", sub:"Your preferences, your control", intro:"This is an early twin workspace. Set a name and goal for this session. It does not clone a person’s appearance, voice, memories or identity.", prompt:"Help me plan the next step toward my goal."},
];
const suggestions: Record<Mode,string[]> = {guide:["How does DINORT ONE work?","Help me find my next step","What can I do with a skill passport?"], learn:["Help me make a learning plan","Explain a documentary story structure","How can I practise this skill?"], twin:["Help me plan my next step","How can I practise my goal?","What evidence should I build?"]};
let messageId = 0;
export default function DigitalHumanPage() {
  const [mode,setMode]=useState<Mode>("guide"); const [visual,setVisual]=useState<"3d"|"portrait">("3d");
  const [messages,setMessages]=useState<Message[]>([]);
  const [input,setInput]=useState(""); const [busy,setBusy]=useState(false); const [error,setError]=useState("");
  const [voice,setVoice]=useState(false); const [speaking,setSpeaking]=useState(false); const [listening,setListening]=useState(false); const [speechLang,setSpeechLang]=useState("en-US"); const [mouthCue,setMouthCue]=useState(0);
  const [profileOpen,setProfileOpen]=useState(false); const [name,setName]=useState(""); const [goal,setGoal]=useState(""); const [shareProfile,setShareProfile]=useState(false);
  const [lessons,setLessons]=useState<Lesson[]>([]); const [lessonId,setLessonId]=useState(""); const [lessonError,setLessonError]=useState("");
  const [recognitionAvailable,setRecognitionAvailable]=useState(false); const [speechAvailable,setSpeechAvailable]=useState(false);
  const recognition=useRef<SpeechRecognitionLike | null>(null); const bottom=useRef<HTMLDivElement>(null); const abort=useRef<AbortController | null>(null);
  const current=MODES.find(m=>m.id===mode)!;
  useEffect(()=>{setSpeechAvailable("speechSynthesis" in window); setRecognitionAvailable(Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)); return ()=>{abort.current?.abort(); recognition.current?.stop(); window.speechSynthesis?.cancel();};},[]);
  useEffect(()=>{if(mode!=="learn")return; const controller=new AbortController(); setLessonError(""); fetch("/api/v1/digital-human/lessons",{signal:controller.signal}).then(async r=>{const j=await r.json();if(!r.ok||!j.success)throw new Error(r.status===401?"Sign in to see available lessons.":"Could not load lessons.");setLessons(j.data);setLessonId(prev=>prev||j.data[0]?.id||"");if(!j.data.length)setLessonError("No accessible lessons are available yet. Enroll in a published course first.");}).catch(e=>{if(e.name!=="AbortError")setLessonError(e.message)});return ()=>controller.abort()},[mode]);
  useEffect(()=>{bottom.current?.scrollIntoView({block:"nearest",behavior:"smooth"});},[messages,busy]);
  function stopVoice(){ if (typeof window!=="undefined" && window.speechSynthesis) window.speechSynthesis.cancel(); setSpeaking(false); setMouthCue(0); }
  function interrupt(){ abort.current?.abort(); abort.current=null; setBusy(false); stopVoice(); recognition.current?.stop(); setListening(false); }
  function switchMode(m:Mode){ interrupt(); setError(""); setMessages([]); setMode(m); }
  function speak(text:string){if (!window.speechSynthesis) return; window.speechSynthesis.cancel(); const utterance=new SpeechSynthesisUtterance(text); utterance.lang=speechLang; utterance.onboundary=(event)=>{ const ch=text.charAt(event.charIndex).toLowerCase(); setMouthCue(/[aeiou]/.test(ch)?0.85:0.45); }; utterance.onstart=()=>setSpeaking(true); utterance.onend=()=>{setSpeaking(false);setMouthCue(0)}; utterance.onerror=()=>{setSpeaking(false);setMouthCue(0)}; window.speechSynthesis.speak(utterance);}
  function startListening(){
    if(listening){ recognition.current?.stop(); return; }
    if(speaking || busy) interrupt();
    const Ctor=(window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if(!Ctor){setError("Voice input is not supported in this browser. Please type your message.");return;}
    const r:SpeechRecognitionLike=new Ctor(); recognition.current=r; r.lang=speechLang; r.interimResults=false;
    r.onresult=(e:any)=>setInput(prev=>(prev?prev+" ":"")+e.results[0][0].transcript);
    r.onerror=(e:any)=>{setError(`Microphone input could not start (${e.error || "unknown error"}). You can type instead.`);setListening(false);}; r.onend=()=>setListening(false);
    try {r.start();setListening(true);} catch {setError("Microphone input could not start. You can type instead.");}
  }
  async function send(text:string){
    const clean=text.trim(); if(!clean || busy) return; if(mode==="learn"&&!lessonId){setError("Choose an accessible lesson before asking the tutor.");return;}
    setError(""); setInput(""); setMessages(prev=>[...prev,{id:++messageId,role:"user",text:clean}]); setBusy(true);
    const controller=new AbortController(); abort.current=controller;
    // Preferences leave the browser only after an explicit opt-in. No images or voice are captured.
    const context=mode==="twin" && shareProfile ? [name.trim() && `Preferred name: ${name.trim()}`,goal.trim() && `Goal: ${goal.trim()}`].filter(Boolean).join(". ") : "";
    try {
      const history=messages.slice(-6).map(m=>({role:m.role,text:m.text.slice(0,1000)})).filter(m=>m.text.length>0);
      const payload=mode==="learn"?{lessonId,message:clean,history}:{agent:"director",history,message:context ? `${context}. Request: ${clean}` : clean};
      const res=await fetch(mode==="learn"?"/api/v1/digital-human/tutor":"/api/v1/ai/chat",{method:"POST",headers:{"Content-Type":"application/json"},signal:controller.signal,body:JSON.stringify(payload)});
      const json=await res.json(); if(!res.ok||!json.success) throw new Error(res.status===401?"Please sign in to use chat.":json?.error?.message || `Chat is unavailable (${res.status}).`);
      const data=json.data; const reply=data?.reply || data?.output?.reply || data?.output?.text; if(!reply) throw new Error("The service returned an empty response.");
      const meta=`${data.agent || (mode==="learn"?"lesson tutor":"assistant")} · ${data.model || "unknown model"}${data.mock || data.output?.mock ? " · mock response" : ""}`;
      setMessages(prev=>[...prev,{id:++messageId,role:"assistant",text:reply,meta,citation:data.citation}]); if(voice) speak(reply);
    } catch(e){if((e as Error).name!=="AbortError") setError((e as Error).message || "Chat unavailable. Try again.");}
    finally {if(abort.current===controller){abort.current=null;setBusy(false);}}
  }
  function submit(e:FormEvent){e.preventDefault();void send(input);}
  return <AppShell><div className="dh">
    <header className="dh-top"><div><div className="dh-overline"><span className="dh-overline-dot"/> DINORT INTELLIGENCE <span className="dh-slash">/</span> DIGITAL HUMAN</div><h1>Meet your digital human<span>.</span></h1><p>A little more human in the way we learn, create, and grow.</p></div><div className="dh-top-badge"><ShieldCheck size={15}/> AI EXPERIENCE <span>·</span> EARLY ACCESS</div></header>
    <div className="dh-layout">
      <section className="dh-portrait-card" aria-label="Digital human avatar">
        <div className="dh-portrait">{visual==="3d"?<Avatar3D speaking={speaking} listening={listening} mouthCue={mouthCue}/>:<img className="dh-portrait-static" src="/digital-human/guide.png" alt="Fictional AI-generated portrait of Nia"/>}<div className="dh-portrait-shade"/><div className="dh-avatar-label"><span className="dh-avatar-badge"><span/> {visual==="3d"?"3D AI AVATAR":"AI PORTRAIT · STILL"}</span><h2>Nia<span>.</span></h2><p>Your companion for what’s next.</p></div><div className="dh-corner">01 <span>/</span> 03</div></div>
        <div className="dh-visual-toggle" role="group" aria-label="Avatar appearance"><button className={visual==="3d"?"active":""} aria-pressed={visual==="3d"} onClick={()=>setVisual("3d")}>Animated 3D</button><button className={visual==="portrait"?"active":""} aria-pressed={visual==="portrait"} onClick={()=>setVisual("portrait")}>Realistic portrait · still</button></div><div className="dh-about"><div className="dh-about-title"><div><span className="dh-kicker">DESIGNED FOR YOU</span><h3>A guide, not a person.</h3></div><div className="dh-spark"><Sparkles size={18}/></div></div><p>Nia is a fictional AI interface. Answers can be wrong; important decisions need a human.</p><div className="dh-about-rule"/><div className="dh-about-bottom"><span><span className="dh-green"/> Ready to explore</span><span>DINORT ONE <ArrowRight size={13}/></span></div></div>
        <div className="dh-privacy"><Lock size={16}/><p><strong>Your space, your pace.</strong><br/>No camera or voice cloning. Voice input uses your browser and may send audio to its provider. <button onClick={()=>setProfileOpen(true)}>Privacy &amp; twin settings</button></p></div>
      </section>
      <section className="dh-workspace" aria-label="Digital human conversation">
        <div className="dh-workspace-head"><div><div className="dh-kicker">YOUR DIGITAL SPACE</div><h2>What can we do together?</h2><p>Choose a mode and start a conversation.</p></div><span className="dh-ai-tag"><span/> AI, NOT HUMAN</span></div>
        <div className="dh-mode-grid" role="group" aria-label="Choose conversation mode">{MODES.map(m=>{const Icon=m.icon;return <button key={m.id} className={`dh-mode ${mode===m.id?"active":""}`} onClick={()=>switchMode(m.id)} aria-pressed={mode===m.id}><span className="dh-mode-icon"><Icon size={18}/></span><span className="dh-mode-text"><strong>{m.label}</strong><small>{m.sub}</small></span><span className="dh-mode-arrow">↗</span></button>})}</div>
        {mode==="learn"&&<div className="dh-lesson"><label htmlFor="dh-lesson">LESSON SOURCE</label><select id="dh-lesson" value={lessonId} onChange={e=>{setLessonId(e.target.value);setMessages([]);setError("")}} disabled={!lessons.length}><option value="">Choose a lesson</option>{lessons.map(l=><option key={l.id} value={l.id}>{l.course} — {l.title}</option>)}</select>{lessonError&&<small role="status">{lessonError} <Link href="/signin">Sign in</Link></small>}<small>Answers cite the selected lesson; always verify them against the source.</small></div>}
        <div className="dh-chat"><div className="dh-chat-head"><div className="dh-chat-person"><div className="dh-mini"><img src="/digital-human/guide.png" alt=""/></div><div><strong>Nia <span className="dh-chat-dot">●</span></strong><small>{current.label} · AI assistant</small></div></div><div className="dh-actions"><button onClick={()=>{if(voice)stopVoice();setVoice(!voice)}} disabled={!speechAvailable} title={speechAvailable?"Toggle spoken answers":"Speech output unavailable"} aria-label={voice?"Turn spoken answers off":"Turn spoken answers on"}>{voice?<Volume2 size={17}/>:<VolumeX size={17}/>}</button><button onClick={()=>{interrupt();setMessages([]);setError("")}} title="Clear conversation" aria-label="Clear conversation"><Trash2 size={16}/></button></div></div>
          <div className="dh-messages" aria-live="polite"><div className="dh-date">TODAY <span>·</span> A FRESH START</div><div className="dh-message-row"><div className="dh-chat-avatar"><img src="/digital-human/guide.png" alt=""/></div><div className="dh-bubble assistant"><span className="dh-bubble-label">NIA <span>·</span> AI ASSISTANT</span><p>{current.intro}</p></div></div>
          {messages.map(m=><div className={`dh-message-row ${m.role}`} key={m.id}>{m.role==="assistant"&&<div className="dh-chat-avatar"><img src="/digital-human/guide.png" alt=""/></div>}<div className={`dh-bubble ${m.role}`}><span className="dh-bubble-label">{m.role==="user"?"YOU":"NIA · AI ASSISTANT"}</span><p>{m.text}</p>{m.meta&&<small className="dh-meta">{m.meta}</small>}{m.citation&&<Link className="dh-citation" href={m.citation.url}>Source: {m.citation.course} / {m.citation.title} ↗</Link>}</div></div>)}
          {busy&&<div className="dh-thinking" role="status">Nia is responding<span>...</span></div>}{error&&<div role="alert" className="dh-error">{error} {error.includes("sign in")&&<Link href="/signin">Sign in →</Link>}</div>}<div ref={bottom}/></div>
          {!messages.length&&<div className="dh-suggestions"><div className="dh-kicker">A LITTLE INSPIRATION</div><div>{suggestions[mode].map(s=><button key={s} onClick={()=>void send(s)} disabled={busy}>{s} <ArrowRight size={13}/></button>)}</div></div>}
          <div className="dh-voice-bar"><span className="dh-status" role="status"><span className={speaking||listening||busy?"active":""}/>{listening?"Listening — review text before sending":speaking?"Speaking — you can interrupt":busy?"Preparing a reply":"Text-first · voice optional"}</span><label>Speech language <select value={speechLang} onChange={e=>setSpeechLang(e.target.value)} disabled={listening||speaking}><option value="en-US">English</option><option value="rw-RW">Kinyarwanda (browser-dependent)</option><option value="fr-FR">French</option></select></label>{(speaking||busy)&&<button onClick={interrupt}>Interrupt</button>}</div>
          <form className="dh-composer" onSubmit={submit}><input aria-label="Message Nia" maxLength={1800} placeholder="Ask anything or tell me what’s on your mind..." value={input} onChange={e=>setInput(e.target.value)}/><button type="button" className="dh-mic" onClick={startListening} disabled={!recognitionAvailable} aria-label={listening?"Stop microphone":"Start microphone"} title={recognitionAvailable?"Dictate a message":"Voice input unavailable in this browser"}>{listening?<MicOff size={18}/>:<Mic size={18}/>}</button><button className="dh-send" type="submit" disabled={busy||!input.trim()} aria-label="Send message"><Send size={17}/></button></form><p className="dh-disclaimer">AI can make mistakes. Recent chat is sent to the server and may reach the AI provider. Don’t share sensitive information. {speaking&&<button onClick={stopVoice}>Stop speaking</button>}</p>
        </div>
        <div className="dh-footer"><div><HelpCircle size={15}/> <span>Need a human? <Link href="/mentorship">Explore mentorship <ArrowRight size={13}/></Link></span></div><span>MADE FOR YOUR NEXT STEP <span>✳</span></span></div>
      </section>
    </div>
    {profileOpen&&<div className="dh-modal-backdrop" onClick={()=>setProfileOpen(false)}><div className="dh-modal" role="dialog" aria-modal="true" aria-labelledby="twin-heading" onClick={e=>e.stopPropagation()}><div className="dh-modal-top"><div><div className="dh-kicker">YOUR DIGITAL TWIN</div><h2 id="twin-heading">A starting point, not a clone.</h2></div><button onClick={()=>setProfileOpen(false)} aria-label="Close"><X size={20}/></button></div><p>This early workspace lets you set simple preferences for this session. It does not create a likeness or clone a voice. If you opt in, the configured AI provider receives the preferences; review that provider’s data policy.</p><label>Preferred name <input maxLength={60} value={name} onChange={e=>setName(e.target.value)} placeholder="How should we call you?"/></label><label>Learning goal <textarea maxLength={300} value={goal} onChange={e=>setGoal(e.target.value)} placeholder="What would you like to work towards?" rows={3}/></label><label className="dh-checkbox"><input type="checkbox" checked={shareProfile} onChange={e=>setShareProfile(e.target.checked)}/><span>Include these preferences in my twin-mode chat requests. The app stores chat requests and may send them to the configured AI provider.</span></label><p className="dh-note">Preferences are kept in this page’s memory and disappear on reload. If shared in a request, they may remain in server-side chat task records. Clearing this page does not delete those records. Do not enter sensitive information.</p><div className="dh-modal-buttons"><button className="dh-reset" onClick={()=>{setName("");setGoal("");setShareProfile(false)}}>Clear preferences</button><button className="dh-done" onClick={()=>setProfileOpen(false)}>Done <ArrowRight size={15}/></button></div></div></div>}
  </div></AppShell>;
}
