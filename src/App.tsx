import React, { useState, useEffect, useRef } from "react";
import {
  Anchor, Waves, Fish, Droplets, Globe2, AlertTriangle, Compass,
  ChevronLeft, ChevronRight, Menu, X, Check, RotateCcw, Sparkles,
  ShieldCheck, Recycle, Sun, Ship, Microscope, TrendingUp, BookOpen,
  ExternalLink, Users, Leaf
} from "lucide-react";

/* ============================================================
   DESIGN TOKENS
============================================================ */
const CHAPTERS = [
  { id: "cover",  label: "Sampul",                    short: "—" },
  { id: "bab1",   label: "Laut Ada di Hidupmu",        short: "1" },
  { id: "bab2",   label: "Mengenal Wilayah Laut",      short: "2" },
  { id: "bab3",   label: "Kekayaan Laut Indonesia",    short: "3" },
  { id: "bab4",   label: "Masa Depan Kemaritiman",     short: "4" },
  { id: "bab5",   label: "Laut Kita dalam Ancaman",    short: "5" },
  { id: "bab6",   label: "Apa yang Bisa Kita Lakukan", short: "6" },
  { id: "eval",   label: "Evaluasi Pemahaman",         short: "E" },
  { id: "info",   label: "Tim Penulis",                short: "T" },
];

const DEPTH_BG = [
  "linear-gradient(180deg,#DCEEF2 0%,#BFE0E8 100%)",
  "linear-gradient(180deg,#BFE0E8 0%,#8FC6D6 100%)",
  "linear-gradient(180deg,#8FC6D6 0%,#5FA8C4 100%)",
  "linear-gradient(180deg,#5FA8C4 0%,#3D87AE 100%)",
  "linear-gradient(180deg,#3D87AE 0%,#2A6B95 100%)",
  "linear-gradient(180deg,#2A6B95 0%,#1B4E73 100%)",
  "linear-gradient(180deg,#1B4E73 0%,#123A58 100%)",
  "linear-gradient(180deg,#123A58 0%,#0B2740 100%)",
  "linear-gradient(180deg,#0B2740 0%,#071C2E 100%)",
];

const INK  = "#0B2D4D";
const SAND = "#F4ECDA";
const CORAL= "#E8A33D";
const TEAL = "#2A8C82";

/* ============================================================
   STORAGE HOOK
============================================================ */
function useStoredState(key, initial) {
  const [value, setValue] = useState(initial);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await window.storage.get(key, false);
        if (!cancelled && res?.value != null) setValue(JSON.parse(res.value));
      } catch {}
      finally { if (!cancelled) setLoaded(true); }
    })();
    return () => { cancelled = true; };
  }, [key]);
  useEffect(() => {
    if (!loaded) return;
    window.storage.set(key, JSON.stringify(value), false).catch(() => {});
  }, [key, value, loaded]);
  return [value, setValue, loaded];
}

/* ============================================================
   CROSSWORD DATA
============================================================ */
const CW_ROWS = 12, CW_COLS = 15;
const CW_WORDS = [
  { num:2,  dir:"H", row:1,  col:0,  word:"PASANG",   clue:"Naiknya permukaan air laut yang bisa dimanfaatkan jadi energi" },
  { num:4,  dir:"H", row:3,  col:0,  word:"TELUK",    clue:"Bagian laut yang menjorok ke daratan" },
  { num:5,  dir:"H", row:5,  col:0,  word:"ARLINDO",  clue:"Arus Lintas Indonesia yang mengalir dari Pasifik ke Hindia (singkatan)" },
  { num:8,  dir:"H", row:6,  col:8,  word:"SELAT",    clue:"Laut sempit di antara dua pulau, contohnya Malaka dan Lombok" },
  { num:9,  dir:"H", row:7,  col:2,  word:"TERUMBU",  clue:"Karang yang menjadi rumah bagi puluhan ribu spesies laut" },
  { num:10, dir:"H", row:8,  col:10, word:"BIRU",     clue:"Warna ekonomi laut yang berkelanjutan: ekonomi ..." },
  { num:11, dir:"H", row:9,  col:2,  word:"NELAYAN",  clue:"Sebutan untuk orang yang mencari ikan di laut" },
  { num:13, dir:"H", row:11, col:7,  word:"MANGROVE", clue:"Ekosistem pesisir Indonesia yang terluas di dunia, 3,49 juta hektare" },
  { num:1,  dir:"V", row:0,  col:3,  word:"NATUNA",   clue:"Wilayah laut Indonesia yang menjadi sengketa dengan klaim Nine-Dash Line" },
  { num:3,  dir:"V", row:1,  col:7,  word:"LAMUN",    clue:"Padang tumbuhan laut yang berperan sebagai penyerap karbon biru" },
  { num:6,  dir:"V", row:5,  col:8,  word:"DJUANDA",  clue:"Nama deklarasi tahun 1957 yang menyatukan seluruh perairan Indonesia" },
  { num:7,  dir:"V", row:5,  col:11, word:"PESISIR",  clue:"Wilayah peralihan antara daratan dan lautan" },
  { num:12, dir:"V", row:9,  col:14, word:"ZEE",      clue:"Zona laut sejauh 200 mil tempat negara berhak mengelola sumber daya (singkatan)" },
];

function buildCwSolution() {
  const grid = Array.from({ length: CW_ROWS }, () => Array(CW_COLS).fill(null));
  CW_WORDS.forEach(({ row, col, dir, word }) => {
    for (let i = 0; i < word.length; i++) {
      const r = dir === "V" ? row + i : row;
      const c = dir === "H" ? col + i : col;
      grid[r][c] = word[i];
    }
  });
  return grid;
}
const CW_SOLUTION = buildCwSolution();
function buildCwNumbers() {
  const map: Record<string, number> = {};
  CW_WORDS.forEach(({ row, col, num }) => { map[`${row}-${col}`] = num; });
  return map;
}
const CW_NUMBERS = buildCwNumbers();

/* ============================================================
   SHARED UI PRIMITIVES
============================================================ */
function ChapterTag({ n, label }: { n: number|string; label?: string }) {
  return (
    <div style={{ display:"inline-flex", alignItems:"center", gap:10, marginBottom:18 }}>
      <span style={{ fontFamily:"'Fraunces',serif", fontWeight:700, fontSize:14,
        background:INK, color:SAND, borderRadius:999, padding:"6px 16px", letterSpacing:"0.08em" }}>
        {label ?? `BAB ${n}`}
      </span>
      <span style={{ height:1, width:28, background:"rgba(255,255,255,0.5)" }} />
    </div>
  );
}

function GlassCard({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{ background:"rgba(255,255,255,0.14)", backdropFilter:"blur(10px)",
      border:"1px solid rgba(255,255,255,0.25)", borderRadius:18, padding:"20px 22px", ...style }}>
      {children}
    </div>
  );
}

function StatPill({ value, label }: { value: string; label: string }) {
  return (
    <div style={{ background:"rgba(255,255,255,0.92)", borderRadius:14, padding:"14px 18px",
      minWidth:110, textAlign:"center", boxShadow:"0 4px 14px rgba(0,0,0,0.12)" }}>
      <div style={{ fontFamily:"'Fraunces',serif", fontWeight:700, fontSize:22, color:INK }}>{value}</div>
      <div style={{ fontSize:11, color:"#4a6378", marginTop:2, lineHeight:1.3 }}>{label}</div>
    </div>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 style={{ fontFamily:"'Fraunces',serif", fontWeight:600, fontSize:19,
      color:SAND, margin:"30px 0 12px", display:"flex", alignItems:"center", gap:8 }}>
      {children}
    </h3>
  );
}

function smallBtnStyle(bg: string, color: string): React.CSSProperties {
  return { background:bg, color, border:"none", borderRadius:999, padding:"8px 14px",
    fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:12, cursor:"pointer",
    display:"flex", alignItems:"center", gap:6 };
}

const navBtnStyle: React.CSSProperties = { background:"none", border:"none", color:SAND,
  fontFamily:"Inter,sans-serif", fontWeight:600, fontSize:13, display:"flex", alignItems:"center", gap:6, cursor:"pointer" };

/* ============================================================
   CHAPTER SHELL
============================================================ */
function ChapterShell({ n, title, children, label }: {
  n: number|string; title: string; children: React.ReactNode; label?: string;
}) {
  return (
    <div style={{ padding:"40px 24px 60px", maxWidth:860, margin:"0 auto" }}>
      <ChapterTag n={n} label={label} />
      <h2 style={{ fontFamily:"'Fraunces',serif", fontWeight:600,
        fontSize:"clamp(26px,5vw,42px)", color:SAND, lineHeight:1.15, margin:"0 0 28px" }}>
        {title}
      </h2>
      {children}
    </div>
  );
}

/* ============================================================
   COVER
============================================================ */
function Cover({ goTo }: { goTo: (i: number) => void }) {
  return (
    <div style={{ minHeight:"100%", display:"flex", flexDirection:"column",
      justifyContent:"center", alignItems:"center", padding:"60px 24px", textAlign:"center" }}>
      <Waves size={46} color={SAND} strokeWidth={1.5} style={{ marginBottom:22 }} />
      <p style={{ fontFamily:"Inter,sans-serif", fontSize:13, letterSpacing:"0.3em",
        color:INK, marginBottom:18, textTransform:"uppercase", fontWeight:600 }}>
        Buku Saku Geografi Maritim
      </p>
      <h1 style={{ fontFamily:"'Fraunces',serif", fontWeight:600,
        fontSize:"clamp(36px,8vw,64px)", color:INK, lineHeight:1.08, margin:0, maxWidth:680 }}>
        Laut Kita,<br />
        <span style={{ fontStyle:"italic", color:"#1A5276" }}>Masa Depan</span> Kita
      </h1>
      <p style={{ fontFamily:"Inter,sans-serif", color:"rgba(11,45,77,0.85)",
        maxWidth:480, marginTop:22, fontSize:15, lineHeight:1.6, fontWeight:500 }}>
        Mengenal kekayaan laut Indonesia dan peran kita sebagai generasi penjaga samudra.
      </p>

      <button onClick={() => goTo(1)} style={{ marginTop:32, background:CORAL, color:INK, border:"none",
        borderRadius:999, padding:"14px 32px", fontFamily:"Inter,sans-serif", fontWeight:700,
        fontSize:15, cursor:"pointer", display:"flex", alignItems:"center", gap:8,
        boxShadow:"0 8px 24px rgba(232,163,61,0.35)" }}>
        Mulai Membaca <ChevronRight size={18} />
      </button>

      <div style={{ display:"flex", gap:20, marginTop:40, flexWrap:"wrap", justifyContent:"center" }}>
        <StatPill value="17.504" label="Pulau di Indonesia" />
        <StatPill value="6,4 jt km²" label="Luas wilayah laut" />
        <StatPill value="3 : 1" label="Rasio laut : daratan" />
      </div>
    </div>
  );
}

/* ============================================================
   BAB 1
============================================================ */
const BAB1_FACTS = [
  { icon: Fish,        title:"Ikan di Meja Makanmu",  body:"Lebih dari 60% kebutuhan protein hewani masyarakat Indonesia dipenuhi dari ikan laut." },
  { icon: Droplets,    title:"Garam di Dapurmu",       body:"Garam dibuat dari air laut yang diuapkan, namun Indonesia masih mengimpor garam." },
  { icon: Sun,         title:"Energi yang Kamu Pakai", body:"Sekitar 40% minyak dan gas Indonesia dihasilkan dari pengeboran lepas pantai." },
  { icon: Globe2,      title:"Iklim yang Kamu Rasakan",body:"Laut menyerap 93% panas berlebih di bumi dan menghasilkan 50% oksigen yang kita hirup." },
  { icon: Ship,        title:"Sarana Penghubung",       body:"Transportasi laut menghubungkan antarpulau, memudahkan distribusi makanan dan barang." },
  { icon: Waves,       title:"Liburanmu di Pantai",    body:"Destinasi bahari seperti Raja Ampat, Bunaken, Komodo, dan Wakatobi menarik jutaan wisatawan." },
];

function Bab1() {
  return (
    <ChapterShell n={1} title="Laut Ada di Hidupmu">
      {/* Quote box — background gelap agar teks terbaca */}
      <div style={{ background:"rgba(11,45,77,0.55)", border:"none",
        borderLeft:`4px solid ${CORAL}`, borderRadius:"0 14px 14px 0", padding:"16px 20px", marginBottom:28 }}>
        <p style={{ margin:0, fontFamily:"Inter,sans-serif", fontSize:15, lineHeight:1.7,
          color:SAND, fontStyle:"italic" }}>
          Tanpa kita sadari, laut selalu menjadi bagian dari kehidupan sehari-hari kita.
          Laut bukan hanya hamparan air yang luas, tetapi juga sumber kehidupan yang
          sangat penting dan dekat dengan manusia.
        </p>
      </div>

      <div style={{ display:"flex", gap:14, flexWrap:"wrap", marginBottom:28 }}>
        <StatPill value="17.504" label="Pulau di Indonesia" />
        <StatPill value="5,8 jt km²" label="Luas laut" />
        <StatPill value="3 : 1" label="Rasio laut : daratan" />
      </div>

      {/* Ilustrasi laut SVG */}
      <div style={{ background:"rgba(11,45,77,0.25)", borderRadius:16, overflow:"hidden", marginBottom:28 }}>
        <svg width="100%" height="90" viewBox="0 0 500 90">
          <defs>
            <linearGradient id="seaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5FA8C4" stopOpacity="0.6"/>
              <stop offset="100%" stopColor="#0B2D4D" stopOpacity="0.8"/>
            </linearGradient>
          </defs>
          <rect width="500" height="90" fill="url(#seaGrad)"/>
          {/* Gelombang */}
          <path d="M0 45 Q62 30 125 45 Q187 60 250 45 Q312 30 375 45 Q437 60 500 45 L500 90 L0 90Z" fill="rgba(11,45,77,0.5)"/>
          <path d="M0 38 Q83 22 166 38 Q249 54 332 38 Q415 22 500 38" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" fill="none"/>
          {/* Ikan kiri */}
          <ellipse cx="90" cy="30" rx="14" ry="8" fill="rgba(244,236,218,0.75)"/>
          <polygon points="104,30 116,24 116,36" fill="rgba(244,236,218,0.75)"/>
          <circle cx="86" cy="28" r="2" fill={INK}/>
          {/* Ikan kanan */}
          <ellipse cx="340" cy="25" rx="10" ry="6" fill={`${CORAL}BB`}/>
          <polygon points="350,25 360,20 360,30" fill={`${CORAL}BB`}/>
          <circle cx="337" cy="23" r="1.5" fill={INK}/>
          {/* Terumbu kanan */}
          <ellipse cx="420" cy="70" rx="28" ry="12" fill="rgba(42,140,130,0.5)"/>
          <ellipse cx="445" cy="72" rx="18" ry="9" fill="rgba(42,140,130,0.35)"/>
          {/* Terumbu kiri */}
          <ellipse cx="60" cy="72" rx="22" ry="10" fill="rgba(42,140,130,0.45)"/>
          <ellipse cx="38" cy="74" rx="14" ry="7" fill="rgba(42,140,130,0.3)"/>
          {/* Matahari sudut */}
          <circle cx="465" cy="18" r="12" fill="rgba(232,163,61,0.55)"/>
        </svg>
      </div>

      <SectionHeading><Anchor size={18}/> Laut dalam keseharianmu</SectionHeading>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))", gap:14 }}>
        {BAB1_FACTS.map((f, i) => (
          <div key={i} style={{ background:"rgba(11,45,77,0.45)", border:"1px solid rgba(255,255,255,0.2)", borderRadius:14, padding:"16px 18px" }}>
            <f.icon size={20} color={CORAL} style={{ marginBottom:8 }}/>
            <div style={{ fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:14, color:SAND, marginBottom:6 }}>{f.title}</div>
            <div style={{ fontFamily:"Inter,sans-serif", fontSize:13, color:"rgba(244,236,218,0.9)", lineHeight:1.6 }}>{f.body}</div>
          </div>
        ))}
      </div>
    </ChapterShell>
  );
}

/* ============================================================
   BAB 2
============================================================ */
const BAB2_ZONES = [
  { title:"Laut Teritorial",           body:"Wilayah laut selebar 12 mil dari garis dasar kepulauan. Negara memiliki kedaulatan penuh, namun kapal asing tetap punya hak lintas damai." },
  { title:"Zona Tambahan",             body:"Wilayah laut 12 mil di luar laut teritorial (total 24 mil). Negara berwenang mencegah pelanggaran keimigrasian, bea cukai, fiskal, dan karantina." },
  { title:"Landas Kontinen",           body:"Dasar laut kelanjutan alami daratan, bisa mencapai 350 mil sesuai UNCLOS 1982." },
  { title:"Perairan Kepulauan",        body:"Wilayah perairan di antara pulau-pulau dalam negara kepulauan — juga disebut perairan nusantara." },
  { title:"Perairan Pedalaman",        body:"Wilayah perairan yang dibatasi garis penutup teluk, muara, pelabuhan, dan lekukan pantai." },
  { title:"Zona Ekonomi Eksklusif",    body:"Wilayah laut sejauh 200 mil dari garis dasar. Negara berhak eksklusif eksplorasi dan pengelolaan sumber daya." },
];

function Bab2() {
  const [active, setActive] = useState(0);
  return (
    <ChapterShell n={2} title="Mengenal Wilayah Laut Indonesia">
      <GlassCard style={{ marginBottom:28 }}>
        <p style={{ margin:0, fontFamily:"Inter,sans-serif", fontSize:15, lineHeight:1.7, color:SAND }}>
          Berdasarkan UNCLOS 1982 yang diratifikasi Indonesia melalui UU No. 17 Tahun 1985,
          wilayah perairan Indonesia dibagi menjadi enam jenis. Sentuh setiap kartu untuk penjelasannya.
        </p>
      </GlassCard>

      {/* Ilustrasi zonasi */}
      <div style={{ background:"rgba(11,45,77,0.3)", borderRadius:14, padding:16, marginBottom:24 }}>
        <svg width="100%" height="70" viewBox="0 0 500 70">
          {[
            { x:0,   w:50,  color:"#5FA8C4", label:"12 mil" },
            { x:50,  w:40,  color:"#3D87AE", label:"24 mil" },
            { x:90,  w:140, color:"#2A6B95", label:"200 mil (ZEE)" },
            { x:230, w:120, color:"#1B4E73", label:"350 mil (LK)" },
          ].map((z, i) => (
            <g key={i}>
              <rect x={z.x*2} y={20} width={z.w*2} height={30} fill={z.color} opacity="0.7" rx="3"/>
              <text x={z.x*2 + z.w} y={38} textAnchor="middle" fill={SAND} fontSize="9" fontFamily="Inter,sans-serif">{z.label}</text>
            </g>
          ))}
          <rect x={0} y={15} width={8} height={40} fill={CORAL} rx="2"/>
          <text x={12} y={40} fill={CORAL} fontSize="9" fontFamily="Inter,sans-serif" fontWeight="700">Garis pantai</text>
        </svg>
        <p style={{ margin:"8px 0 0", fontFamily:"Inter,sans-serif", fontSize:11, color:"rgba(244,236,218,0.5)", textAlign:"center" }}>
          Ilustrasi zona laut Indonesia (bukan skala sebenarnya) · 1 mil laut = 1,852 km
        </p>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))", gap:10, marginBottom:18 }}>
        {BAB2_ZONES.map((z, i) => (
          <button key={i} onClick={() => setActive(i)} style={{ cursor:"pointer", textAlign:"left",
            background: active===i ? CORAL : "rgba(255,255,255,0.12)",
            color: active===i ? INK : SAND,
            border:"none", borderRadius:12, padding:"12px 14px",
            fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:13, transition:"all 0.2s" }}>
            {z.title}
          </button>
        ))}
      </div>

      <GlassCard style={{ marginBottom:28 }}>
        <h4 style={{ fontFamily:"'Fraunces',serif", color:CORAL, margin:"0 0 8px", fontSize:18 }}>{BAB2_ZONES[active].title}</h4>
        <p style={{ margin:0, fontFamily:"Inter,sans-serif", fontSize:14, lineHeight:1.7, color:SAND }}>{BAB2_ZONES[active].body}</p>
      </GlassCard>

      <SectionHeading><Compass size={18}/> Klasifikasi berdasarkan kedalaman</SectionHeading>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:12 }}>
        {[
          { t:"Zona Litoral",  d:"0 meter — tergenang saat pasang, kering saat surut, habitat berbagai hewan laut" },
          { t:"Zona Neritik",  d:"0–200 meter — masih dapat sinar matahari, kaya ikan dan tumbuhan laut" },
          { t:"Zona Bathyal",  d:"200–1.000 meter — cahaya mulai berkurang, sedikit tumbuhan" },
          { t:"Zona Abyssal",  d:">1.000 meter — sangat gelap, hewan memiliki organ penghasil cahaya sendiri" },
        ].map((z, i) => (
          <div key={i} style={{ background:"rgba(255,255,255,0.10)", borderRadius:12, padding:"14px 16px", border:"1px solid rgba(255,255,255,0.18)" }}>
            <div style={{ fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:13, color:CORAL }}>{z.t}</div>
            <div style={{ fontFamily:"Inter,sans-serif", fontSize:12.5, color:"rgba(244,236,218,0.85)", marginTop:4, lineHeight:1.5 }}>{z.d}</div>
          </div>
        ))}
      </div>

      <SectionHeading><Compass size={18}/> Klasifikasi berdasarkan bentuk</SectionHeading>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))", gap:12 }}>
        {[
          { t:"Teluk",  d:"Bagian laut yang menjorok ke daratan. Contoh: Teluk Jakarta, Teluk Tomini." },
          { t:"Selat",  d:"Laut sempit di antara dua pulau. Contoh: Selat Malaka, Selat Sunda, Selat Lombok." },
          { t:"Laut",   d:"Perairan lebih luas di antara pulau-pulau. Contoh: Laut Jawa, Laut Banda." },
        ].map((z, i) => (
          <div key={i} style={{ background:"rgba(255,255,255,0.10)", borderRadius:12, padding:"14px 16px", border:"1px solid rgba(255,255,255,0.18)" }}>
            <div style={{ fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:13, color:CORAL }}>{z.t}</div>
            <div style={{ fontFamily:"Inter,sans-serif", fontSize:12.5, color:"rgba(244,236,218,0.85)", marginTop:4, lineHeight:1.5 }}>{z.d}</div>
          </div>
        ))}
      </div>
    </ChapterShell>
  );
}

/* ============================================================
   BAB 3
============================================================ */
function Bab3() {
  return (
    <ChapterShell n={3} title="Kekayaan Laut Indonesia">
      <GlassCard style={{ marginBottom:28 }}>
        <p style={{ margin:0, fontFamily:"Inter,sans-serif", fontSize:15, lineHeight:1.7, color:SAND }}>
          Laut Indonesia dapat diibaratkan seperti "brankas raksasa" yang menyimpan kekayaan
          alam luar biasa — mulai dari ikan, minyak dan gas, hingga ekosistem pesisir penting bagi dunia.
          Kekayaan ini bukan hanya penting bagi Indonesia, tetapi juga bagi dunia.
        </p>
      </GlassCard>

      <div style={{ display:"flex", gap:14, flexWrap:"wrap", marginBottom:28 }}>
        <StatPill value="12,5 jt ton" label="Potensi tangkap ikan/tahun" />
        <StatPill value="288 GW" label="Potensi energi laut" />
        <StatPill value="2,53 jt ha" label="Luas terumbu karang" />
        <StatPill value="3,49 jt ha" label="Mangrove terluas di dunia" />
      </div>

      <SectionHeading><TrendingUp size={18}/> 4 sektor kekayaan laut</SectionHeading>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))", gap:14 }}>
        {[
          { t:"Keanekaragaman Hayati Laut", d:"Sekitar 3.000 spesies ikan, 600 spesies rumput laut, 600 jenis biota terumbu karang. Indonesia adalah pusat Coral Triangle — kawasan keanekaragaman hayati tertinggi di dunia.", icon:"🐠" },
          { t:"Ekosistem Pesisir",          d:"Mangrove 3,49 juta ha (21% total dunia) dan padang lamun 2.935 km² mendukung ekowisata, konservasi, dan budidaya perikanan.", icon:"🌱" },
          { t:"Energi Laut Terbarukan",     d:"Potensi 288 GW mencakup arus pasang surut, gelombang laut, dan angin lepas pantai di selat-selat strategis.", icon:"⚡" },
          { t:"Sumber Daya Non-hayati",     d:"Minyak, gas bumi, logam dasar, serta peluang besar di bidang kabel bawah laut, bioteknologi, dan biofarmakologi laut.", icon:"💎" },
        ].map((s, i) => (
          <GlassCard key={i}>
            <div style={{ fontSize:24, marginBottom:8 }}>{s.icon}</div>
            <div style={{ fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:14, color:CORAL, marginBottom:6 }}>{s.t}</div>
            <div style={{ fontFamily:"Inter,sans-serif", fontSize:13, color:"rgba(244,236,218,0.88)", lineHeight:1.6 }}>{s.d}</div>
          </GlassCard>
        ))}
      </div>

      <GlassCard style={{ marginTop:28, background:"rgba(232,163,61,0.12)", border:`1px solid rgba(232,163,61,0.3)` }}>
        <div style={{ fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:13, color:CORAL, marginBottom:6 }}>Potensi Blue Economy</div>
        <p style={{ margin:0, fontFamily:"Inter,sans-serif", fontSize:14, lineHeight:1.7, color:SAND }}>
          Jika dikelola optimal, ekonomi kelautan Indonesia bisa menyumbang <strong style={{ color:CORAL }}>US$ 1,338 triliun per tahun</strong> — setara 11× APBN 2023. Namun baru sekitar 30% yang terealisasi.
        </p>
      </GlassCard>
    </ChapterShell>
  );
}

/* ============================================================
   BAB 4
============================================================ */
function Bab4() {
  return (
    <ChapterShell n={4} title="Masa Depan Kemaritiman Indonesia">
      <GlassCard style={{ marginBottom:24 }}>
        <p style={{ margin:0, fontFamily:"Inter,sans-serif", fontSize:15, lineHeight:1.7, color:SAND }}>
          Sebagai negara kepulauan terbesar, Indonesia memiliki sumber daya laut yang sangat melimpah.
          Pemanfaatannya perlu dilakukan secara bijak agar memberi manfaat ekonomi sekaligus
          menjaga kelestarian lingkungan — inilah konsep <em style={{ color:CORAL }}>Blue Economy</em>.
        </p>
      </GlassCard>

      <SectionHeading><Recycle size={18}/> 5 prinsip Blue Economy</SectionHeading>
      <div style={{ display:"grid", gap:10, marginBottom:28 }}>
        {[
          ["Efisiensi Sumber Daya",      "Pemanfaatan optimal tanpa eksploitasi berlebih sehingga daya dukung lingkungan tetap terjaga."],
          ["Meminimalkan Limbah",        "Mendorong inovasi daur ulang dalam aktivitas perikanan dan budidaya."],
          ["Nilai Tambah Ganda",         "Produktivitas tinggi yang menyerap banyak tenaga kerja dan memberdayakan masyarakat."],
          ["Keterlibatan Masyarakat",    "Pembangunan kelautan yang berkeadilan dengan melibatkan partisipasi aktif masyarakat pesisir."],
          ["Inovasi dan Adaptasi",       "Teknologi untuk meningkatkan manfaat ekonomi laut sekaligus beradaptasi pada perubahan lingkungan."],
        ].map(([t, d], i) => (
          <div key={i} style={{ display:"flex", gap:12, alignItems:"flex-start",
            background:"rgba(255,255,255,0.10)", borderRadius:12, padding:"12px 16px" }}>
            <div style={{ fontFamily:"'Fraunces',serif", fontWeight:700, color:CORAL, fontSize:14 }}>
              {String(i+1).padStart(2,"0")}
            </div>
            <div>
              <div style={{ fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:13.5, color:SAND }}>{t}</div>
              <div style={{ fontFamily:"Inter,sans-serif", fontSize:12.5, color:"rgba(244,236,218,0.8)", marginTop:2, lineHeight:1.5 }}>{d}</div>
            </div>
          </div>
        ))}
      </div>

      <SectionHeading><Microscope size={18}/> Energi laut terbarukan</SectionHeading>
      <GlassCard style={{ marginBottom:24 }}>
        <p style={{ margin:"0 0 12px", fontFamily:"Inter,sans-serif", fontSize:14, color:SAND, lineHeight:1.6 }}>
          Berdasarkan UU No. 30/2007 dan Perpres No. 22/2017 (RUEN), energi laut termasuk sumber energi
          baru terbarukan. Indonesia dilalui <strong style={{ color:CORAL }}>ARLINDO</strong> (Arus Lintas Indonesia) — aliran massa air dari Samudra Pasifik ke Hindia yang menyimpan potensi 60 GW energi listrik.
        </p>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:10 }}>
          {[
            ["Energi Arus Laut",      "Memutar turbin bawah air di selat sempit seperti Selat Lombok dan Selat Alas."],
            ["Energi Gelombang Laut", "Gerakan naik-turun ombak menghasilkan listrik, contohnya di pantai selatan Jawa."],
            ["Energi Pasang Surut",   "Perubahan ketinggian air saat pasang-surut untuk menggerakkan turbin."],
            ["Energi Panas Laut",     "Perbedaan suhu permukaan dan laut dalam — potensial di perairan Sulawesi, Maluku, dan NTT."],
          ].map(([t, d], i) => (
            <div key={i} style={{ background:"rgba(255,255,255,0.08)", borderRadius:10, padding:"12px 14px" }}>
              <div style={{ fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:12.5, color:CORAL, marginBottom:4 }}>{t}</div>
              <div style={{ fontFamily:"Inter,sans-serif", fontSize:12, color:"rgba(244,236,218,0.85)", lineHeight:1.5 }}>{d}</div>
            </div>
          ))}
        </div>
      </GlassCard>

      <SectionHeading><Microscope size={18}/> Teknologi kelautan masa kini</SectionHeading>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))", gap:14, marginBottom:28 }}>
        {[
          ["Satelit & AIS",                "Melacak posisi kapal real-time untuk keselamatan pelayaran dan pengawasan ZEE."],
          ["Drone & Penginderaan Jauh",    "Memetakan dan memantau kondisi laut secara berkelanjutan."],
          ["Robot Bawah Laut (ROV)",       "Menjelajahi wilayah laut yang sulit dijangkau manusia, memetakan dasar laut."],
          ["Perikanan Berbasis Teknologi", "Sensor dan data satelit membantu nelayan menemukan daerah tangkap lebih efisien."],
        ].map(([t, d], i) => (
          <GlassCard key={i}>
            <div style={{ fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:14, color:CORAL, marginBottom:6 }}>{t}</div>
            <div style={{ fontFamily:"Inter,sans-serif", fontSize:13, color:"rgba(244,236,218,0.88)", lineHeight:1.6 }}>{d}</div>
          </GlassCard>
        ))}
      </div>

      <GlassCard style={{ background:"rgba(232,163,61,0.10)", border:`1px solid rgba(232,163,61,0.3)` }}>
        <p style={{ margin:0, fontFamily:"'Fraunces',serif", fontStyle:"italic", fontSize:16, color:SAND, lineHeight:1.6 }}>
          "Laut Indonesia bukan hanya warisan dari generasi sebelumnya, tetapi juga masa depan yang harus dijaga dan dikembangkan oleh generasi muda hari ini."
        </p>
      </GlassCard>
    </ChapterShell>
  );
}

/* ============================================================
   BAB 5
============================================================ */
function Bab5() {
  return (
    <ChapterShell n={5} title="Laut Kita dalam Ancaman">
      <GlassCard style={{ marginBottom:24 }}>
        <p style={{ margin:0, fontFamily:"Inter,sans-serif", fontSize:15, lineHeight:1.7, color:SAND }}>
          Indonesia memiliki salah satu wilayah laut terkaya di dunia. Namun berbagai aktivitas manusia
          dan perubahan lingkungan menyebabkan kondisi laut menghadapi ancaman yang semakin serius.
        </p>
      </GlassCard>

      <SectionHeading><AlertTriangle size={18} color={CORAL}/> Ancaman yang dihadapi</SectionHeading>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))", gap:14, marginBottom:28 }}>
        {[
          { t:"Pencemaran Sampah Plastik",    d:"Sebagian besar berasal dari aktivitas manusia di daratan, terbawa sungai hingga ke laut dan mencemari ekosistem pesisir.", icon:"♻️" },
          { t:"Illegal Fishing & Overfishing",d:"Penangkapan ilegal dan berlebihan menyebabkan berkurangnya populasi ikan dan mengancam keberlanjutan sumber daya perikanan.", icon:"🚫" },
          { t:"Kerusakan Mangrove & Lamun",   d:"Alih fungsi lahan mengurangi luas ekosistem penyangga pesisir yang penting bagi keseimbangan ekosistem.", icon:"🌿" },
          { t:"Perubahan Iklim & Degradasi",  d:"Kenaikan suhu laut menyebabkan coral bleaching massal. >50% terumbu karang Indonesia dalam kondisi rusak.", icon:"🌡️" },
          { t:"Kerusakan Terumbu Karang",     d:"Akibat alat tangkap destruktif, jangkar kapal, maupun peningkatan suhu laut akibat perubahan iklim.", icon:"🪸" },
        ].map(([t, d, icon]: any, i) => typeof t === "string" && (
          <div key={i} style={{ background:"rgba(11,39,64,0.35)", border:"1px solid rgba(232,163,61,0.3)", borderRadius:14, padding:"16px 18px" }}>
            <div style={{ fontSize:20, marginBottom:8 }}>{icon}</div>
            <div style={{ fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:13.5, color:CORAL, marginBottom:6 }}>{t}</div>
            <div style={{ fontFamily:"Inter,sans-serif", fontSize:13, color:"rgba(244,236,218,0.85)", lineHeight:1.6 }}>{d}</div>
          </div>
        ))}
      </div>

      <SectionHeading>Kasus nyata di Indonesia</SectionHeading>
      <div style={{ display:"grid", gap:12, marginBottom:28 }}>
        {[
          ["Laut Natuna Utara",         "Kawasan strategis yang menghadapi aktivitas kapal asing melakukan penangkapan ikan secara ilegal (Illegal Fishing)."],
          ["Raja Ampat & Wakatobi",     "Peningkatan suhu laut menyebabkan coral bleaching pada kawasan terumbu karang — mengancam ekosistem berharga dunia."],
          ["Teluk Jakarta",             "Sering menerima kiriman sampah dari sungai-sungai Jabodetabek. Saat musim hujan volume sampah meningkat drastis mengganggu ekosistem pesisir dan perikanan."],
        ].map(([loc, desc], i) => (
          <div key={i} style={{ display:"flex", gap:14, background:"rgba(255,255,255,0.08)", borderRadius:12, padding:"14px 16px", border:"1px solid rgba(255,255,255,0.15)" }}>
            <div style={{ fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:13, color:CORAL, minWidth:140, lineHeight:1.4 }}>{loc}</div>
            <div style={{ fontFamily:"Inter,sans-serif", fontSize:13, color:"rgba(244,236,218,0.85)", lineHeight:1.6 }}>{desc}</div>
          </div>
        ))}
      </div>

      <GlassCard style={{ background:"rgba(232,163,61,0.10)", border:`1px solid rgba(232,163,61,0.3)` }}>
        <div style={{ fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:13, color:CORAL, marginBottom:8 }}>
          Renungkan
        </div>
        <p style={{ margin:0, fontFamily:"Inter,sans-serif", fontStyle:"italic", fontSize:14, color:SAND, lineHeight:1.7 }}>
          Jika laut menyediakan makanan, energi, dan berbagai kebutuhan hidup manusia,
          apa yang akan terjadi jika laut terus mengalami kerusakan?
        </p>
      </GlassCard>
    </ChapterShell>
  );
}

/* ============================================================
   BAB 6
============================================================ */
function Bab6() {
  return (
    <ChapterShell n={6} title="Apa yang Bisa Kita Lakukan?">
      <div style={{ background:"rgba(11,45,77,0.55)", borderLeft:`4px solid ${TEAL}`, borderRadius:"0 14px 14px 0",
        padding:"16px 20px", marginBottom:28 }}>
        <p style={{ margin:0, fontFamily:"Inter,sans-serif", fontSize:15, lineHeight:1.7, color:SAND }}>
          Menjaga laut bukan hanya tugas pemerintah, tetapi juga tugas kita bersama.
          Yuk, mulai dari langkah kecil yang bisa kamu lakukan hari ini!
        </p>
      </div>

      <SectionHeading><ShieldCheck size={18}/> 7 langkah nyata sehari-hari</SectionHeading>
      <div style={{ display:"grid", gap:12, marginBottom:28 }}>
        {[
          ["💧","Hemat Air",                "Gunakan air secukupnya. Air kotor yang terbuang dapat mengalir ke laut dan mencemari ekosistem."],
          ["🧴","Kurangi Bahan Kimia",      "Deterjen dan pestisida dapat mencemari laut. Gunakan produk ramah lingkungan dan secukupnya."],
          ["♻️","Pilah dan Daur Ulang",     "Pisahkan sampah dan daur ulang barang yang masih bisa digunakan agar tidak berakhir di laut."],
          ["🚫","Kurangi Plastik Sekali Pakai","Bawa tumbler dan tas belanja sendiri untuk mengurangi sampah plastik yang mencemari laut."],
          ["🚴","Kurangi Polusi Udara",     "Gunakan kendaraan seperlunya. Berjalan kaki, bersepeda, atau naik transportasi umum."],
          ["🐢","Lindungi Hewan Laut",      "Jangan menangkap atau membeli hewan laut yang dilindungi. Pilih hasil laut dari sumber bertanggung jawab."],
          ["💡","Hemat Energi",             "Matikan lampu dan alat elektronik saat tidak digunakan untuk mengurangi dampak terhadap lingkungan."],
        ].map(([icon, title, desc], i) => (
          <div key={i} style={{ display:"flex", alignItems:"flex-start", gap:14,
            background:"rgba(255,255,255,0.10)", borderRadius:12, padding:"14px 16px", border:"1px solid rgba(255,255,255,0.15)" }}>
            <div style={{ fontSize:22, flexShrink:0, width:32, textAlign:"center" }}>{icon as string}</div>
            <div>
              <div style={{ fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:13.5, color:CORAL, marginBottom:4 }}>
                {(i+1).toString().padStart(2,"0")}. {title as string}
              </div>
              <div style={{ fontFamily:"Inter,sans-serif", fontSize:13, color:"rgba(244,236,218,0.88)", lineHeight:1.6 }}>{desc as string}</div>
            </div>
          </div>
        ))}
      </div>

      <SectionHeading>Mengapa laut Indonesia harus dijaga?</SectionHeading>
      <div style={{ display:"flex", flexWrap:"wrap", gap:10, marginBottom:28 }}>
        {["Habitat berbagai biota laut","Sumber pangan masyarakat","Jalan transportasi & perdagangan","Pendukung kehidupan masyarakat pesisir"].map((p, i) => (
          <span key={i} style={{ background:"rgba(255,255,255,0.12)", border:"1px solid rgba(255,255,255,0.25)",
            color:SAND, borderRadius:999, padding:"8px 16px", fontFamily:"Inter,sans-serif", fontSize:12.5 }}>{p}</span>
        ))}
      </div>

      <GlassCard style={{ background:"rgba(232,163,61,0.12)", border:`1px solid rgba(232,163,61,0.35)` }}>
        <p style={{ margin:"0 0 10px", fontFamily:"'Fraunces',serif", fontStyle:"italic", fontSize:17, color:SAND, lineHeight:1.6 }}>
          "Generasi yang tidak mengenal lautnya adalah generasi yang mudah kehilangan lautnya."
        </p>
        <p style={{ margin:0, fontFamily:"Inter,sans-serif", fontSize:13, color:"rgba(244,236,218,0.8)" }}>
          Visi Poros Maritim Dunia yang dicanangkan sejak 2014 membutuhkan generasi yang tidak hanya bangga
          dengan laut Indonesia, tetapi juga memahami, menjaga, dan mengembangkannya secara berkelanjutan.
        </p>
      </GlassCard>
    </ChapterShell>
  );
}

/* ============================================================
   CROSSWORD
============================================================ */
function Crossword({ answers, setAnswers }: { answers: Record<string,string>; setAnswers: (fn: any) => void }) {
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [checked, setChecked] = useState(false);

  const handleChange = (r: number, c: number, val: string) => {
    const ch = val.slice(-1).toUpperCase().replace(/[^A-Z]/g,"");
    setAnswers((prev: any) => ({ ...prev, [`${r}-${c}`]: ch }));
    if (ch) {
      const nextH = inputRefs.current[`${r}-${c+1}`];
      const nextV = inputRefs.current[`${r+1}-${c}`];
      if (nextH && CW_SOLUTION[r][c+1]) nextH.focus();
      else if (nextV && CW_SOLUTION[r+1]?.[c]) nextV.focus();
    }
  };

  const totalCells = CW_SOLUTION.flat().filter(Boolean).length;
  const filledCorrect = CW_WORDS.reduce((acc, w) => {
    let count = 0;
    for (let i = 0; i < w.word.length; i++) {
      const r = w.dir==="V" ? w.row+i : w.row;
      const c = w.dir==="H" ? w.col+i : w.col;
      if ((answers[`${r}-${c}`]||"") === w.word[i]) count++;
    }
    return acc + count;
  }, 0);
  const progress = Math.round((filledCorrect / totalCells) * 100);

  return (
    <GlassCard style={{ marginBottom:28 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14, flexWrap:"wrap", gap:10 }}>
        <div style={{ fontFamily:"Inter,sans-serif", fontWeight:700, color:SAND, fontSize:13 }}>
          Progres: {progress}% benar
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <button onClick={() => setChecked(true)} style={smallBtnStyle(CORAL, INK)}><Check size={14}/> Periksa</button>
          <button onClick={() => { setAnswers({}); setChecked(false); }} style={smallBtnStyle("rgba(255,255,255,0.15)", SAND)}><RotateCcw size={14}/> Ulangi</button>
        </div>
      </div>
      <div style={{ width:"100%", overflowX:"auto", paddingBottom:8 }}>
        <div style={{ display:"grid",
          gridTemplateColumns:`repeat(${CW_COLS}, minmax(26px, 34px))`,
          gridTemplateRows:`repeat(${CW_ROWS}, minmax(26px, 34px))`,
          gap:2, width:"fit-content", margin:"0 auto" }}>
          {Array.from({ length:CW_ROWS }).map((_,r) =>
            Array.from({ length:CW_COLS }).map((_,c) => {
              const solChar = CW_SOLUTION[r][c];
              if (!solChar) return <div key={`${r}-${c}`}/>;
              const key = `${r}-${c}`;
              const num = CW_NUMBERS[key];
              const val = answers[key] || "";
              const isCorrect = checked && val === solChar;
              const isWrong   = checked && val && val !== solChar;
              return (
                <div key={key} style={{ position:"relative" }}>
                  {num && <span style={{ position:"absolute", top:1, left:2, fontSize:8, color:INK, fontWeight:700, zIndex:1, pointerEvents:"none" }}>{num}</span>}
                  <input
                    ref={el => { inputRefs.current[key] = el; }}
                    value={val} maxLength={1}
                    onChange={e => handleChange(r, c, e.target.value)}
                    style={{ width:"100%", height:"100%", textAlign:"center", textTransform:"uppercase",
                      fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:14,
                      border:`1.5px solid ${isWrong ? "#D9534F" : isCorrect ? TEAL : "#0B2D4D"}`,
                      borderRadius:4,
                      background: isCorrect ? "rgba(42,140,130,0.25)" : isWrong ? "rgba(217,83,79,0.18)" : "rgba(255,255,255,0.92)",
                      color:INK, outline:"none" }}
                  />
                </div>
              );
            })
          )}
        </div>
      </div>
      {progress === 100 && (
        <div style={{ marginTop:14, textAlign:"center", color:TEAL, fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:13, display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
          <Sparkles size={16}/> Semua jawaban benar — kerja bagus!
        </div>
      )}
    </GlassCard>
  );
}

function CluesList() {
  const [tab, setTab] = useState("H");
  const filtered = CW_WORDS.filter(w => w.dir === tab).sort((a,b) => a.num - b.num);
  return (
    <GlassCard style={{ marginBottom:28 }}>
      <div style={{ display:"flex", gap:8, marginBottom:14 }}>
        {[["H","Mendatar"],["V","Menurun"]].map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} style={{
            ...smallBtnStyle(tab===k ? CORAL : "rgba(255,255,255,0.12)", tab===k ? INK : SAND), padding:"8px 18px" }}>
            {label}
          </button>
        ))}
      </div>
      <div style={{ display:"grid", gap:10 }}>
        {filtered.map(w => (
          <div key={w.num} style={{ fontFamily:"Inter,sans-serif", fontSize:13, color:"rgba(244,236,218,0.9)", lineHeight:1.5 }}>
            <strong style={{ color:CORAL }}>{w.num}.</strong> {w.clue} <span style={{ opacity:0.6 }}>({w.word.length} huruf)</span>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}

/* ============================================================
   MITOS ATAU FAKTA
============================================================ */
const MITOS_FAKTA_DATA = [
  { id:1,  pernyataan:"Indonesia memiliki garis pantai terpanjang di dunia.",                       jawaban:"mitos", penjelasan:"Garis pantai Indonesia ±81.000 km adalah terpanjang kedua di dunia, setelah Kanada (±202.000 km)." },
  { id:2,  pernyataan:"Lebih dari 60% protein hewani masyarakat Indonesia berasal dari laut.",       jawaban:"fakta", penjelasan:"Ikan laut — tuna, udang, cumi — menjadi sumber protein hewani utama bagi mayoritas masyarakat Indonesia." },
  { id:3,  pernyataan:"Nine-Dash Line China diakui oleh hukum internasional.",                       jawaban:"mitos", penjelasan:"Klaim ini tidak diakui hukum internasional dan ditolak Mahkamah Arbitrase Internasional pada 2016." },
  { id:4,  pernyataan:"Laut menghasilkan sekitar 50% oksigen yang kita hirup setiap hari.",          jawaban:"fakta", penjelasan:"Fitoplankton dan alga laut menghasilkan sekitar 50% oksigen di atmosfer bumi." },
  { id:5,  pernyataan:"Indonesia adalah penyumbang sampah plastik laut terbesar di dunia.",          jawaban:"mitos", penjelasan:"Indonesia adalah terbesar kedua. Posisi pertama ditempati China. Indonesia menyumbang ±620.000 ton/tahun." },
  { id:6,  pernyataan:"Deklarasi Djuanda membuat Indonesia diakui sebagai negara kepulauan oleh dunia.", jawaban:"fakta", penjelasan:"Deklarasi Djuanda 13 Desember 1957 menyatukan perairan antarpulau. Pengakuan resmi lewat UNCLOS 1982." },
  { id:7,  pernyataan:"ZEE memberi hak kepada negara lain untuk menangkap ikan di dalamnya.",        jawaban:"mitos", penjelasan:"ZEE memberikan Indonesia hak eksklusif mengelola SDA. Negara lain boleh melintas, tidak boleh mengeksploitasi." },
  { id:8,  pernyataan:"Indonesia memiliki 75% spesies karang dunia.",                               jawaban:"fakta", penjelasan:"Indonesia adalah jantung Coral Triangle. Sekitar 75% spesies karang yang dikenal dunia ada di perairan Indonesia." },
  { id:9,  pernyataan:"Plastik di laut terurai dalam waktu kurang dari 10 tahun.",                   jawaban:"mitos", penjelasan:"Plastik butuh 400–1.000 tahun untuk terurai. Sebelum itu plastik hancur jadi mikroplastik yang masuk rantai makanan." },
  { id:10, pernyataan:"Potensi blue economy Indonesia sudah dimanfaatkan lebih dari 70%.",           jawaban:"mitos", penjelasan:"Potensi blue economy Indonesia US$ 1.338 triliun/tahun, namun baru sekitar 30% yang terealisasi." },
];

function MitosFakta() {
  const [answers, setAnswers] = useState<Record<number,string>>({});
  const [revealed, setRevealed] = useState<Record<number,boolean>>({});

  const handleAnswer = (id: number, choice: string) => {
    if (revealed[id]) return;
    setAnswers(prev => ({ ...prev, [id]: choice }));
    setRevealed(prev => ({ ...prev, [id]: true }));
  };

  const score = MITOS_FAKTA_DATA.filter(q => answers[q.id] === q.jawaban).length;
  const allAnswered = Object.keys(revealed).length === MITOS_FAKTA_DATA.length;
  const reset = () => { setAnswers({}); setRevealed({}); };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14, marginBottom:28 }}>
      {MITOS_FAKTA_DATA.map(q => {
        const chosen = answers[q.id];
        const isRevealed = revealed[q.id];
        const isCorrect = chosen === q.jawaban;
        return (
          <div key={q.id} style={{
            background: isRevealed ? (isCorrect ? "rgba(42,140,130,0.25)" : "rgba(220,80,60,0.22)") : "rgba(255,255,255,0.10)",
            border:`1px solid ${isRevealed ? (isCorrect ? "rgba(42,140,130,0.6)" : "rgba(220,80,60,0.5)") : "rgba(255,255,255,0.2)"}`,
            borderRadius:16, padding:"16px 18px", transition:"all 0.3s ease" }}>
            <div style={{ display:"flex", gap:10, alignItems:"flex-start", marginBottom:12 }}>
              <span style={{ minWidth:24, height:24, borderRadius:"50%", background:"rgba(255,255,255,0.15)",
                display:"flex", alignItems:"center", justifyContent:"center",
                fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:11, color:SAND }}>{q.id}</span>
              <p style={{ margin:0, fontFamily:"Inter,sans-serif", fontSize:14, color:SAND, lineHeight:1.5 }}>{q.pernyataan}</p>
            </div>
            {!isRevealed ? (
              <div style={{ display:"flex", gap:10 }}>
                {["fakta","mitos"].map(opt => (
                  <button key={opt} onClick={() => handleAnswer(q.id, opt)} style={{
                    flex:1, padding:"10px 0",
                    background: opt==="fakta" ? "rgba(42,140,130,0.3)" : "rgba(220,80,60,0.3)",
                    border:`1.5px solid ${opt==="fakta" ? TEAL : "#DC503C"}`,
                    borderRadius:10, color:SAND, fontFamily:"Inter,sans-serif",
                    fontWeight:700, fontSize:13, cursor:"pointer", textTransform:"uppercase", letterSpacing:"0.06em" }}>
                    {opt==="fakta" ? "✅ Fakta" : "❌ Mitos"}
                  </button>
                ))}
              </div>
            ) : (
              <div>
                <div style={{ fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:12,
                  color: isCorrect ? "#6EE7B7" : "#FCA5A5", textTransform:"uppercase",
                  letterSpacing:"0.06em", marginBottom:6 }}>
                  {isCorrect ? "✅ Benar!" : "❌ Salah!"} — Jawaban: {q.jawaban.toUpperCase()}
                </div>
                <p style={{ margin:0, fontFamily:"Inter,sans-serif", fontSize:13, color:"rgba(244,236,218,0.85)", lineHeight:1.55 }}>{q.penjelasan}</p>
              </div>
            )}
          </div>
        );
      })}
      {allAnswered && (
        <div style={{ background:"rgba(232,163,61,0.18)", border:`1.5px solid ${CORAL}`,
          borderRadius:18, padding:"22px 20px", textAlign:"center" }}>
          <div style={{ fontFamily:"'Fraunces',serif", fontWeight:700, fontSize:32, color:CORAL, marginBottom:6 }}>
            {score}/{MITOS_FAKTA_DATA.length}
          </div>
          <div style={{ fontFamily:"Inter,sans-serif", fontSize:14, color:SAND, marginBottom:4 }}>
            {score>=9 ? "🏆 Luar biasa! Kamu benar-benar paham laut Indonesia!" :
             score>=7 ? "🌊 Bagus! Pengetahuanmu tentang laut sudah baik." :
             score>=5 ? "📖 Lumayan! Yuk baca ulang bab-babnya lagi." :
             "💪 Jangan menyerah! Coba lagi setelah baca ulang ya."}
          </div>
          <button onClick={reset} style={{ marginTop:14, background:CORAL, color:INK, border:"none",
            borderRadius:999, padding:"10px 24px", fontFamily:"Inter,sans-serif", fontWeight:700,
            fontSize:13, cursor:"pointer", display:"inline-flex", alignItems:"center", gap:6 }}>
            <RotateCcw size={14}/> Coba Lagi
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   MISI 7 HARI
============================================================ */
const MISI_LIST = [
  "Bawa botol minum atau tumbler ke sekolah",
  "Gunakan tas kain untuk berbelanja",
  "Hindari sedotan plastik sekali pakai",
  "Bawa bekal dan gunakan wadah berulang pakai",
  "Pilih jajanan tanpa kemasan plastik berlebih",
  "Catat setiap kali kamu berhasil menolak plastik",
  "Di hari ketujuh, hitung total plastik yang berhasil kamu hindari",
];

function MissionTracker({ progress, setProgress }: { progress: Record<number,boolean>; setProgress: (fn: any) => void }) {
  const completedDays = Object.values(progress).filter(Boolean).length;
  const pct = Math.round((completedDays/7)*100);
  return (
    <GlassCard style={{ marginBottom:28 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16, flexWrap:"wrap", gap:8 }}>
        <div style={{ fontFamily:"Inter,sans-serif", fontWeight:700, color:SAND, fontSize:13 }}>
          {completedDays} dari 7 hari selesai
        </div>
        <div style={{ width:160, height:8, background:"rgba(255,255,255,0.2)", borderRadius:999, overflow:"hidden" }}>
          <div style={{ width:`${pct}%`, height:"100%", background:CORAL, transition:"width 0.3s" }}/>
        </div>
      </div>
      <div style={{ display:"grid", gap:10 }}>
        {MISI_LIST.map((m, i) => {
          const day = i+1;
          const done = !!progress[day];
          return (
            <label key={day} style={{ display:"flex", alignItems:"center", gap:12, cursor:"pointer",
              background: done ? "rgba(42,140,130,0.18)" : "rgba(255,255,255,0.08)",
              border:`1px solid ${done ? "rgba(42,140,130,0.5)" : "rgba(255,255,255,0.15)"}`,
              borderRadius:12, padding:"12px 16px", transition:"all 0.2s" }}>
              <input type="checkbox" checked={done}
                onChange={() => setProgress((p: any) => ({ ...p, [day]: !p[day] }))}
                style={{ width:18, height:18, accentColor:TEAL, flexShrink:0 }}/>
              <div>
                <div style={{ fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:12, color:CORAL }}>Hari {day}</div>
                <div style={{ fontFamily:"Inter,sans-serif", fontSize:13, color:SAND,
                  textDecoration: done ? "line-through" : "none", opacity: done ? 0.7 : 1 }}>{m}</div>
              </div>
            </label>
          );
        })}
      </div>
      {completedDays === 7 && (
        <div style={{ marginTop:14, textAlign:"center", color:TEAL, fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:13, display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
          <Sparkles size={16}/> Misi 7 hari selesai — kamu sudah membuat perbedaan!
        </div>
      )}
    </GlassCard>
  );
}

/* ============================================================
   EVALUASI — 3 SLIDE TERPISAH
============================================================ */
function EvalPage({ cwAnswers, setCwAnswers, missionProgress, setMissionProgress }: {
  cwAnswers: Record<string,string>;
  setCwAnswers: (fn: any) => void;
  missionProgress: Record<number,boolean>;
  setMissionProgress: (fn: any) => void;
}) {
  const [slide, setSlide] = useState(0);
  const SLIDES = [
    { label:"Teka-teki Silang", icon:<BookOpen size={15}/> },
    { label:"Kuis Online",      icon:<ExternalLink size={15}/> },
    { label:"Misi 7 Hari",      icon:<Leaf size={15}/> },
    { label:"Mitos atau Fakta", icon:<Sparkles size={15}/> },
  ];

  return (
    <ChapterShell n="E" label="EVALUASI" title="Sejauh Mana Kamu Memahami Laut Indonesia?">
      {/* Tab navigasi */}
      <div style={{ display:"flex", gap:8, marginBottom:24, flexWrap:"wrap" }}>
        {SLIDES.map((s, i) => (
          <button key={i} onClick={() => setSlide(i)} style={{
            display:"flex", alignItems:"center", gap:6,
            background: slide===i ? CORAL : "rgba(255,255,255,0.12)",
            color: slide===i ? INK : SAND,
            border:"none", borderRadius:999, padding:"10px 18px",
            fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:13, cursor:"pointer", transition:"all 0.2s" }}>
            {s.icon} {s.label}
          </button>
        ))}
      </div>

      {/* Dot indicators */}
      <div style={{ display:"flex", gap:6, marginBottom:24, justifyContent:"center" }}>
        {SLIDES.map((_,i) => (
          <span key={i} onClick={() => setSlide(i)} style={{ width:8, height:8, borderRadius:"50%", cursor:"pointer",
            background: i===slide ? CORAL : "rgba(255,255,255,0.3)", transition:"background 0.2s" }}/>
        ))}
      </div>

      {/* Slide 0: TTS */}
      {slide === 0 && (
        <>
          <GlassCard style={{ marginBottom:20 }}>
            <p style={{ margin:0, fontFamily:"Inter,sans-serif", fontSize:14, lineHeight:1.7, color:SAND }}>
              Isi setiap kotak dengan jawaban yang tepat. Semua jawaban ada di Bab 1–6.
              Tekan <strong style={{ color:CORAL }}>Periksa</strong> untuk melihat hasilnya!
            </p>
          </GlassCard>
          <SectionHeading><BookOpen size={18}/> Teka-teki silang kemaritiman</SectionHeading>
          <Crossword answers={cwAnswers} setAnswers={setCwAnswers}/>
          <CluesList/>
        </>
      )}

      {/* Slide 1: Kuis Online */}
      {slide === 1 && (
        <>
          <GlassCard style={{ marginBottom:24 }}>
            <p style={{ margin:0, fontFamily:"Inter,sans-serif", fontSize:15, lineHeight:1.7, color:SAND }}>
              Lanjutkan tantanganmu dengan kuis online! Uji kembali pemahamanmu tentang materi
              geografi maritim yang telah dipelajari.
            </p>
          </GlassCard>
          <div style={{ textAlign:"center", padding:"40px 20px" }}>
            <div style={{ fontSize:48, marginBottom:16 }}>🎯</div>
            <h3 style={{ fontFamily:"'Fraunces',serif", color:SAND, fontSize:22, margin:"0 0 12px" }}>
              Kuis Interaktif
            </h3>
            <p style={{ fontFamily:"Inter,sans-serif", fontSize:14, color:"rgba(244,236,218,0.8)", lineHeight:1.6, marginBottom:28, maxWidth:400, margin:"0 auto 28px" }}>
              Pindai barcode atau klik tombol di bawah untuk mengikuti kuis dan menguji
              pemahamanmu tentang materi Geografi Maritim.
            </p>
            {/* QR Code visual */}
            <div style={{ display:"inline-block", background:"white", padding:16, borderRadius:16, marginBottom:24 }}>
              <svg width="120" height="120" viewBox="0 0 120 120">
                {/* QR code simplified visual */}
                <rect width="120" height="120" fill="white"/>
                <rect x="10" y="10" width="40" height="40" fill="none" stroke={INK} strokeWidth="3"/>
                <rect x="15" y="15" width="30" height="30" fill={INK}/>
                <rect x="70" y="10" width="40" height="40" fill="none" stroke={INK} strokeWidth="3"/>
                <rect x="75" y="15" width="30" height="30" fill={INK}/>
                <rect x="10" y="70" width="40" height="40" fill="none" stroke={INK} strokeWidth="3"/>
                <rect x="15" y="75" width="30" height="30" fill={INK}/>
                {[0,1,2,3,4,5,6].map(r => [0,1,2,3,4,5,6].map(c => {
                  if (r<3 && c<3) return null;
                  if (r<3 && c>3) return null;
                  if (r>3 && c<3) return null;
                  const rand = (r*7+c*3+r+c) % 3;
                  return rand===0 ? <rect key={`${r}-${c}`} x={10+c*14} y={10+r*14} width="12" height="12" fill={INK} rx="1"/> : null;
                }))}
              </svg>
            </div>
            <div style={{ marginBottom:8 }}>
              <a href="https://wayground.com/join?gc=63879881&source=liveDashboard"
                target="_blank" rel="noopener noreferrer"
                style={{ display:"inline-flex", alignItems:"center", gap:10, background:CORAL, color:INK,
                  borderRadius:999, padding:"14px 32px", fontFamily:"Inter,sans-serif",
                  fontWeight:700, fontSize:15, textDecoration:"none",
                  boxShadow:"0 8px 24px rgba(232,163,61,0.35)" }}>
                Buka Kuis Sekarang <ExternalLink size={18}/>
              </a>
            </div>
            <p style={{ fontFamily:"Inter,sans-serif", fontSize:12, color:"rgba(244,236,218,0.5)", marginTop:12 }}>
              Kode: 63879881 · wayground.com
            </p>
          </div>
        </>
      )}

      {/* Slide 2: Misi 7 Hari */}
      {slide === 2 && (
        <>
          <GlassCard style={{ marginBottom:24 }}>
            <p style={{ margin:0, fontFamily:"Inter,sans-serif", fontSize:15, lineHeight:1.7, color:SAND }}>
              Setiap tahun, <strong style={{ color:CORAL }}>620.000 ton</strong> sampah plastik dari Indonesia berakhir di laut.
              Selama tujuh hari ke depan, kurangi kontribusimu terhadap jumlah itu!
            </p>
          </GlassCard>
          <SectionHeading><Leaf size={18}/> 7 Days Without Plastic</SectionHeading>
          <MissionTracker progress={missionProgress} setProgress={setMissionProgress}/>
        </>
      )}

      {/* Slide 3: Mitos atau Fakta */}
      {slide === 3 && (
        <>
          <GlassCard style={{ marginBottom:24 }}>
            <p style={{ margin:0, fontFamily:"Inter,sans-serif", fontSize:15, lineHeight:1.7, color:SAND }}>
              Uji pemahamanmu! Pilih <strong style={{ color:TEAL }}>FAKTA</strong> atau <strong style={{ color:"#DC503C" }}>MITOS</strong> untuk setiap pernyataan.
              Penjelasan akan muncul setelah kamu menjawab.
            </p>
          </GlassCard>
          <SectionHeading><Sparkles size={18}/> Mitos atau Fakta?</SectionHeading>
          <MitosFakta/>
        </>
      )}

      {/* Aktivitas lanjutan */}
      {slide === 0 && (
        <GlassCard>
          <div style={{ fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:13, color:CORAL, marginBottom:10, textTransform:"uppercase", letterSpacing:"0.05em" }}>
            Aktivitas lanjutan (offline)
          </div>
          <div style={{ display:"grid", gap:8, fontFamily:"Inter,sans-serif", fontSize:13, color:"rgba(244,236,218,0.88)", lineHeight:1.6 }}>
            <div>• <strong style={{ color:SAND }}>Peta konsep</strong> — gambarkan peran laut dalam kehidupanmu sehari-hari di kertas.</div>
            <div>• <strong style={{ color:SAND }}>Diskusi kelompok</strong> — bahas kontribusi yang sudah kalian lakukan untuk menjaga laut.</div>
            <div>• <strong style={{ color:SAND }}>Proyek kampanye</strong> — buat ajakan peduli maritim di media sosial komunitasmu.</div>
          </div>
        </GlassCard>
      )}
    </ChapterShell>
  );
}

/* ============================================================
   TIM PENULIS
============================================================ */
const TIM = [
  { nama:"Edies Rizqi Adelia",          nim:"1402623007", inisial:"EA" },
  { nama:"Maulida Afna Musoffa",        nim:"1402623058", inisial:"MA" },
  { nama:"Nazhirah Adilah",             nim:"1402623033", inisial:"NA" },
  { nama:"Retno Dewi Uswatunhasanah",   nim:"1402623078", inisial:"RD" },
  { nama:"Shinta Ester Debora",         nim:"1402623034", inisial:"SE" },
  { nama:"Yustia Wiranti",              nim:"1402623075", inisial:"YW" },
];

const AVATAR_COLORS = ["#2A6B95","#2A8C82","#E8A33D","#7B4CA5","#C05050","#3D87AE"];

function TimPenulis() {
  return (
    <ChapterShell n="T" label="TIM PENULIS" title="Tim Penulis">
      {/* Dosen */}
      <GlassCard style={{ marginBottom:28, textAlign:"center" }}>
        <div style={{ width:72, height:72, borderRadius:"50%", background:"rgba(232,163,61,0.25)",
          border:`2px solid ${CORAL}`, margin:"0 auto 12px",
          display:"flex", alignItems:"center", justifyContent:"center",
          fontFamily:"'Fraunces',serif", fontWeight:700, fontSize:22, color:CORAL }}>LK</div>
        <div style={{ fontFamily:"'Fraunces',serif", fontWeight:700, fontSize:18, color:SAND, marginBottom:4 }}>
          Lia Kusumawati, S.Si., M.Eng.
        </div>
        <div style={{ fontFamily:"Inter,sans-serif", fontSize:12, color:"rgba(244,236,218,0.6)" }}>Dosen Pengampu · Geografi Maritim</div>
      </GlassCard>

      {/* Anggota */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:14 }}>
        {TIM.map((m, i) => (
          <GlassCard key={i} style={{ textAlign:"center" }}>
            <div style={{ width:56, height:56, borderRadius:"50%", background:AVATAR_COLORS[i],
              margin:"0 auto 10px", display:"flex", alignItems:"center", justifyContent:"center",
              fontFamily:"'Fraunces',serif", fontWeight:700, fontSize:18, color:"white" }}>
              {m.inisial}
            </div>
            <div style={{ fontFamily:"Inter,sans-serif", fontWeight:700, fontSize:14, color:SAND, marginBottom:4, lineHeight:1.3 }}>{m.nama}</div>
            <div style={{ fontFamily:"Inter,sans-serif", fontSize:12, color:"rgba(244,236,218,0.55)" }}>{m.nim}</div>
          </GlassCard>
        ))}
      </div>

      <GlassCard style={{ marginTop:28, textAlign:"center" }}>
        <p style={{ margin:"0 0 6px", fontFamily:"Inter,sans-serif", fontSize:13, color:"rgba(244,236,218,0.7)" }}>
          Program Studi Pendidikan Geografi<br/>
          Fakultas Ilmu Sosial dan Hukum<br/>
          Universitas Negeri Jakarta · 2026
        </p>
        <p style={{ margin:"12px 0 0", fontFamily:"'Fraunces',serif", fontStyle:"italic", fontSize:16, color:CORAL }}>
          "Dari laut kita hidup. Untuk laut kita bergerak."
        </p>
      </GlassCard>
    </ChapterShell>
  );
}

/* ============================================================
   APP SHELL
============================================================ */
export default function App() {
  const [chapterIdx, setChapterIdx] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cwAnswers, setCwAnswers] = useStoredState("cw-answers", {});
  const [missionProgress, setMissionProgress] = useStoredState("mission-progress", {});
  const scrollRef = useRef<HTMLDivElement>(null);

  const goTo = (i: number) => {
    setChapterIdx(i);
    setMenuOpen(false);
    scrollRef.current?.scrollTo({ top:0, behavior:"smooth" });
  };

  const renderChapter = () => {
    switch (chapterIdx) {
      case 0: return <Cover goTo={goTo}/>;
      case 1: return <Bab1/>;
      case 2: return <Bab2/>;
      case 3: return <Bab3/>;
      case 4: return <Bab4/>;
      case 5: return <Bab5/>;
      case 6: return <Bab6/>;
      case 7: return <EvalPage cwAnswers={cwAnswers as any} setCwAnswers={setCwAnswers} missionProgress={missionProgress as any} setMissionProgress={setMissionProgress}/>;
      case 8: return <TimPenulis/>;
      default: return null;
    }
  };

  return (
    <div style={{ width:"100%", height:"100vh", display:"flex", fontFamily:"Inter,sans-serif", overflow:"hidden" }}>
      {/* Sidebar desktop */}
      <aside style={{ width:240, flexShrink:0, background:"#0B2740", padding:"28px 18px",
        display:"none", flexDirection:"column", gap:4 }} className="lk-sidebar">
        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:28, padding:"0 8px" }}>
          <Waves size={20} color={CORAL}/>
          <span style={{ fontFamily:"'Fraunces',serif", fontWeight:700, color:SAND, fontSize:15 }}>Laut Kita</span>
        </div>
        {CHAPTERS.map((c, i) => (
          <button key={c.id} onClick={() => goTo(i)} style={{ display:"flex", alignItems:"center", gap:10, textAlign:"left",
            background: chapterIdx===i ? "rgba(232,163,61,0.16)" : "transparent",
            border:"none", borderLeft: chapterIdx===i ? `3px solid ${CORAL}` : "3px solid transparent",
            color: chapterIdx===i ? CORAL : "rgba(244,236,218,0.7)",
            padding:"10px 12px", borderRadius:8, cursor:"pointer",
            fontFamily:"Inter,sans-serif", fontWeight: chapterIdx===i ? 700 : 500, fontSize:13 }}>
            <span style={{ width:18, textAlign:"center", fontSize:11, opacity:0.7 }}>{c.short}</span>
            {c.label}
          </button>
        ))}
      </aside>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{ position:"fixed", inset:0, background:"rgba(11,39,64,0.97)", zIndex:50,
          display:"flex", flexDirection:"column", padding:"24px 20px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:30 }}>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <Waves size={20} color={CORAL}/>
              <span style={{ fontFamily:"'Fraunces',serif", fontWeight:700, color:SAND, fontSize:16 }}>Daftar Bab</span>
            </div>
            <button onClick={() => setMenuOpen(false)} style={{ background:"none", border:"none", color:SAND, cursor:"pointer" }}>
              <X size={26}/>
            </button>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
            {CHAPTERS.map((c, i) => (
              <button key={c.id} onClick={() => goTo(i)} style={{ display:"flex", alignItems:"center", gap:14, textAlign:"left",
                background: chapterIdx===i ? "rgba(232,163,61,0.16)" : "transparent",
                border:"none", color: chapterIdx===i ? CORAL : SAND,
                padding:"14px 14px", borderRadius:10, cursor:"pointer",
                fontFamily:"Inter,sans-serif", fontWeight: chapterIdx===i ? 700 : 500, fontSize:15 }}>
                <span style={{ width:22, textAlign:"center", fontSize:13, opacity:0.7 }}>{c.short}</span>
                {c.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main content */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", height:"100vh", position:"relative" }}>
        {/* Topbar mobile */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
          padding:"14px 18px", background:"rgba(11,39,64,0.9)", backdropFilter:"blur(8px)",
          position:"relative", zIndex:10 }} className="lk-topbar">
          <button onClick={() => setMenuOpen(true)} style={{ background:"none", border:"none", color:SAND, cursor:"pointer", display:"flex", alignItems:"center", gap:8 }}>
            <Menu size={22}/>
            <span style={{ fontFamily:"Inter,sans-serif", fontSize:12, fontWeight:600 }}>
              {["—","1","2","3","4","5","6","E","T"][chapterIdx] !== "—"
                ? `Bab ${["—","1","2","3","4","5","6","E","T"][chapterIdx]}`
                : "Sampul"}
            </span>
          </button>
          <span style={{ fontFamily:"'Fraunces',serif", fontWeight:700, color:SAND, fontSize:14, display:"flex", alignItems:"center", gap:6 }}>
            <Waves size={16} color={CORAL}/> Laut Kita
          </span>
        </div>

        {/* Content */}
        <div ref={scrollRef} style={{ flex:1, overflowY:"auto",
          background:DEPTH_BG[Math.min(chapterIdx, DEPTH_BG.length-1)],
          transition:"background 0.6s ease" }}>
          {renderChapter()}
        </div>

        {/* Bottom nav */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
          padding:"14px 20px", background:"rgba(11,39,64,0.92)", backdropFilter:"blur(8px)" }}>
          <button onClick={() => goTo(Math.max(0, chapterIdx-1))} disabled={chapterIdx===0}
            style={{ ...navBtnStyle, opacity: chapterIdx===0 ? 0.3 : 1, cursor: chapterIdx===0 ? "default":"pointer" }}>
            <ChevronLeft size={16}/> Sebelumnya
          </button>
          <div style={{ display:"flex", gap:5 }}>
            {CHAPTERS.map((_,i) => (
              <span key={i} onClick={() => goTo(i)} style={{ width:6, height:6, borderRadius:"50%", cursor:"pointer",
                background: i===chapterIdx ? CORAL : "rgba(255,255,255,0.3)" }}/>
            ))}
          </div>
          <button onClick={() => goTo(Math.min(CHAPTERS.length-1, chapterIdx+1))}
            disabled={chapterIdx===CHAPTERS.length-1}
            style={{ ...navBtnStyle, opacity: chapterIdx===CHAPTERS.length-1 ? 0.3:1, cursor: chapterIdx===CHAPTERS.length-1 ? "default":"pointer" }}>
            Selanjutnya <ChevronRight size={16}/>
          </button>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,600;0,700;1,600&family=Inter:wght@400;500;600;700&display=swap');
        @media (min-width:900px) { .lk-sidebar{display:flex!important;} .lk-topbar{display:none!important;} }
        ::-webkit-scrollbar{width:8px;} ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.2);border-radius:4px;}
        input:focus{outline:2px solid #E8A33D!important;outline-offset:1px;}
        button:focus-visible{outline:2px solid #E8A33D;outline-offset:2px;}
      `}</style>
    </div>
  );
}
