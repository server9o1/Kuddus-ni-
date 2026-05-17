import { useEffect, useRef, useState } from "react";
import { Instagram } from "lucide-react";
import bgGif from "@/assets/bg.gif";

const BOOT_LINES = [
  "> initializing secure channel...",
  "> decrypting payload...",
  "> [OK] transmission verified",
];

const HEADLINE = "putting the finishing touches";
const SUBLINE = "Stay tuned.";

const EXTRA_LINES = [
  "Wired is calling...",
  "Present day, present time.",
  "Connected everywhere.",
  "Reality.exe stopped working",
  "Close the world, open the Wired.",
  "Do you exist online?",
  "No matter where you go...",
  "Signal detected.",
  "Is this the real you?",
];

function useTypewriter(text: string, speed = 35, startDelay = 0) {
  const [out, setOut] = useState("");
  useEffect(() => {
    let i = 0;
    let raf: ReturnType<typeof setTimeout>;
    const start = setTimeout(() => {
      const tick = () => {
        i++;
        setOut(text.slice(0, i));
        if (i < text.length) raf = setTimeout(tick, speed);
      };
      tick();
    }, startDelay);
    return () => {
      clearTimeout(start);
      clearTimeout(raf!);
    };
  }, [text, speed, startDelay]);
  return out;
}

const Index = () => {
  const [bootDone, setBootDone] = useState(false);
  const [bootLines, setBootLines] = useState<string[]>([]);
  const [glitch, setGlitch] = useState(false);
  const [showFinal, setShowFinal] = useState(false);

  useEffect(() => {
    const timeouts: ReturnType<typeof setTimeout>[] = [];
    BOOT_LINES.forEach((line, i) => {
      timeouts.push(
        setTimeout(() => {
          setBootLines((prev) => [...prev, line]);
          if (i === BOOT_LINES.length - 1) {
            timeouts.push(setTimeout(() => setBootDone(true), 800));
          }
        }, i * 800),
      );
    });
    return () => timeouts.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (!bootDone) return;
    setGlitch(true);
    const t1 = setTimeout(() => setGlitch(false), 700);
    const t2 = setTimeout(() => setShowFinal(true), 750);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [bootDone]);

  const headline = useTypewriter(showFinal ? HEADLINE : "", 28, 200);
  const subline = useTypewriter(showFinal && headline === HEADLINE ? SUBLINE : "", 55, 250);
  const showIcon = subline === SUBLINE;

  const [extraQueue] = useState(() => {
    const arr = [...EXTRA_LINES];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  });
  const [currentLine, setCurrentLine] = useState("");
  const [lineIndex, setLineIndex] = useState(0);
  const [closing, setClosing] = useState(false);
  const [closed, setClosed] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const ensureAudio = () => {
    if (typeof window === "undefined") return null;
    if (!audioCtxRef.current) {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      audioCtxRef.current = new Ctx();
    }
    const ctx = audioCtxRef.current;
    if (ctx && ctx.state === "suspended") void ctx.resume();
    return ctx;
  };

  useEffect(() => {
    const unlock = () => {
      const ctx = ensureAudio();
      if (!ctx) return;
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      window.removeEventListener("touchstart", unlock);
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    window.addEventListener("touchstart", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      window.removeEventListener("touchstart", unlock);
    };
  }, []);

  const playKey = () => {
    try {
      const ctx = ensureAudio();
      if (!ctx) return;
      const t = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.05);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.5);
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1200;
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 2500 + Math.random() * 1500; bp.Q.value = 0.9;
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.22, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      noise.connect(hp).connect(bp).connect(noiseGain).connect(ctx.destination);
      noise.start(t); noise.stop(t + 0.08);
      const osc = ctx.createOscillator(); osc.type = "triangle";
      osc.frequency.setValueAtTime(180 + Math.random() * 60, t);
      osc.frequency.exponentialRampToValueAtTime(70, t + 0.05);
      const oscGain = ctx.createGain();
      oscGain.gain.setValueAtTime(0.12, t);
      oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      osc.connect(oscGain).connect(ctx.destination);
      osc.start(t); osc.stop(t + 0.07);
    } catch { /* ignore */ }
  };

  useEffect(() => {
    if (!showIcon) return;
    if (lineIndex >= extraQueue.length) {
      const t1 = setTimeout(() => setClosing(true), 500);
      const t2 = setTimeout(() => setClosed(true), 1200);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }
    const text = extraQueue[lineIndex];
    const timeouts: ReturnType<typeof setTimeout>[] = [];
    let i = 0;
    const typeStep = () => {
      i++;
      setCurrentLine(text.slice(0, i));
      if (i > 0) playKey();
      if (i < text.length) {
        timeouts.push(setTimeout(typeStep, 70 + Math.random() * 60));
      } else {
        timeouts.push(setTimeout(() => {
          const eraseStep = () => {
            if (i <= 0) { setLineIndex((n) => n + 1); return; }
            i--;
            setCurrentLine(text.slice(0, i));
            playKey();
            timeouts.push(setTimeout(eraseStep, 35));
          };
          eraseStep();
        }, 10000));
      }
    };
    timeouts.push(setTimeout(typeStep, lineIndex === 0 ? 15000 : 400));
    return () => timeouts.forEach(clearTimeout);
  }, [showIcon, lineIndex, extraQueue]);

  if (closed) return <div className="min-h-screen bg-black" />;

  return (
    <div className="relative min-h-screen overflow-hidden bg-black text-emerald-300">
      <div className="absolute inset-0 scale-110 bg-cover bg-center" style={{ backgroundImage: `url(${bgGif})`, filter: "blur(18px) brightness(0.4) saturate(1.2)" }} aria-hidden />
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.85) 100%)" }} aria-hidden />
      <div className="pointer-events-none absolute inset-0 opacity-[0.18] mix-blend-overlay" style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,255,140,0.35) 0px, rgba(0,255,140,0.35) 1px, transparent 1px, transparent 3px)" }} aria-hidden />
      <div className="pointer-events-none absolute inset-0 animate-crt bg-emerald-500/[0.03]" aria-hidden />
      <MatrixRain />

      <div className="pointer-events-none absolute left-4 top-4 font-mono text-[10px] uppercase tracking-[0.3em] text-emerald-400/70 sm:text-xs">
        <div className="flex items-center gap-2"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />sys.online</div>
        <div className="mt-1 text-emerald-400/40">node // 0xAA-XSAN</div>
      </div>
      <div className="pointer-events-none absolute right-4 top-4 text-right font-mono text-[10px] uppercase tracking-[0.3em] text-emerald-400/70 sm:text-xs">
        <div className="text-emerald-400/40">enc: aes-256</div>
      </div>

      <main className="relative z-10 flex min-h-screen flex-col items-center justify-center px-5 py-16">
        <div className={`w-full max-w-2xl rounded-md border border-emerald-500/40 bg-black/60 p-5 font-mono shadow-[0_0_60px_-10px_rgba(16,185,129,0.5)] backdrop-blur-sm transition-all duration-500 sm:p-7 ${glitch ? "animate-glitch" : ""} ${closing ? "animate-window-close" : ""}`}>
          <div className="mb-4 flex items-center justify-between border-b border-emerald-500/30 pb-2">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
            </div>
            <span className="text-[10px] uppercase tracking-[0.3em] text-emerald-400/70">terminal — root@anon</span>
            <span className="text-[10px] text-emerald-400/40">v1.0.4</span>
          </div>

          {!showFinal && (
            <div className="space-y-1 text-sm leading-relaxed text-emerald-300/90 sm:text-base">
              {bootLines.map((line, i) => (
                <div key={i} className="opacity-0 animate-fade-in" style={{ animationDelay: `${i * 30}ms`, animationFillMode: "forwards" }}>{line}</div>
              ))}
              {!bootDone && <div className="mt-2 flex items-center gap-2 text-emerald-400/80"><ProgressBar /></div>}
            </div>
          )}

          {showFinal && (
            <div className="py-2">
              <div className="mb-3 text-[10px] uppercase tracking-[0.3em] text-emerald-400/60">// incoming transmission</div>
              <h1 data-text={headline} className="glitch-text bg-gradient-to-r from-emerald-200 via-emerald-100 to-emerald-300 bg-clip-text text-2xl font-semibold leading-tight tracking-tight text-transparent sm:text-3xl md:text-4xl">
                {headline}{headline.length < HEADLINE.length && <Caret />}
              </h1>
              <div className="mt-4 text-lg text-emerald-200/90 sm:text-xl">
                {subline}{subline.length > 0 && subline.length < SUBLINE.length && <Caret />}
              </div>
              {showIcon && (
                <div className="mt-4 min-h-[1.75rem] text-base text-emerald-300/90 sm:text-lg">
                  <span className="text-emerald-400/60">&gt; </span>{currentLine}<Caret />
                </div>
              )}
              {showIcon && (
                <div className="mt-10 flex flex-col items-center gap-3 opacity-0 animate-rise-in" style={{ animationDelay: "200ms", animationFillMode: "forwards" }}>
                  <p className="text-[10px] uppercase tracking-[0.4em] text-emerald-400/70">follow the signal</p>
                  <a href="https://www.instagram.com/aa_xsan/" target="_blank" rel="noopener noreferrer" aria-label="Open Instagram @aa_xsan" className="group relative inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 shadow-[0_0_40px_rgba(236,72,153,0.55)] transition-transform duration-300 hover:scale-110 hover:rotate-3">
                    <Instagram className="h-10 w-10 text-white drop-shadow" strokeWidth={2} />
                    <span className="absolute inset-0 rounded-2xl ring-2 ring-pink-400/60" />
                    <span className="absolute inset-0 rounded-2xl ring-2 ring-pink-400/60 animate-ping" />
                  </a>
                  <span className="font-mono text-sm text-emerald-200/90">@aa_xsan</span>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="mt-8 font-mono text-[10px] uppercase tracking-[0.4em] text-emerald-400/40">press · stay · connected</div>
      </main>

      <style>{`
        @keyframes crt { 0%,100%{opacity:0.03}50%{opacity:0.07} }
        .animate-crt{animation:crt 3s ease-in-out infinite}
        @keyframes glitch-anim{0%{transform:translate(0);filter:hue-rotate(0deg)}20%{transform:translate(-3px,2px);filter:hue-rotate(90deg)}40%{transform:translate(3px,-2px);filter:hue-rotate(180deg)}60%{transform:translate(-2px,-1px);filter:hue-rotate(270deg)}80%{transform:translate(2px,1px);filter:hue-rotate(45deg)}100%{transform:translate(0);filter:hue-rotate(0deg)}}
        .animate-glitch{animation:glitch-anim 0.18s steps(2) infinite}
        .glitch-text{position:relative}
        .glitch-text::before,.glitch-text::after{content:attr(data-text);position:absolute;inset:0;background:transparent;-webkit-background-clip:text;background-clip:text;color:transparent;pointer-events:none}
        .glitch-text::before{color:rgba(236,72,153,0.55);transform:translate(2px,0);mix-blend-mode:screen;animation:g1 2.4s infinite steps(2)}
        .glitch-text::after{color:rgba(34,211,238,0.45);transform:translate(-2px,0);mix-blend-mode:screen;animation:g2 3.1s infinite steps(2)}
        @keyframes g1{0%,92%,100%{transform:translate(0,0);opacity:0}93%{transform:translate(2px,-1px);opacity:0.9}96%{transform:translate(-2px,1px);opacity:0.9}}
        @keyframes g2{0%,88%,100%{transform:translate(0,0);opacity:0}90%{transform:translate(-2px,1px);opacity:0.8}94%{transform:translate(2px,-1px);opacity:0.8}}
        @keyframes rise-in{from{opacity:0;transform:translateY(14px) scale(0.95)}to{opacity:1;transform:translateY(0) scale(1)}}
        .animate-rise-in{animation:rise-in 0.6s cubic-bezier(0.2,0.8,0.2,1)}
        @keyframes fade-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
        .animate-fade-in{animation:fade-in 0.3s ease-out}
        @keyframes window-close{0%{opacity:1;transform:scaleY(1) scaleX(1)}40%{opacity:1;transform:scaleY(0.02) scaleX(1)}100%{opacity:0;transform:scaleY(0.02) scaleX(0)}}
        .animate-window-close{animation:window-close 0.7s ease-in forwards;transform-origin:center}
      `}</style>
    </div>
  );
};

export default Index;

function Caret() {
  return <span className="ml-0.5 inline-block h-[1em] w-[0.55ch] -mb-[0.1em] animate-pulse bg-emerald-300 align-middle" />;
}

function ProgressBar() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setPct((p) => p >= 100 ? 100 : p + Math.random() * 12), 120);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="flex w-full items-center gap-3 text-xs">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-emerald-500/15">
        <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-300 transition-[width] duration-150" style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
      <span className="w-10 text-right tabular-nums text-emerald-400/70">{Math.min(Math.round(pct), 100)}%</span>
    </div>
  );
}

function MatrixRain() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const fontSize = 14;
    let cols = Math.floor(w / fontSize);
    const drops: number[] = Array(cols).fill(1).map(() => Math.random() * -50);
    const chars = "アァカサタナハマヤラワ0123456789ABCDEF<>/{}#$@*".split("");
    let raf = 0;
    const draw = () => {
      ctx.fillStyle = "rgba(0,0,0,0.08)";
      ctx.fillRect(0, 0, w, h);
      ctx.font = `${fontSize}px monospace`;
      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillStyle = drops[i] * fontSize < 30 ? "rgba(220,255,235,0.9)" : "rgba(16,185,129,0.55)";
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > h && Math.random() > 0.975) drops[i] = 0;
        drops[i] += 1;
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      cols = Math.floor(w / fontSize);
      drops.length = cols;
      for (let i = 0; i < cols; i++) if (drops[i] === undefined) drops[i] = Math.random() * -50;
    };
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); };
  }, []);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 opacity-25 mix-blend-screen" aria-hidden />;
}
