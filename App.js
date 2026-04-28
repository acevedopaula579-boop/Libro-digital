import { useState, useEffect, useCallback } from "react";

// ─────────────────────────────────────────────
// GLOBAL STYLES
// ─────────────────────────────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&family=EB+Garamond:ital,wght@0,400;0,500;1,400&family=Lato:wght@300;400;700&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .page-l { background: #F6EDD8; }
  .page-r { background: #F0E6CC; }

  .book-anim { transition: opacity 0.3s ease, transform 0.3s ease; }
  .book-out   { opacity: 0; transform: perspective(1200px) rotateY(-8deg) scale(0.98); }
  .book-in    { animation: bookIn 0.4s ease-out forwards; }
  @keyframes bookIn {
    from { opacity: 0; transform: perspective(1200px) rotateY(8deg) scale(0.98); }
    to   { opacity: 1; transform: perspective(1200px) rotateY(0deg) scale(1); }
  }

  .acc-row { cursor: pointer; transition: background 0.18s; }
  .acc-row:hover { filter: brightness(0.96); }

  .tip { position: relative; cursor: help; border-bottom: 1px dotted #8B4513; color: #8B4513; font-style: normal; }
  .tip:hover .tip-box { opacity:1; pointer-events:auto; transform: translateY(0); }
  .tip-box {
    position: absolute; bottom: calc(100% + 6px); left: 50%; transform: translateX(-50%) translateY(4px);
    background: #2A1305; color: #F6EDD8; padding: 8px 12px; border-radius: 8px;
    font-size: 11px; width: 190px; line-height: 1.55; opacity: 0; pointer-events: none;
    transition: opacity 0.2s, transform 0.2s; z-index: 200;
    font-family: 'Lato', sans-serif; font-weight: 400; font-style: normal;
    white-space: normal; text-align: left;
  }
  .tip-box::after {
    content:''; position:absolute; top:100%; left:50%; transform:translateX(-50%);
    border:5px solid transparent; border-top-color:#2A1305;
  }

  .toc-btn { background:none; border:none; cursor:pointer; display:flex; align-items:center; gap:10px; width:100%; padding:9px 8px; border-radius:6px; transition:background 0.18s; }
  .toc-btn:hover { background: rgba(139,69,19,0.08); }

  .pg-num { font-family:'EB Garamond',serif; font-size:12px; color:#9A7A50; font-style:italic; }
  .ornament { color:#C9952A; font-size:18px; letter-spacing:2px; }

  ::-webkit-scrollbar { width:4px; }
  ::-webkit-scrollbar-track { background:transparent; }
  ::-webkit-scrollbar-thumb { background:#C9952A50; border-radius:2px; }

  strong { color: #2A1305; }
  em { color: #5A3A10; }
`;

// ─────────────────────────────────────────────
// TOOLTIP
// ─────────────────────────────────────────────
function T({ children, def }) {
  return (
    <span className="tip">
      {children}
      <span className="tip-box">{def}</span>
    </span>
  );
}

// ─────────────────────────────────────────────
// ACCORDION ROW
// ─────────────────────────────────────────────
function ARow({ line, measure, rights, color, idx }) {
  const [open, setOpen] = useState(false);
  const bg = idx % 2 === 0 ? "rgba(246,237,216,0.9)" : "rgba(240,230,208,0.9)";
  return (
    <div style={{ borderBottom: "1px solid rgba(58,31,10,0.1)" }}>
      <div className="acc-row" onClick={() => setOpen(o => !o)}
        style={{ display:"grid", gridTemplateColumns:"1fr 1.6fr 18px", gap:6, padding:"9px 10px", background: open ? `${color}18` : bg, alignItems:"start" }}>
        <span style={{ fontFamily:"'EB Garamond',serif", fontSize:13, color:"#3A1F0A", fontStyle:"italic", lineHeight:1.5 }}>{line}</span>
        <span style={{ fontFamily:"'Lato',sans-serif", fontSize:12, color:"#5A3A10", lineHeight:1.5 }}>{measure}</span>
        <span style={{ fontSize:10, color:open ? color:"#8A6A40", marginTop:2, transition:"color 0.2s" }}>{open?"▲":"▼"}</span>
      </div>
      {open && (
        <div style={{ padding:"10px 12px 12px 20px", background:`${color}0C`, borderLeft:`3px solid ${color}` }}>
          <div style={{ fontFamily:"'Lato',sans-serif", fontSize:10, fontWeight:700, color:color, textTransform:"uppercase", letterSpacing:"0.12em", marginBottom:5 }}>
            Derechos garantizados:
          </div>
          <p style={{ fontFamily:"'EB Garamond',serif", fontSize:13.5, color:"#2A1305", lineHeight:1.7 }}>{rights}</p>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// PAGE BUILDING BLOCKS
// ─────────────────────────────────────────────
function Divider({ color="#C9952A" }) {
  return <div style={{ height:2, background:`linear-gradient(90deg,transparent,${color},transparent)`, margin:"14px 0" }} />;
}
function ChapLabel({ text, color="#B84A1E" }) {
  return <div style={{ fontFamily:"'Lato',sans-serif", fontSize:10, letterSpacing:"0.32em", color, textTransform:"uppercase", marginBottom:4 }}>{text}</div>;
}
function PageH2({ children }) {
  return <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:22, color:"#2A1305", lineHeight:1.3, marginBottom:14 }}>{children}</h2>;
}
function CallOut({ color="#C9952A", icon, title, children }) {
  return (
    <div style={{ background:`${color}0D`, border:`1px solid ${color}35`, borderRadius:8, padding:"14px 16px", marginTop:14 }}>
      {title && <div style={{ fontFamily:"'Lato',sans-serif", fontSize:10, fontWeight:700, color, textTransform:"uppercase", letterSpacing:"0.15em", marginBottom:7 }}>{icon} {title}</div>}
      <div style={{ fontFamily:"'EB Garamond',serif", fontSize:14, color:"#3A1F0A", lineHeight:1.8 }}>{children}</div>
    </div>
  );
}

// ─────────────────────────────────────────────
// PAGES
// ─────────────────────────────────────────────

function CoverL() {
  return (
    <div style={{ height:"100%", background:"linear-gradient(160deg,#3A1F0A 0%,#1A0D04 100%)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"44px 32px", position:"relative", overflow:"hidden" }}>
      {[200,140,90].map((s,i)=>(
        <div key={i} style={{ position:"absolute", width:s, height:s, borderRadius:"50%", border:`1px solid rgba(201,149,42,${0.12-i*0.03})`, top:`${10+i*25}%`, right:`${-20+i*10}%` }} />
      ))}
      <div style={{ fontSize:10, letterSpacing:"0.42em", color:"#C9952A80", fontFamily:"'Lato',sans-serif", textTransform:"uppercase", marginBottom:28 }}>República de Colombia</div>
      <Divider />
      <div style={{ fontSize:56, margin:"20px 0" }}>🕊️</div>
      <Divider />
      <h1 style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:26, color:"#F6EDD8", textAlign:"center", lineHeight:1.35, margin:"20px 0 10px" }}>
        Libro de los Derechos y las Garantías de las Víctimas
      </h1>
      <p style={{ fontFamily:"'Playfair Display',serif", fontStyle:"italic", fontSize:19, color:"#C9952A", marginBottom:28 }}>en Colombia</p>
      <p style={{ fontFamily:"'EB Garamond',serif", fontSize:13, color:"#7A5A30", textAlign:"center", lineHeight:1.9 }}>
        Ley 1448 de 2011 · Decretos Ley Étnicos<br/>CONPES 4031 de 2021 · Ley 2421 de 2024
      </p>
    </div>
  );
}

function CoverR() {
  return (
    <div className="page-r" style={{ height:"100%", padding:"40px 30px", display:"flex", flexDirection:"column", justifyContent:"space-between" }}>
      <div>
        <div style={{ fontFamily:"'Playfair Display',serif", fontSize:18, fontWeight:700, color:"#2A1305", borderBottom:"2px solid #C9952A", paddingBottom:10, marginBottom:20 }}>
          Sobre este libro
        </div>
        <p style={{ fontFamily:"'EB Garamond',serif", fontSize:15, color:"#2A1305", lineHeight:1.95, marginBottom:18 }}>
          Este libro pedagógico fue diseñado para que <em>todas las personas</em> puedan conocer los derechos y garantías que el Estado colombiano reconoce a las víctimas del conflicto armado.
        </p>
        <CallOut color="#8B4513" icon="📖" title="Cómo usar este libro">
          <ul style={{ paddingLeft:18, lineHeight:2.1 }}>
            <li>Usa las flechas <strong>← →</strong> para pasar páginas</li>
            <li>Haz clic en la <strong>Tabla de Contenidos</strong> para saltar a un capítulo</li>
            <li>Toca las filas <strong>▼</strong> en las tablas para ampliar derechos</li>
            <li>Pasa el cursor sobre los <span style={{color:"#8B4513",borderBottom:"1px dotted #8B4513"}}>términos subrayados</span> para ver definiciones</li>
          </ul>
        </CallOut>
      </div>
      <p style={{ fontFamily:"'Playfair Display',serif", fontStyle:"italic", fontSize:13, color:"#9A7A50", textAlign:"center", borderTop:"1px solid rgba(58,31,10,0.12)", paddingTop:14, lineHeight:1.8 }}>
        "La memoria es el primer camino hacia la reparación"
      </p>
    </div>
  );
}

function TOCL({ onNav }) {
  const chs = [
    { n:"I",    t:"La Política Pública de Víctimas",         s:2, c:"#B84A1E" },
    { n:"II",   t:"Objetivo de la Política",                 s:3, c:"#2A6B4A" },
    { n:"III",  t:"Componente de Verdad",                    s:4, c:"#8B4513" },
    { n:"IV",   t:"Componente de Justicia",                  s:5, c:"#1A3A5C" },
    { n:"V",    t:"Prevención y Protección",                 s:6, c:"#2A5C2A" },
    { n:"VI",   t:"Atención y Asistencia",                   s:7, c:"#5C3A7A" },
    { n:"VII",  t:"Reparación Integral",                     s:8, c:"#7A2A2A" },
    { n:"VIII", t:"Síntesis Final",                          s:9, c:"#3A5A3A" },
  ];
  return (
    <div className="page-l" style={{ height:"100%", padding:"36px 28px" }}>
      <ChapLabel text="Índice" />
      <PageH2>Tabla de Contenidos</PageH2>
      <Divider />
      <div style={{ display:"flex", flexDirection:"column", gap:2, marginTop:8 }}>
        {chs.map((c,i)=>(
          <button key={i} className="toc-btn" onClick={()=>onNav(c.s)}>
            <span style={{ fontFamily:"'Playfair Display',serif", fontSize:14, color:c.c, minWidth:28, textAlign:"right", fontStyle:"italic" }}>{c.n}</span>
            <span style={{ flex:1, borderBottom:"1px dotted rgba(58,31,10,0.2)", height:1 }} />
            <span style={{ fontFamily:"'EB Garamond',serif", fontSize:14, color:"#2A1305", textAlign:"right", flex:"0 0 68%" }}>{c.t}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function TOCR() {
  return (
    <div className="page-r" style={{ height:"100%", padding:"36px 28px", display:"flex", flexDirection:"column", justifyContent:"center" }}>
      <ChapLabel text="Presentación" color="#2A6B4A" />
      <PageH2>Bienvenida</PageH2>
      <Divider color="#2A6B4A" />
      <p style={{ fontFamily:"'EB Garamond',serif", fontSize:15, color:"#2A1305", lineHeight:1.95, marginBottom:16 }}>
        La <strong>Política Nacional de Atención y Reparación Integral a las Víctimas</strong> es el marco institucional con el que el Estado colombiano reconoce, atiende y repara a quienes han sufrido las consecuencias del conflicto armado.
      </p>
      <p style={{ fontFamily:"'EB Garamond',serif", fontSize:15, color:"#2A1305", lineHeight:1.95, marginBottom:22 }}>
        Este libro recorre sus <strong>cinco componentes fundamentales</strong>, explicando los derechos garantizados en cada uno y las medidas diseñadas para hacerlos efectivos.
      </p>
      <div style={{ borderLeft:"3px solid #C9952A", paddingLeft:16, fontFamily:"'Playfair Display',serif", fontStyle:"italic", fontSize:15, color:"#5A3A10", lineHeight:1.85 }}>
        "La reparación no es solo un acto jurídico. Es el reconocimiento de la dignidad de cada víctima."
      </div>
    </div>
  );
}

function Ch1L() {
  return (
    <div className="page-l" style={{ height:"100%", padding:"36px 28px", overflow:"auto" }}>
      <ChapLabel text="Capítulo I" />
      <PageH2>La Política Pública de Víctimas</PageH2>
      <Divider />
      <p style={{ fontFamily:"'EB Garamond',serif", fontSize:15, color:"#2A1305", lineHeight:1.95, marginBottom:14 }}>
        La <strong>Política Nacional de Atención y Reparación Integral a las Víctimas</strong> se origina en la <T def="Conocida como 'Ley de Víctimas y Restitución de Tierras', expedida el 10 de junio de 2011.">Ley 1448 de 2011</T>, complementada por los Decretos Ley Étnicos y fortalecida por la <T def="Ley expedida en 2024 que actualiza y fortalece el marco de atención a víctimas en Colombia.">Ley 2421 de 2024</T>.
      </p>
      <p style={{ fontFamily:"'EB Garamond',serif", fontSize:15, color:"#2A1305", lineHeight:1.95, marginBottom:18 }}>
        El <T def="Consejo Nacional de Política Económica y Social. El Documento 4031 de 2021 optimizó el acceso de las víctimas a las medidas integrales.">CONPES 4031 de 2021</T> estableció como objetivo principal <em>optimizar el acceso de las víctimas</em> a las medidas de prevención, protección, atención, asistencia y reparación integral.
      </p>
      <CallOut color="#C9952A" icon="⚖️" title="Marco Normativo">
        {[["Ley 1448 de 2011","Base de la política"],["Decretos Ley Étnicos","Complemento étnico"],["CONPES 4031 de 2021","Optimización del acceso"],["Ley 2421 de 2024","Fortalecimiento reciente"]].map(([l,d])=>(
          <div key={l} style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
            <span style={{ color:"#B84A1E", fontWeight:500 }}>{l}</span>
            <span style={{ color:"#6A4A20", fontSize:13 }}>{d}</span>
          </div>
        ))}
      </CallOut>
    </div>
  );
}

function Ch1R() {
  return (
    <div className="page-r" style={{ height:"100%", padding:"36px 28px", display:"flex", flexDirection:"column", justifyContent:"center" }}>
      <ChapLabel text="Pilares Fundamentales" />
      <PageH2>Dos pilares esenciales</PageH2>
      <Divider />
      {[
        { l:"A", c:"#B84A1E", t:"Garantías Básicas", txt:"Busca garantizar la <strong>verdad, la justicia, la reparación y la no repetición</strong> de los hechos victimizantes." },
        { l:"B", c:"#2A6B4A", t:"Asistencia Técnica", txt:"Visibiliza y promueve los esfuerzos institucionales para brindar asistencia técnica, completa y <strong>adaptada a las necesidades territoriales</strong> de cada víctima." },
      ].map((p,i)=>(
        <div key={i} style={{ display:"flex", gap:14, marginBottom:18, background:`${p.c}08`, border:`1px solid ${p.c}28`, borderRadius:12, padding:"18px 16px" }}>
          <div style={{ minWidth:44, height:44, borderRadius:"50%", background:p.c, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:20, color:"#fff", flexShrink:0 }}>{p.l}</div>
          <div>
            <div style={{ fontFamily:"'Lato',sans-serif", fontSize:10, fontWeight:700, color:p.c, textTransform:"uppercase", letterSpacing:"0.12em", marginBottom:5 }}>{p.t}</div>
            <p style={{ fontFamily:"'EB Garamond',serif", fontSize:14, color:"#2A1305", lineHeight:1.8 }} dangerouslySetInnerHTML={{__html:p.txt}} />
          </div>
        </div>
      ))}
      <p style={{ fontFamily:"'EB Garamond',serif", fontStyle:"italic", fontSize:13, color:"#8A6A40", textAlign:"center", borderTop:"1px solid rgba(58,31,10,0.12)", paddingTop:14 }}>
        Estos dos pilares sostienen toda la estructura de la política pública.
      </p>
    </div>
  );
}

function Ch2L() {
  return (
    <div className="page-l" style={{ height:"100%", padding:"36px 28px", display:"flex", flexDirection:"column", justifyContent:"center" }}>
      <ChapLabel text="Capítulo II" color="#2A6B4A" />
      <PageH2>Objetivo de la Política</PageH2>
      <Divider color="#2A6B4A" />
      <div style={{ background:"rgba(42,107,74,0.07)", borderLeft:"4px solid #2A6B4A", borderRadius:"0 10px 10px 0", padding:"26px 22px", marginBottom:18, position:"relative" }}>
        <div style={{ position:"absolute", top:-10, left:14, fontSize:44, color:"#2A6B4A", opacity:0.18, lineHeight:1, fontFamily:"serif" }}>"</div>
        <p style={{ fontFamily:"'EB Garamond',serif", fontStyle:"italic", fontSize:15.5, color:"#2A1305", lineHeight:1.95 }}>
          Garantizar la <strong>protección efectiva</strong> de los derechos de las víctimas del conflicto armado, mediante la implementación de medidas integrales de atención, asistencia y reparación, que contribuyan a la verdad, la justicia, la reparación y las garantías de no repetición.
        </p>
      </div>
      <p style={{ fontFamily:"'EB Garamond',serif", fontSize:14, color:"#5A3A10", lineHeight:1.8 }}>
        Este objetivo es el <em>norte</em> de toda la política pública y orienta cada una de sus medidas e intervenciones institucionales.
      </p>
    </div>
  );
}

function Ch2R() {
  const enf = [
    { n:"Diferencial", i:"👥", c:"#2A6B4A", d:"Reconoce que distintos grupos tienen necesidades específicas. Incluye enfoque de género, étnico, generacional y de discapacidad." },
    { n:"Territorial", i:"🗺️", c:"#1A3A5C", d:"Adapta las medidas a las realidades y contextos propios de cada región del país, respetando las dinámicas locales." },
    { n:"Participativo", i:"🤝", c:"#8B4513", d:"Involucra activamente a las víctimas en el diseño, ejecución y seguimiento de las medidas de atención y reparación." },
  ];
  return (
    <div className="page-r" style={{ height:"100%", padding:"36px 28px", display:"flex", flexDirection:"column", justifyContent:"center" }}>
      <ChapLabel text="Enfoques Transversales" color="#2A6B4A" />
      <PageH2>Tres enfoques que guían la política</PageH2>
      <Divider color="#2A6B4A" />
      {enf.map((e,i)=>(
        <div key={i} style={{ marginBottom:14, borderRadius:10, overflow:"hidden", border:`1px solid ${e.c}28` }}>
          <div style={{ background:e.c, padding:"9px 14px", display:"flex", alignItems:"center", gap:10 }}>
            <span style={{ fontSize:18 }}>{e.i}</span>
            <span style={{ fontFamily:"'Lato',sans-serif", fontWeight:700, fontSize:12, color:"#fff", textTransform:"uppercase", letterSpacing:"0.1em" }}>Enfoque {e.n}</span>
          </div>
          <div style={{ padding:"11px 14px", background:`${e.c}07` }}>
            <p style={{ fontFamily:"'EB Garamond',serif", fontSize:14, color:"#2A1305", lineHeight:1.7 }}>{e.d}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function CompL({ chap, title, color, icon, intro, fact }) {
  return (
    <div className="page-l" style={{ height:"100%", padding:"36px 28px", overflow:"auto", display:"flex", flexDirection:"column", justifyContent:"center" }}>
      <ChapLabel text={chap} color={color} />
      <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:14 }}>
        <div style={{ width:50, height:50, borderRadius:12, background:color, display:"flex", alignItems:"center", justifyContent:"center", fontSize:24, flexShrink:0 }}>{icon}</div>
        <PageH2>{title}</PageH2>
      </div>
      <Divider color={color} />
      <p style={{ fontFamily:"'EB Garamond',serif", fontSize:15, color:"#2A1305", lineHeight:1.95, marginBottom:16 }}>{intro}</p>
      <CallOut color={color} icon="💡" title="Interactivo">
        <p style={{ fontStyle:"italic" }}>{fact || "Haz clic en cada fila ▼ de la tabla para descubrir los derechos específicos que se garantizan con cada medida."}</p>
      </CallOut>
    </div>
  );
}

function CompR({ rows, color }) {
  return (
    <div className="page-r" style={{ height:"100%", padding:"28px 18px", overflow:"auto" }}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1.6fr", background:color, padding:"10px 10px", borderRadius:"8px 8px 0 0", gap:6 }}>
        {["Línea de acción","Medidas"].map(h=>(
          <span key={h} style={{ fontFamily:"'Lato',sans-serif", fontSize:10, fontWeight:700, color:"#fff", textTransform:"uppercase", letterSpacing:"0.1em" }}>{h}</span>
        ))}
      </div>
      <div style={{ border:`1px solid ${color}40`, borderTop:"none", borderRadius:"0 0 8px 8px", overflow:"hidden" }}>
        {rows.map((r,i)=><ARow key={i} {...r} color={color} idx={i} />)}
      </div>
      <p style={{ fontFamily:"'EB Garamond',serif", fontStyle:"italic", fontSize:12, color:"#8A6A40", marginTop:12, textAlign:"center" }}>
        ▼ Toca cada fila para ver los derechos garantizados
      </p>
    </div>
  );
}

function SummL() {
  const cs = [
    { n:"Verdad",              c:"#8B4513", i:"🔍", k:"Memoria histórica y verdad judicial" },
    { n:"Justicia",            c:"#1A3A5C", i:"⚖️", k:"Acceso a la justicia y lucha contra la impunidad" },
    { n:"Prevención",          c:"#2A5C2A", i:"🛡️", k:"Protección de derechos y no repetición" },
    { n:"Atención",            c:"#5C3A7A", i:"🤝", k:"Ayuda humanitaria y acompañamiento integral" },
    { n:"Reparación Integral", c:"#7A2A2A", i:"🌱", k:"Restitución, rehabilitación, indemnización y satisfacción" },
  ];
  return (
    <div className="page-l" style={{ height:"100%", padding:"36px 28px", display:"flex", flexDirection:"column" }}>
      <ChapLabel text="Capítulo VIII" />
      <PageH2>Síntesis de los 5 Componentes</PageH2>
      <Divider />
      <div style={{ display:"flex", flexDirection:"column", gap:10, flex:1, marginTop:6 }}>
        {cs.map((c,i)=>(
          <div key={i} style={{ display:"flex", alignItems:"center", gap:12, padding:"11px 12px", borderRadius:10, background:`${c.c}08`, border:`1px solid ${c.c}28` }}>
            <div style={{ width:38, height:38, borderRadius:8, background:c.c, display:"flex", alignItems:"center", justifyContent:"center", fontSize:17, flexShrink:0 }}>{c.i}</div>
            <div>
              <div style={{ fontFamily:"'Lato',sans-serif", fontSize:12, fontWeight:700, color:"#2A1305" }}>{c.n}</div>
              <div style={{ fontFamily:"'EB Garamond',serif", fontSize:12, color:"#6A4A20", fontStyle:"italic" }}>{c.k}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SummR() {
  const ps = [
    { i:"🔎", l:"Verdad",       t:"El derecho a saber qué ocurrió y quiénes son los responsables." },
    { i:"⚖️", l:"Justicia",     t:"El derecho a que los responsables sean juzgados y sancionados." },
    { i:"🌿", l:"Reparación",   t:"El derecho a ser reparado de manera integral y digna." },
    { i:"🚫", l:"No repetición",t:"El derecho a que los hechos victimizantes no vuelvan a ocurrir." },
  ];
  return (
    <div className="page-r" style={{ height:"100%", padding:"36px 28px", display:"flex", flexDirection:"column", justifyContent:"space-between" }}>
      <div>
        <ChapLabel text="Principios Rectores" color="#3A5A3A" />
        <PageH2>Los cuatro ejes fundamentales</PageH2>
        <Divider color="#3A5A3A" />
        {ps.map((p,i)=>(
          <div key={i} style={{ display:"flex", gap:12, marginBottom:14, alignItems:"flex-start" }}>
            <span style={{ fontSize:20, flexShrink:0 }}>{p.i}</span>
            <div>
              <div style={{ fontFamily:"'Lato',sans-serif", fontWeight:700, fontSize:11, color:"#2A1305", textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:2 }}>{p.l}</div>
              <p style={{ fontFamily:"'EB Garamond',serif", fontSize:14, color:"#5A3A10", lineHeight:1.7 }}>{p.t}</p>
            </div>
          </div>
        ))}
      </div>
      <div style={{ borderTop:"1px solid rgba(58,31,10,0.12)", paddingTop:14, textAlign:"center" }}>
        <p style={{ fontFamily:"'Playfair Display',serif", fontStyle:"italic", fontSize:14, color:"#8A6A40", lineHeight:1.85 }}>
          "Conocer los derechos es el primer paso para exigirlos."
        </p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// SPREADS DATA
// ─────────────────────────────────────────────
const SPREADS = [
  { title:"Portada",                  L:<CoverL />,  R:<CoverR /> },
  { title:"Tabla de Contenidos",      L:null,        R:null },   // dynamic (needs onNav)
  { title:"Cap. I · La Política",     L:<Ch1L />,    R:<Ch1R /> },
  { title:"Cap. II · Objetivo",       L:<Ch2L />,    R:<Ch2R /> },
  {
    title:"Cap. III · Verdad",
    L:<CompL chap="Capítulo III" title="Componente de Verdad" color="#8B4513" icon="🔍"
        intro="Este componente garantiza que las víctimas y la sociedad conozcan la verdad sobre los hechos del conflicto armado. Comprende la construcción de memoria histórica y el acceso a la verdad judicial." />,
    R:<CompR color="#8B4513" rows={[
      { line:"Construcción de la memoria", measure:"Protección y preservación de la memoria histórica", rights:"Derecho a la verdad histórica" },
      { line:"Construcción de la memoria", measure:"Difusión y apropiación colectiva de la verdad y la memoria", rights:"Derecho a la verdad histórica" },
      { line:"Verdad judicial", measure:"Acceso a información judicial sobre el esclarecimiento de los hechos", rights:"Derecho a la justicia" },
      { line:"Esclarecimiento de los hechos", measure:"Identificación de los responsables · Sanción", rights:"Derecho a la verdad y derecho a la justicia" },
    ]} />,
  },
  {
    title:"Cap. IV · Justicia",
    L:<CompL chap="Capítulo IV" title="Componente de Justicia" color="#1A3A5C" icon="⚖️"
        intro="Garantiza que las víctimas accedan a mecanismos judiciales efectivos y que el Estado combata la impunidad. Comprende el deber de investigar, juzgar y sancionar a los responsables de los hechos victimizantes."
        fact="Este componente está íntimamente ligado al componente de Verdad: sin esclarecimiento no hay justicia." />,
    R:<CompR color="#1A3A5C" rows={[
      { line:"Acceso a la justicia", measure:"Lucha contra la impunidad", rights:"Derecho a la verdad y derecho a la justicia" },
    ]} />,
  },
  {
    title:"Cap. V · Prevención y Protección",
    L:<CompL chap="Capítulo V" title="Prevención y Protección" color="#2A5C2A" icon="🛡️"
        intro="Busca proteger la vida, la integridad y la libertad de las víctimas y comunidades en riesgo. Incluye acciones de prevención temprana, urgente y garantías de no repetición, así como la protección de bienes patrimoniales." />,
    R:<CompR color="#2A5C2A" rows={[
      { line:"Prevención temprana", measure:"Identificación y análisis de factores de riesgo", rights:"Derecho a la vida · Derecho a la integridad · Derecho a la libertad" },
      { line:"Prevención urgente", measure:"Acciones inmediatas ante riesgo inminente", rights:"Derecho a la seguridad personal · Derecho a la protección de tierras" },
      { line:"Protección", measure:"Protección de bienes patrimoniales · Medidas de seguridad", rights:"Derecho al retorno o la reubicación · Derecho a la justicia" },
      { line:"Garantías de no repetición", measure:"Mecanismos para evitar la recurrencia de hechos victimizantes", rights:"Derecho a la reparación integral · Derecho a la justicia" },
    ]} />,
  },
  {
    title:"Cap. VI · Atención y Asistencia",
    L:<CompL chap="Capítulo VI" title="Atención y Asistencia" color="#5C3A7A" icon="🤝"
        intro="Comprende todas las acciones de información, orientación, acompañamiento jurídico y psicosocial, ayuda humanitaria, atención en salud, educación, alimentación, generación de ingresos y reunificación familiar." />,
    R:<CompR color="#5C3A7A" rows={[
      { line:"Atención", measure:"Información y orientación", rights:"Derecho a la subsistencia mínima · Derecho a la salud" },
      { line:"Atención", measure:"Acompañamiento jurídico y psicosocial", rights:"Derecho a la educación · Derecho a la identificación" },
      { line:"Asistencia humanitaria", measure:"Ayuda o Atención Humanitaria de Emergencia", rights:"Derecho a la subsistencia mínima · Derecho a la reunificación familiar" },
      { line:"Asistencia en salud y educación", measure:"Identificación · Alimentación · Asistencia funeraria", rights:"Derecho a la alimentación · Derecho al trabajo · Derecho al retorno" },
      { line:"Generación de ingresos", measure:"Reunificación familiar · Programas de empleo y estabilización", rights:"Derecho a la reunificación familiar · Derecho al retorno o la reubicación" },
    ]} />,
  },
  {
    title:"Cap. VII · Reparación Integral",
    L:<CompL chap="Capítulo VII" title="Reparación Integral" color="#7A2A2A" icon="🌱"
        intro="Es el componente más amplio. Incluye la restitución de tierras y vivienda, rehabilitación física y psicosocial, indemnización económica, medidas de satisfacción simbólica y reparación colectiva para comunidades." />,
    R:<CompR color="#7A2A2A" rows={[
      { line:"Restitución", measure:"Restitución de tierras y vivienda · Acceso a créditos · Medidas para la promoción de empleo · Retornos y reubicaciones", rights:"Derecho a la vivienda · Derecho al trabajo · Derecho a la restitución de tierras · Derecho al retorno y la reubicación" },
      { line:"Rehabilitación", measure:"Rehabilitación física, mental, psicosocial, social y comunitaria", rights:"Derecho a la salud · Derecho a la reparación integral" },
      { line:"Indemnización", measure:"Entrega de indemnización administrativa · Acompañamiento para la inversión adecuada", rights:"Derecho a la reparación integral" },
      { line:"Satisfacción", measure:"Reparación simbólica · Exención de la prestación del servicio militar", rights:"Derecho a la verdad · Derecho a la justicia · Derecho a la reparación integral" },
      { line:"Reparación Colectiva", measure:"Restitución de territorios · Reconocimiento y dignificación · Rehabilitación comunitaria · Reconstrucción del tejido social · Reparación del ambiente", rights:"Derecho a la reparación integral" },
    ]} />,
  },
  { title:"Síntesis Final", L:<SummL />, R:<SummR /> },
];

// ─────────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────────
export default function App() {
  const [spread, setSpread] = useState(0);
  const [phase, setPhase]   = useState("idle"); // idle | out | in
  const [shown, setShown]   = useState(0);

  const goTo = useCallback((t) => {
    if (phase !== "idle" || t === spread || t < 0 || t >= SPREADS.length) return;
    setPhase("out");
    setTimeout(() => {
      setShown(t);
      setSpread(t);
      setPhase("in");
      setTimeout(() => setPhase("idle"), 420);
    }, 310);
  }, [phase, spread]);

  useEffect(() => {
  const h = (e) => {
    if (e.key === "ArrowRight") goTo(spread + 1);
    if (e.key === "ArrowLeft")  goTo(spread - 1);

    // ✅ CORREGIDO
    if (e.key === "f") {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    }
  };
  window.addEventListener("keydown", h);
  return () => window.removeEventListener("keydown", h);
}, [spread, goTo]);

  const S = SPREADS[shown];
  const Lpage = shown === 1 ? <TOCL onNav={goTo} /> : S.L;
  const Rpage = shown === 1 ? <TOCR /> : S.R;

  const bookClass = phase === "out" ? "book-anim book-out" : phase === "in" ? "book-in" : "";

  return (
    <>
      <style>{STYLES}</style>
      <div style={{
        minHeight:"100vh", background:"#1E1008",
        display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
        padding:"16px",
        backgroundImage:"radial-gradient(ellipse at 25% 60%, rgba(201,149,42,0.06) 0%,transparent 55%), radial-gradient(ellipse at 75% 20%, rgba(139,69,19,0.05) 0%,transparent 45%)",
      }}>

        {/* Header */}
        <div style={{ width:"100%", maxWidth:880, display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14, padding:"0 2px" }}>
          <span style={{ fontFamily:"'EB Garamond',serif", fontStyle:"italic", fontSize:13, color:"#6A4A20" }}>
            Derechos y Garantías · Colombia
          </span>
          {/* Chapter dots */}
          <div style={{ display:"flex", gap:5, alignItems:"center" }}>
            {SPREADS.map((s,i)=>(
              <button key={i} onClick={()=>goTo(i)} title={s.title} style={{
                width: i===spread ? 22:8, height:8, borderRadius:4, border:"none", cursor:"pointer", padding:0,
                background: i===spread?"#C9952A": i<spread?"#C9952A55":"#ffffff18",
                transition:"all 0.3s ease",
              }}/>
            ))}
          </div>
          <span style={{ fontFamily:"'EB Garamond',serif", fontStyle:"italic", fontSize:13, color:"#6A4A20" }}>
            {S.title}
          </span>
         <button 
  onClick={() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }}
  style={{
    marginLeft:10,
    background:"#2A1608",
    border:"1px solid #C9952A35",
    borderRadius:8,
    padding:"6px 12px",
    cursor:"pointer",
    color:"#C9952A",
    fontSize:12
  }}
>
  ⛶
</button>
        </div>

        {/* Book */}
<div style={{ 
  width:"100%", 
  maxWidth:"1200px", 
  height:"80vh",
  filter:"drop-shadow(0 28px 56px rgba(0,0,0,0.75))" 
}}>          <div className={bookClass} style={{ display:"flex", height:"100%", borderRadius:6 }}>

            {/* Left page */}
            <div style={{
              flex:1, background:"#F6EDD8", borderRadius:"10px 0 0 10px",
              boxShadow:"inset -10px 0 24px rgba(0,0,0,0.1)", overflow:"hidden", position:"relative",
            }}>
              {Lpage}
              <div style={{ position:"absolute", bottom:10, left:18 }}><span className="pg-num">{shown*2}</span></div>
              {/* Page texture edge */}
              <div style={{ position:"absolute", right:0, top:0, bottom:0, width:4, background:"linear-gradient(to right,rgba(0,0,0,0.06),transparent)" }} />
            </div>

            {/* Spine */}
            <div style={{
              width:22, flexShrink:0,
              background:"linear-gradient(90deg,#5A3010,#8A5A28,#6A3A14,#8A5A28,#5A3010)",
              boxShadow:"inset 0 0 10px rgba(0,0,0,0.6)",
              display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:6,
            }}>
              <div style={{ width:1, height:"70%", background:"rgba(201,149,42,0.25)", borderRadius:1 }} />
            </div>

            {/* Right page */}
            <div style={{
              flex:1, background:"#F0E6CC", borderRadius:"0 10px 10px 0",
              boxShadow:"inset 10px 0 24px rgba(0,0,0,0.07)", overflow:"hidden", position:"relative",
            }}>
              {Rpage}
              <div style={{ position:"absolute", bottom:10, right:18 }}><span className="pg-num">{shown*2+1}</span></div>
              <div style={{ position:"absolute", left:0, top:0, bottom:0, width:4, background:"linear-gradient(to left,rgba(0,0,0,0.04),transparent)" }} />
            </div>
          </div>

          {/* Book outer shadow ring */}
          <div style={{ position:"absolute", inset:0, borderRadius:10, pointerEvents:"none", boxShadow:"0 0 0 1px rgba(0,0,0,0.35)", marginTop:0 }} />
        </div>

        {/* Navigation */}
        <div style={{ display:"flex", gap:20, marginTop:20, alignItems:"center" }}>
          <button onClick={()=>goTo(spread-1)} disabled={spread===0||phase!=="idle"} style={{
            background: spread===0 ? "transparent":"#2A1608",
            border:`1px solid ${spread===0?"#ffffff12":"#C9952A35"}`,
            borderRadius:10, padding:"9px 22px", cursor:spread===0?"default":"pointer",
            color: spread===0?"#3A2510":"#C9952A", fontSize:14,
            fontFamily:"'EB Garamond',serif", transition:"all 0.2s",
          }}>← Anterior</button>

          <span style={{ fontFamily:"'EB Garamond',serif", fontStyle:"italic", fontSize:13, color:"#5A3A18" }}>
            {spread+1} / {SPREADS.length}
          </span>

          <button onClick={()=>goTo(spread+1)} disabled={spread===SPREADS.length-1||phase!=="idle"} style={{
            background: spread===SPREADS.length-1 ? "transparent":"linear-gradient(135deg,#8B4513,#6A2E0A)",
            border:`1px solid ${spread===SPREADS.length-1?"#ffffff12":"transparent"}`,
            borderRadius:10, padding:"9px 22px",
            cursor:spread===SPREADS.length-1?"default":"pointer",
            color: spread===SPREADS.length-1?"#3A2510":"#F6EDD8",
            fontSize:14, fontFamily:"'EB Garamond',serif", transition:"all 0.2s",
            boxShadow: spread===SPREADS.length-1?"none":"0 4px 14px rgba(139,69,19,0.45)",
          }}>Siguiente →</button>
        </div>

        <p style={{ fontFamily:"'Lato',sans-serif", fontSize:11, color:"#3A2510", marginTop:10, letterSpacing:"0.04em" }}>
          Teclas ← → para navegar · Haz clic en la tabla de contenidos para saltar capítulos
        </p>
      </div>
    </>
  );
}