import { useState, useEffect } from "react";

function loadDocx() {
  return new Promise((resolve, reject) => {
    if (window.docx) { resolve(window.docx); return; }
    const s = document.createElement("script");
    s.src = "https://unpkg.com/docx@8.5.0/build/index.js";
    s.onload = () => resolve(window.docx);
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

const DEFAULT_SEDI = [];
const DEFAULT_ESAMI = [];

async function generateDocx(resultText, sedi, studentName) {
  const D = await loadDocx();
  const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
    AlignmentType, WidthType, BorderStyle, ShadingType, LevelFormat,
    Header, Footer, PageNumber } = D;
  const border = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
  const borders = { top: border, bottom: border, left: border, right: border };
  const cm = { top: 80, bottom: 80, left: 120, right: 120 };
  const children = [];
  children.push(new Paragraph({ children: [new TextRun({ text: "UNIVERSITÀ DEGLI STUDI DI PERUGIA", bold: true, size: 22, color: "1A3A6B" })], alignment: AlignmentType.CENTER, spacing: { after: 40 } }));
  children.push(new Paragraph({ children: [new TextRun({ text: "Dipartimento di Giurisprudenza", size: 18, color: "5A7A9A" })], alignment: AlignmentType.CENTER, spacing: { after: 160 } }));
  children.push(new Paragraph({ children: [new TextRun({ text: "Erasmus+ — Piano di Studi Individuale · LMG/01", bold: true, size: 30, color: "1A3A6B" })], alignment: AlignmentType.CENTER, spacing: { after: 200 }, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "C8A84B", space: 4 } } }));
  children.push(new Paragraph({ spacing: { before: 160, after: 80 }, children: [] }));
  const sedeLabel = sedi.map(s => s.uni).join(" / ");
  const sedeCode = sedi.map(s => s.codice).join(" + ");
  children.push(new Table({ width: { size: 9026, type: WidthType.DXA }, columnWidths: [4513, 4513], rows: [new TableRow({ children: [new TableCell({ borders, margins: cm, width: { size: 4513, type: WidthType.DXA }, shading: { fill: "EBF0F7", type: ShadingType.CLEAR }, children: [new Paragraph({ children: [new TextRun({ text: "STUDENTE", bold: true, size: 16, color: "1A3A6B" })] }), new Paragraph({ children: [new TextRun({ text: studentName || "N/D", bold: true, size: 22 })] }), new Paragraph({ children: [new TextRun({ text: "Corso: LMG/01 Giurisprudenza (300 CFU)", size: 16, color: "666666" })] }), new Paragraph({ children: [new TextRun({ text: `Data: ${new Date().toLocaleDateString("it-IT")}`, size: 16, color: "666666" })] })] }), new TableCell({ borders, margins: cm, width: { size: 4513, type: WidthType.DXA }, shading: { fill: "EBF0F7", type: ShadingType.CLEAR }, children: [new Paragraph({ children: [new TextRun({ text: "SEDI PARTNER", bold: true, size: 16, color: "1A3A6B" })] }), new Paragraph({ children: [new TextRun({ text: sedeLabel, bold: true, size: 18 })] }), new Paragraph({ children: [new TextRun({ text: `Codici: ${sedeCode}`, size: 16, color: "666666" })] })] })] })] }));
  children.push(new Paragraph({ spacing: { before: 280, after: 0 }, children: [] }));
  const lines = resultText.split("\n"); let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (line.startsWith("## ")) { children.push(new Paragraph({ children: [new TextRun({ text: line.replace(/^## /, "").replace(/[^\x00-\xFF]/g, ""), bold: true, size: 26, color: "1A3A6B" })], spacing: { before: 320, after: 120 }, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "C8A84B", space: 2 } } })); i++; continue; }
    if (line.startsWith("### ")) { children.push(new Paragraph({ children: [new TextRun({ text: line.replace(/^### /, ""), bold: true, size: 22, color: "8A6A20" })], spacing: { before: 200, after: 80 } })); i++; continue; }
    if (line.startsWith("|") && i + 1 < lines.length && lines[i + 1].startsWith("|---")) {
      const hdrs = line.split("|").map(c=>c.trim()).filter((_,idx,a)=>idx>0&&idx<a.length-1);
      const rows = []; i += 2;
      while (i < lines.length && lines[i].startsWith("|")) { rows.push(lines[i].split("|").map(c=>c.trim()).filter((_,idx,a)=>idx>0&&idx<a.length-1)); i++; }
      const totalW = 9026; const cw = Math.floor(totalW / hdrs.length);
      const colWidths = hdrs.map((_,ci) => ci===hdrs.length-1 ? totalW-cw*(hdrs.length-1) : cw);
      const trows = [new TableRow({ tableHeader: true, children: hdrs.map((h,ci) => new TableCell({ borders, margins: cm, width: { size: colWidths[ci], type: WidthType.DXA }, shading: { fill: "1A3A6B", type: ShadingType.CLEAR }, children: [new Paragraph({ children: [new TextRun({ text: h, bold: true, color: "FFFFFF", size: 18 })] })] })) }), ...rows.map((row, ri) => new TableRow({ children: row.map((cell,ci) => new TableCell({ borders, margins: cm, width: { size: colWidths[ci]??cw, type: WidthType.DXA }, shading: { fill: ri%2===0?"F0F4FA":"FFFFFF", type: ShadingType.CLEAR }, children: [new Paragraph({ children: [new TextRun({ text: cell.replace(/\*\*(.*?)\*\*/g,"$1"), size: 18 })] })] })) }))];
      children.push(new Table({ width: { size: totalW, type: WidthType.DXA }, columnWidths: colWidths, rows: trows }));
      children.push(new Paragraph({ spacing: { before: 160 }, children: [] })); continue;
    }
    if (line.startsWith("- ") || line.startsWith("• ") || line.startsWith("* ")) { children.push(new Paragraph({ numbering: { reference: "bullets", level: 0 }, children: [new TextRun({ text: line.replace(/^[-•*]\s/,"").replace(/\*\*(.*?)\*\*/g,"$1"), size: 20 })], spacing: { before: 40, after: 40 } })); i++; continue; }
    if (line.trim() === "---") { children.push(new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "DDDDDD", space: 1 } }, spacing: { before: 120, after: 120 }, children: [] })); i++; continue; }
    children.push(new Paragraph({ children: [new TextRun({ text: line.replace(/\*\*(.*?)\*\*/g,"$1"), size: 20 })], spacing: { before: 60, after: 60 } })); i++;
  }
  children.push(new Paragraph({ spacing: { before: 280 }, children: [] }));
  children.push(new Paragraph({ border: { top: { style: BorderStyle.SINGLE, size: 2, color: "CCCCCC", space: 2 } }, spacing: { before: 120 }, children: [new TextRun({ text: "Piano orientativo — Il riconoscimento definitivo e' subordinato all'approvazione della Commissione Erasmus del Dipartimento di Giurisprudenza di Perugia (Learning Agreement).", size: 16, color: "888888", italics: true })] }));
  const doc = new Document({ numbering: { config: [{ reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] }] }, styles: { default: { document: { run: { font: "Calibri", size: 20 } } } }, sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1200, right: 1100, bottom: 1200, left: 1100 } } }, headers: { default: new Header({ children: [new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "C8A84B", space: 2 } }, children: [new TextRun({ text: "Erasmus+ LMG/01  |  ", color: "1A3A6B", size: 16, bold: true }), new TextRun({ text: sedeLabel, color: "5A7A9A", size: 16 })] })] }) }, footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Dipartimento di Giurisprudenza — Università degli Studi di Perugia   |   pag. ", color: "AAAAAA", size: 14 }), new TextRun({ children: [PageNumber.CURRENT], color: "AAAAAA", size: 14 })] })] }) }, children }] });
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Piano_Erasmus_${(studentName||"Studente").replace(/\s+/g,"_")}_${new Date().toISOString().slice(0,10)}.docx`;
  a.click(); URL.revokeObjectURL(url);
}

const SEDI = [
  { id:"A_SALZBURG01",codice:"A SALZBURG01",paese:"Austria",flag:"🇦🇹",uni:"Universität Salzburg",lingua:"Tedesco",livello:"B1",nStudenti:2,mesi:10 },
  { id:"B_BRUXEL88",codice:"B BRUXEL88",paese:"Belgio",flag:"🇧🇪",uni:"Haute École Lucia de Broucière (Bruxelles)",lingua:"Francese",livello:"B1",nStudenti:2,mesi:6 },
  { id:"B_LEUVEN01",codice:"B LEUVEN01",paese:"Belgio",flag:"🇧🇪",uni:"KU Leuven",lingua:"Inglese",livello:"B2",nStudenti:4,mesi:6 },
  { id:"EE_TARTU02",codice:"EE TARTU02",paese:"Estonia",flag:"🇪🇪",uni:"Tartu Ülikool",lingua:"Inglese",livello:"B2",nStudenti:2,mesi:5 },
  { id:"F_BESANCO01",codice:"F BESANCO01",paese:"Francia",flag:"🇫🇷",uni:"Université de Franche-Comté (Besançon)",lingua:"Francese",livello:"B2",nStudenti:1,mesi:9 },
  { id:"F_CLERMON02",codice:"F CLERMON02",paese:"Francia",flag:"🇫🇷",uni:"Université Clermont Auvergne",lingua:"Francese",livello:"B2",nStudenti:2,mesi:10 },
  { id:"F_CORTE01",codice:"F CORTE01",paese:"Francia",flag:"🇫🇷",uni:"Université de Corse Pascal Paoli",lingua:"Francese",livello:"B1",nStudenti:2,mesi:9 },
  { id:"F_LYON10",codice:"F LYON10",paese:"Francia",flag:"🇫🇷",uni:"Université Catholique de Lyon",lingua:"Francese",livello:"B2",nStudenti:2,mesi:6 },
  { id:"F_NICE42",codice:"F NICE42",paese:"Francia",flag:"🇫🇷",uni:"Université Côte d'Azur (Nizza)",lingua:"Francese",livello:"B2",nStudenti:1,mesi:10 },
  { id:"F_PARIS002",codice:"F PARIS002",paese:"Francia",flag:"🇫🇷",uni:"Université Panthéon-Assas Paris II",lingua:"Francese",livello:"B2",nStudenti:1,mesi:9 },
  { id:"F_PARIS482",codice:"F PARIS482",paese:"Francia",flag:"🇫🇷",uni:"Université de Paris Cité",lingua:"Francese",livello:"B2",nStudenti:5,mesi:6 },
  { id:"F_POITIER01",codice:"F POITIER01",paese:"Francia",flag:"🇫🇷",uni:"Université de Poitiers",lingua:"Inglese/Francese",livello:"B2",nStudenti:3,mesi:6 },
  { id:"F_TOULON01",codice:"F TOULON01",paese:"Francia",flag:"🇫🇷",uni:"Université de Toulon et du Var",lingua:"Francese",livello:"B2",nStudenti:5,mesi:6 },
  { id:"D_MAINZ01",codice:"D MAINZ01",paese:"Germania",flag:"🇩🇪",uni:"Johannes-Gutenberg-Universität Mainz",lingua:"Tedesco/Inglese",livello:"B1",nStudenti:2,mesi:10 },
  { id:"D_MUNCHEN01",codice:"D MUNCHEN01",paese:"Germania",flag:"🇩🇪",uni:"Ludwig-Maximilians-Universität München",lingua:"Tedesco/Inglese",livello:"B2",nStudenti:1,mesi:10 },
  { id:"D_MUNSTER01",codice:"D MUNSTER01",paese:"Germania",flag:"🇩🇪",uni:"Westfälische Wilhelms-Universität Münster",lingua:"Tedesco",livello:"B1",nStudenti:3,mesi:6 },
  { id:"D_PASSAU01",codice:"D PASSAU01",paese:"Germania",flag:"🇩🇪",uni:"Universität Passau",lingua:"Tedesco/Inglese",livello:"B1",nStudenti:1,mesi:9 },
  { id:"D_TUBINGE01",codice:"D TUBINGE01",paese:"Germania",flag:"🇩🇪",uni:"Eberhard-Karls-Universität Tübingen",lingua:"Tedesco",livello:"B2",nStudenti:2,mesi:5 },
  { id:"G_ATHINE01",codice:"G ATHINE01",paese:"Grecia",flag:"🇬🇷",uni:"National and Kapodistrian University of Athens",lingua:"Greco/Inglese",livello:"B2",nStudenti:2,mesi:5 },
  { id:"LT_VILNIUS01",codice:"LT VILNIUS01",paese:"Lituania",flag:"🇱🇹",uni:"Vilniaus Universitetas",lingua:"Inglese",livello:"B1",nStudenti:2,mesi:5 },
  { id:"MT_MALTA01",codice:"MT MALTA01",paese:"Malta",flag:"🇲🇹",uni:"University of Malta",lingua:"Inglese",livello:"B2",nStudenti:7,mesi:5 },
  { id:"PL_GDANSK01",codice:"PL GDANSK01",paese:"Polonia",flag:"🇵🇱",uni:"University of Gdansk",lingua:"Inglese",livello:"B2",nStudenti:2,mesi:10 },
  { id:"PL_SZCZECI01",codice:"PL SZCZECI01",paese:"Polonia",flag:"🇵🇱",uni:"Uniwersytet Szczecinski",lingua:"Inglese",livello:"B1",nStudenti:1,mesi:5 },
  { id:"PL_WARSZAW01",codice:"PL WARSZAW01",paese:"Polonia",flag:"🇵🇱",uni:"Uniwersytet Warszawski",lingua:"Inglese",livello:"B2",nStudenti:4,mesi:5 },
  { id:"P_BRAGA01",codice:"P BRAGA01",paese:"Portogallo",flag:"🇵🇹",uni:"Universidade do Minho (Braga)",lingua:"Portoghese",livello:"B1",nStudenti:3,mesi:6 },
  { id:"P_LISBOA109",codice:"P LISBOA109",paese:"Portogallo",flag:"🇵🇹",uni:"Universidade de Lisboa",lingua:"Portoghese",livello:"B1",nStudenti:6,mesi:5 },
  { id:"P_PORTO02",codice:"P PORTO02",paese:"Portogallo",flag:"🇵🇹",uni:"Universidade do Porto",lingua:"Portoghese",livello:"B2",nStudenti:2,mesi:6 },
  { id:"MK_STRUGA01",codice:"MK STRUGA01",paese:"Macedonia del Nord",flag:"🇲🇰",uni:"International University of Struga",lingua:"Inglese",livello:"B1",nStudenti:1,mesi:6 },
  { id:"RO_CLUJNAP01",codice:"RO CLUJNAP01",paese:"Romania",flag:"🇷🇴",uni:"Universitatea Babes-Bolyai di Cluj-Napoca",lingua:"Inglese",livello:"B2",nStudenti:2,mesi:9 },
  { id:"RO_BUCURES04",codice:"RO BUCURES04",paese:"Romania",flag:"🇷🇴",uni:"Academia de Studii Economice din Bucuresti",lingua:"Inglese",livello:"B1",nStudenti:2,mesi:5 },
  { id:"RS_NOVISAD01",codice:"RS NOVISAD01",paese:"Serbia",flag:"🇷🇸",uni:"University of Novi Sad",lingua:"Inglese",livello:"B1",nStudenti:3,mesi:5 },
  { id:"SK_BRATISL02",codice:"SK BRATISL02",paese:"Slovacchia",flag:"🇸🇰",uni:"Comenius University in Bratislava",lingua:"Inglese",livello:"B2",nStudenti:2,mesi:5 },
  { id:"E_ALICANT01",codice:"E ALICANT01",paese:"Spagna",flag:"🇪🇸",uni:"Universidad de Alicante",lingua:"Spagnolo",livello:"B1",nStudenti:5,mesi:5 },
  { id:"E_BARCELO01",codice:"E BARCELO01",paese:"Spagna",flag:"🇪🇸",uni:"Universitat de Barcelona",lingua:"Catalano/Spagnolo",livello:"A2",nStudenti:4,mesi:6 },
  { id:"E_BILBAO02",codice:"E BILBAO02",paese:"Spagna",flag:"🇪🇸",uni:"Universidad de Deusto (Bilbao)",lingua:"Spagnolo",livello:"B1",nStudenti:4,mesi:5 },
  { id:"E_GRANADA01",codice:"E GRANADA01",paese:"Spagna",flag:"🇪🇸",uni:"Universidad de Granada",lingua:"Spagnolo",livello:"B1",nStudenti:2,mesi:9 },
  { id:"E_MADRID03",codice:"E MADRID03",paese:"Spagna",flag:"🇪🇸",uni:"Universidad Complutense de Madrid",lingua:"Spagnolo",livello:"B2",nStudenti:3,mesi:6 },
  { id:"E_MADRID14",codice:"E MADRID14",paese:"Spagna",flag:"🇪🇸",uni:"Universidad Carlos III de Madrid",lingua:"Spagnolo/Inglese",livello:"B2",nStudenti:10,mesi:9 },
  { id:"E_SEVILLA01",codice:"E SEVILLA01",paese:"Spagna",flag:"🇪🇸",uni:"Universidad de Sevilla",lingua:"Spagnolo",livello:"B1",nStudenti:2,mesi:6 },
  { id:"E_VALENCI01",codice:"E VALENCI01",paese:"Spagna",flag:"🇪🇸",uni:"Universitat de Valencia",lingua:"Spagnolo",livello:"B1",nStudenti:8,mesi:6 },
  { id:"TR_ESKISEH01",codice:"TR ESKISEH01",paese:"Turchia",flag:"🇹🇷",uni:"Anadolu University (Eskisehir)",lingua:"Inglese",livello:"B1",nStudenti:2,mesi:5 },
  { id:"TR_ISTANBU38",codice:"TR ISTANBU38",paese:"Turchia",flag:"🇹🇷",uni:"Istanbul Altinbas University",lingua:"Inglese",livello:"B2",nStudenti:2,mesi:10 },
];

const allEsami = [
  { ssd:"IUS/18",nome:"Storia e Istituzioni di Diritto Romano",anno:"I",cfu:12,sem:"I Semestre" },
  { ssd:"IUS/20",nome:"Filosofia del Diritto",anno:"I",cfu:9,sem:"I Semestre" },
  { ssd:"SECS-P/01",nome:"Economia Politica",anno:"I",cfu:9,sem:"I Semestre" },
  { ssd:"Lingua",nome:"Linguaggio Giuridico della Lingua Inglese",anno:"I",cfu:6,sem:"II Semestre" },
  { ssd:"IUS/13",nome:"Diritto Internazionale",anno:"II",cfu:12,sem:"I Semestre" },
  { ssd:"IUS/19",nome:"Storia del Diritto Medievale e Moderno",anno:"II",cfu:12,sem:"II Semestre" },
  { ssd:"IUS/07",nome:"Diritto del Lavoro",anno:"II",cfu:12,sem:"II Semestre" },
  { ssd:"IUS/02",nome:"Diritto Privato Comparato / European Private Law",anno:"III",cfu:9,sem:"I Semestre" },
  { ssd:"IUS/14",nome:"Diritto dell'Unione Europea",anno:"III",cfu:9,sem:"II Semestre" },
  { ssd:"IUS/21",nome:"Diritto Pubblico Comparato / Comparative Constitutional Law",anno:"III",cfu:9,sem:"I Semestre" },
  { ssd:"IUS/18",nome:"Diritto Romano",anno:"IV",cfu:6,sem:"II Semestre" },
  { ssd:"IUS/12",nome:"Diritto Tributario",anno:"V",cfu:9,sem:"I Semestre" },
  { ssd:"IUS/11",nome:"Diritto Ecclesiastico e Canonico / Law and Religion",anno:"V",cfu:9,sem:"I Semestre" },
  { ssd:"IUS/20",nome:"Sociologia del Diritto / Logica e Argomentazione",anno:"V",cfu:6,sem:"II Semestre" },
  { ssd:"—",nome:"Insegnamento a Scelta",anno:"V",cfu:6,sem:"I/II Semestre" },
];

function Tag({color,accent,children}) {
  return <span style={{background:color,border:`1px solid ${accent}44`,borderRadius:5,padding:"2px 7px",fontSize:11,color:accent,fontFamily:"monospace"}}>{children}</span>;
}
function Label({number,text}) {
  return (
    <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:14}}>
      <div style={{width:26,height:26,background:"linear-gradient(135deg,#c8a84b,#d4a64a)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:"#0a0f1e",flexShrink:0}}>{number}</div>
      <span style={{fontSize:15,color:"#c5d5de",fontWeight:600}}>{text}</span>
    </div>
  );
}

export default function App() {
  const [SEDI, setSedi] = useState(DEFAULT_SEDI);
  const [allEsami, setAllEsami] = useState(DEFAULT_ESAMI);
  const [search,setSearch]=useState("");
  const [selectedSedi,setSelectedSedi]=useState([]);
  const [studentName,setStudentName]=useState("");
  const [result,setResult]=useState("");
  const [loading,setLoading]=useState(false);
  const [docxLoading,setDocxLoading]=useState(false);
  const [error,setError]=useState("");
  const [filterPaese,setFilterPaese]=useState("Tutti");
  const [showSedi,setShowSedi]=useState(true);
  const [esamiSelezionati,setEsamiSelezionati]=useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/sedi.json');
        const data = await res.json();
        setSedi(data.sedi || DEFAULT_SEDI);
        setAllEsami(data.esami || DEFAULT_ESAMI);
        setEsamiSelezionati(data.esami?.map((_, i) => i) || []);
      } catch (err) {
        console.error('Errore nel caricamento dati:', err);
        setSedi(DEFAULT_SEDI);
        setAllEsami(DEFAULT_ESAMI);
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 3600000);
    return () => clearInterval(interval);
  }, []);

  const paesi=["Tutti",...Array.from(new Set(SEDI.map(s=>s.paese))).sort()];
  const filteredSedi=SEDI.filter(s=>{
    const mp=filterPaese==="Tutti"||s.paese===filterPaese;
    const q=search.toLowerCase();
    const mq=!q||s.uni.toLowerCase().includes(q)||s.paese.toLowerCase().includes(q)||s.codice.toLowerCase().includes(q);
    return mp&&mq;
  });

  const toggleSede=(sede)=>{
    if(selectedSedi.find(s=>s.id===sede.id)){
      setSelectedSedi(selectedSedi.filter(s=>s.id!==sede.id));
    } else if(selectedSedi.length<2){
      setSelectedSedi([...selectedSedi,sede]);
    }
  };

  const toggleEsame=(idx)=>{
    if(esamiSelezionati.includes(idx)){
      setEsamiSelezionati(esamiSelezionati.filter(i=>i!==idx));
    } else {
      setEsamiSelezionati([...esamiSelezionati,idx]);
    }
  };

  const tutteLeMaterie = esamiSelezionati.length===allEsami.length;
  const toggleTutte=()=>{
    if(tutteLeMaterie) setEsamiSelezionati([]);
    else setEsamiSelezionati(allEsami.map((_,i)=>i));
  };

  const esamiAttivi = allEsami.filter((_,i)=>esamiSelezionati.includes(i));

  const SKILL_ERASMUS = `SKILL ERASMUS LMG/01 — DIPARTIMENTO DI GIURISPRUDENZA PERUGIA
NON sostenibili: diritto privato/civile, costituzionale, penale, commerciale, amministrativo, procedura civile/penale.
ESAMI SELEZIONATI PER QUESTO PIANO:
${esamiAttivi.map(e=>`- ${e.ssd}: ${e.nome} (${e.anno} anno, ${e.cfu} CFU, ${e.sem})`).join("\n")}`;

  const analyze=async()=>{
    if(selectedSedi.length===0)return;
    setError("");setLoading(true);setResult("");
    try{
      const sediDesc = selectedSedi.map(s=>`  • ${s.uni} (${s.paese}) — Codice: ${s.codice}, Lingua: ${s.lingua} ${s.livello}, max ${s.mesi} mesi`).join("\n");
      const prompt=`Sei un esperto di mobilità internazionale Erasmus+ del Dipartimento di Giurisprudenza di Perugia (LMG/01).
Crea un piano di studi Erasmus comparativo per:
- Studente: ${studentName||"N/D"}
- Sedi selezionate (${selectedSedi.length}):
${sediDesc}

Esami LMG/01 da ricercare all'estero (selezionati dallo studente):
${esamiAttivi.map(e=>`- ${e.ssd}: ${e.nome} (${e.anno} anno, ${e.cfu} CFU, ${e.sem})`).join("\n")}

${selectedSedi.length===2?`Crea un piano COMPARATIVO tra le due sedi. Per ogni sede crea una sezione separata con:
## SEDE 1 — ${selectedSedi[0].uni}
### I SEMESTRE / II SEMESTRE con tabelle
## SEDE 2 — ${selectedSedi[1].uni}
### I SEMESTRE / II SEMESTRE con tabelle
## CONFRONTO FINALE
Tabella comparativa vantaggi/svantaggi delle due sedi.`
:`Per la sede indica:
## I SEMESTRE (settembre-gennaio)
## II SEMESTRE (febbraio-giugno)
Tabella: | Corso sede partner | Equiv. Perugia (SSD) | ECTS | Note |`}

## Consigli pratici
(requisito linguistico, CFU realistici, avvertenza Learning Agreement)`;

      const resp=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:3000,
          system:SKILL_ERASMUS+"\n\nRispondi in italiano con tabelle markdown.",
          messages:[{role:"user",content:prompt}]})
      });
      const data=await resp.json();
      if(data.error)throw new Error(data.error.message);
      setResult(data.content.filter(b=>b.type==="text").map(b=>b.text).join("\n"));
      setShowSedi(false);
    }catch(err){setError("Errore: "+err.message);}
    finally{setLoading(false);}
  };

  const handleDocx=async()=>{
    setDocxLoading(true);
    try{await generateDocx(result,selectedSedi,studentName);}
    catch(e){setError("Errore Word: "+e.message);}
    finally{setDocxLoading(false);}
  };

  const renderMd=text=>{
    const lines=text.split("\n");const out=[];let i=0;
    while(i<lines.length){
      const line=lines[i];
      if(line.startsWith("## ")){
        out.push(<h2 key={i} style={{color:"#e2c97e",marginTop:28,marginBottom:10,fontSize:18,borderBottom:"1px solid #c8a84b44",paddingBottom:6}}>{line.slice(3)}</h2>);
      }else if(line.startsWith("### ")){
        out.push(<h3 key={i} style={{color:"#c8a84b",marginTop:18,marginBottom:6,fontSize:15}}>{line.slice(4)}</h3>);
      }else if(line.startsWith("|")&&lines[i+1]?.startsWith("|---")){
        const headers=line.split("|").filter(c=>c.trim());const rows=[];i+=2;
        while(i<lines.length&&lines[i].startsWith("|")){rows.push(lines[i].split("|").filter(c=>c.trim()));i++;}
        out.push(<div key={"t"+i} style={{overflowX:"auto",margin:"10px 0"}}><table style={{borderCollapse:"collapse",width:"100%",fontSize:12.5}}>
          <thead><tr>{headers.map((h,j)=><th key={j} style={{background:"#1a3a6b",color:"#e2c97e",padding:"7px 12px",border:"1px solid #c8a84b33",textAlign:"left",fontWeight:600}}>{h.trim()}</th>)}</tr></thead>
          <tbody>{rows.map((row,ri)=><tr key={ri} style={{background:ri%2===0?"#1a2a40":"#152035"}}>{row.map((cell,ci)=><td key={ci} style={{padding:"6px 12px",border:"1px solid #c8a84b22",color:"#c5d5de",verticalAlign:"top",lineHeight:1.5}}>{cell.trim()}</td>)}</tr>)}</tbody>
        </table></div>);
        continue;
      }else if(line.startsWith("- ")||line.startsWith("• ")){
        out.push(<li key={i} style={{color:"#b8c9d4",marginLeft:22,marginBottom:3,fontSize:13.5}}>{line.slice(2)}</li>);
      }else if(line.trim()==="---"){
        out.push(<hr key={i} style={{border:"none",borderTop:"1px solid #c8a84b22",margin:"14px 0"}}/>);
      }else if(line.trim()){
        out.push(<p key={i} style={{color:"#c5d5de",fontSize:13.5,margin:"4px 0",lineHeight:1.7}}>{line}</p>);
      }
      i++;
    }
    return out;
  };

  return(
    <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#0a0f1e 0%,#0d1b35 50%,#0a1628 100%)",color:"#d4dfe6",paddingBottom:60}}>
      <style>{`
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:6px;height:6px}::-webkit-scrollbar-track{background:#0a0f1e}::-webkit-scrollbar-thumb{background:#c8a84b44;border-radius:3px}
        .sede-card{transition:all .2s;cursor:pointer}.sede-card:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(0,0,0,.5)!important;border-color:#c8a84b88!important}
        .sede-card.sel1{border-color:#c8a84b!important;background:#12213a!important;box-shadow:0 0 0 2px #c8a84b66!important}
        .sede-card.sel2{border-color:#7ab8d4!important;background:#0d1f2a!important;box-shadow:0 0 0 2px #7ab8d466!important}
        .pill{transition:all .15s;cursor:pointer}.pill:hover{background:#1a3a6b!important;color:#e2c97e!important}.pill.active{background:#1a3a6b!important;color:#c8a84b!important;border-color:#c8a84b!important}
        .esame-chip{cursor:pointer;transition:all .15s;user-select:none}.esame-chip:hover{opacity:.85}
        input::placeholder{color:#3a5a7a}
        @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        @keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
      `}</style>

      <div style={{background:"linear-gradient(180deg,#0d1f3e,#0a1628)",borderBottom:"1px solid #c8a84b33",padding:"20px 32px",display:"flex",alignItems:"center",gap:16}}>
        <div style={{width:48,height:48,background:"linear-gradient(135deg,#1a3a6b,#0d2550)",border:"1px solid #c8a84b55",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>🌍</div>
        <div>
          <div style={{fontSize:10,letterSpacing:3,color:"#c8a84b",textTransform:"uppercase",marginBottom:2}}>Università degli Studi di Perugia — Dipartimento di Giurisprudenza</div>
          <h1 style={{margin:0,fontSize:18,color:"#fff",fontWeight:600}}>Erasmus+ — Piano di Studi Individuale · LMG/01</h1>
          <div style={{fontSize:11,color:"#5a7a9a",marginTop:2}}>68 sedi convenzionate · Regolamento 2025 · D.D. 84/2025</div>
        </div>
      </div>

      <div style={{maxWidth:980,margin:"0 auto",padding:"28px 20px 0"}}>

        <div style={{marginBottom:24}}>
          <Label number="1" text="Dati studente"/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <input type="text" placeholder="Nome e Cognome studente" value={studentName} onChange={e=>setStudentName(e.target.value)}
              style={{padding:"10px 16px",background:"#0d1b35",border:"1px solid #2a4a7a",borderRadius:8,color:"#c5d5de",fontSize:14,outline:"none"}}/>
            <div style={{padding:"10px 16px",background:"#0d1b3566",border:"1px solid #1a3a6b",borderRadius:8,color:"#7a96b0",fontSize:13}}>
              Corso: LMG/01 Giurisprudenza (ciclo unico 5 anni · 300 CFU)
            </div>
          </div>
        </div>

        <div style={{marginBottom:24,background:"#0d1b35",border:"1px solid #c8a84b22",borderRadius:12,padding:"14px 18px"}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
            <Label number="2" text={`Materie italiane da ricercare — ${esamiSelezionati.length}/${allEsami.length} selezionate`}/>
            <button onClick={toggleTutte}
              style={{background:tutteLeMaterie?"#1a3a6b":"#0d1b35",border:`1px solid ${tutteLeMaterie?"#c8a84b":"#2a4a7a"}`,borderRadius:20,padding:"4px 14px",fontSize:12,color:tutteLeMaterie?"#c8a84b":"#7a96b0",cursor:"pointer",fontWeight:tutteLeMaterie?700:400}}>
              {tutteLeMaterie?"✓ Tutte selezionate":"Seleziona tutte"}
            </button>
          </div>
          <div style={{display:"flex",flexWrap:"wrap",gap:7}}>
            {allEsami.map((e,i)=>{
              const sel=esamiSelezionati.includes(i);
              return(
                <div key={i} className="esame-chip" onClick={()=>toggleEsame(i)}
                  style={{background:sel?(e.sem.includes("I Sem")?"#162535":"#1a1535"):"#0a1020",
                    border:`1px solid ${sel?(e.sem.includes("I Sem")?"#2a5a7a":"#3a2a6a"):"#1a2030"}`,
                    borderRadius:8,padding:"5px 10px",fontSize:11,
                    color:sel?(e.sem.includes("I Sem")?"#9ab8cc":"#a898d4"):"#3a5a7a",
                    opacity:sel?1:.5,position:"relative"}}>
                  <span style={{fontFamily:"monospace",fontSize:9,opacity:.8}}>{e.ssd} · {e.cfu}CFU</span>
                  <div style={{fontWeight:600,marginTop:1,fontSize:11}}>{e.nome.length>34?e.nome.slice(0,34)+"…":e.nome}</div>
                  <span style={{fontSize:9,opacity:.7}}>{e.anno}° anno · {e.sem}</span>
                  {sel&&<span style={{position:"absolute",top:4,right:6,color:"#c8a84b",fontSize:11}}>✓</span>}
                </div>
              );
            })}
          </div>
          {esamiSelezionati.length===0&&<div style={{marginTop:10,fontSize:12,color:"#e07a5f"}}>⚠️ Seleziona almeno una materia</div>}
          <div style={{marginTop:10,fontSize:11,color:"#3a5a7a",fontStyle:"italic"}}>⚠️ NON sostenibili: diritto privato/civile, costituzionale, penale, commerciale, amministrativo, procedura civile/penale</div>
        </div>

        <div style={{marginBottom:24}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
            <Label number="3" text={`Seleziona fino a 2 sedi partner${selectedSedi.length>0?` — ${selectedSedi.length}/2 selezionate`:""}`}/>
            {selectedSedi.length>0&&<button onClick={()=>{setSelectedSedi([]);setResult("");setShowSedi(true);}} style={{background:"none",border:"1px solid #2a4a7a",borderRadius:6,color:"#7a96b0",fontSize:12,padding:"4px 10px",cursor:"pointer"}}>✕ Azzera selezione</button>}
          </div>

          {selectedSedi.length>0&&(
            <div style={{display:"flex",gap:10,marginBottom:14,flexWrap:"wrap"}}>
              {selectedSedi.map((s,idx)=>(
                <div key={s.id} style={{background:"#0d1b35",border:`1px solid ${idx===0?"#c8a84b":"#7ab8d4"}`,borderRadius:10,padding:"8px 14px",display:"flex",alignItems:"center",gap:10}}>
                  <span style={{fontSize:8,fontWeight:700,background:idx===0?"#c8a84b":"#7ab8d4",color:"#0a0f1e",borderRadius:4,padding:"1px 5px"}}>SEDE {idx+1}</span>
                  <span style={{fontSize:13,color:"#e2c97e"}}>{s.flag} {s.uni}</span>
                  <span style={{fontSize:11,color:"#5a7a9a",fontFamily:"monospace"}}>{s.lingua} {s.livello} · {s.mesi}m</span>
                  <button onClick={()=>setSelectedSedi(selectedSedi.filter(x=>x.id!==s.id))} style={{background:"none",border:"none",color:"#5a7a9a",cursor:"pointer",fontSize:16,padding:0,lineHeight:1}}>×</button>
                </div>
              ))}
              {selectedSedi.length===1&&<div style={{display:"flex",alignItems:"center",padding:"8px 14px",border:"1px dashed #2a4a7a",borderRadius:10,color:"#3a5a7a",fontSize:12}}>+ Aggiungi 2ª sede (opzionale)</div>}
            </div>
          )}

          {showSedi&&(<>
            <div style={{display:"flex",gap:8,marginBottom:12}}>
              <input type="text" placeholder="🔍 Cerca università, paese, codice..." value={search} onChange={e=>setSearch(e.target.value)}
                style={{padding:"8px 14px",background:"#0d1b35",border:"1px solid #2a4a7a",borderRadius:8,color:"#c5d5de",fontSize:13,outline:"none",flex:1}}/>
            </div>
            <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:14}}>
              {paesi.map(p=>(
                <button key={p} className={`pill ${filterPaese===p?"active":""}`} onClick={()=>setFilterPaese(p)}
                  style={{padding:"4px 10px",background:"#0d1b35",border:"1px solid #2a4a7a",borderRadius:20,color:"#7a96b0",fontSize:12,fontFamily:"monospace"}}>
                  {p==="Tutti"?`Tutti (${SEDI.length})`:p}
                </button>
              ))}
            </div>
            {selectedSedi.length>=2&&<div style={{padding:"8px 14px",background:"#1a2a10",border:"1px solid #4a8a2a44",borderRadius:8,marginBottom:12,fontSize:12,color:"#8aaa6a"}}>✓ 2 sedi selezionate. Rimuovine una per cambiarla.</div>}
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(270px,1fr))",gap:10,maxHeight:400,overflowY:"auto",paddingRight:4}}>
              {filteredSedi.map(sede=>{
                const selIdx=selectedSedi.findIndex(s=>s.id===sede.id);
                const isDisabled=selectedSedi.length>=2&&selIdx===-1;
                return(
                  <div key={sede.id} className={`sede-card ${selIdx===0?"sel1":selIdx===1?"sel2":""}`}
                    onClick={()=>!isDisabled&&toggleSede(sede)}
                    style={{background:"#0d1b35",border:"1px solid #1a3a6b",borderRadius:10,padding:"12px 14px",opacity:isDisabled?.4:1,cursor:isDisabled?"not-allowed":"pointer"}}>
                    <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:8}}>
                      <div style={{flex:1}}>
                        <div style={{fontSize:11,color:"#5a7a9a",fontFamily:"monospace",marginBottom:3}}>{sede.flag} {sede.codice}</div>
                        <div style={{fontSize:13,color:"#c5d5de",fontWeight:600,lineHeight:1.35}}>{sede.uni}</div>
                        <div style={{display:"flex",gap:6,marginTop:6,flexWrap:"wrap"}}>
                          <Tag color="#1a3a6b" accent="#7a96b0">{sede.lingua} {sede.livello}</Tag>
                          <Tag color="#152030" accent="#5a8a6a">📅 {sede.mesi}m</Tag>
                          <Tag color="#2a1535" accent="#8a68a0">👥 {sede.nStudenti}</Tag>
                        </div>
                      </div>
                      {selIdx>=0&&<div style={{color:selIdx===0?"#c8a84b":"#7ab8d4",fontSize:12,fontWeight:700,flexShrink:0,background:selIdx===0?"#1a2a10":"#0d1f2a",border:`1px solid ${selIdx===0?"#c8a84b55":"#7ab8d455"}`,borderRadius:6,padding:"2px 8px"}}>SEDE {selIdx+1}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
            {filteredSedi.length===0&&<div style={{textAlign:"center",color:"#3a5a7a",padding:24}}>Nessuna sede trovata</div>}
          </>)}
        </div>

        {error&&<div style={{background:"#2a1515",border:"1px solid #e07a5f55",borderRadius:10,padding:"10px 16px",marginBottom:18,color:"#e07a5f",fontSize:13}}>⚠️ {error}</div>}

        <div style={{textAlign:"center",marginBottom:36}}>
          <button onClick={analyze} disabled={loading||selectedSedi.length===0||esamiSelezionati.length===0}
            style={{background:loading||selectedSedi.length===0||esamiSelezionati.length===0?"#1a2a40":"linear-gradient(135deg,#c8a84b,#d4a64a)",border:"none",borderRadius:12,padding:"14px 44px",fontSize:15,fontWeight:600,color:loading||selectedSedi.length===0?"#3a5a7a":"#0a0f1e",cursor:loading||selectedSedi.length===0?"not-allowed":"pointer",transition:"all .2s"}}>
            {loading
              ?<span style={{display:"flex",alignItems:"center",gap:10}}><span style={{display:"inline-block",animation:"spin 1s linear infinite"}}>⟳</span>Generazione in corso...</span>
              :selectedSedi.length===2?"🌍 Genera Piano Comparativo Erasmus":"🌍 Genera Piano di Studi Erasmus"}
          </button>
          {selectedSedi.length===0&&<div style={{fontSize:12,color:"#3a5a7a",marginTop:8}}>Seleziona almeno una sede partner</div>}
        </div>

        {result&&(
          <div style={{background:"#0d1b35",border:"1px solid #c8a84b44",borderRadius:16,padding:"24px 28px",boxShadow:"0 8px 40px rgba(0,0,0,.5)",animation:"fadeIn .4s ease"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20,paddingBottom:14,borderBottom:"1px solid #c8a84b22",flexWrap:"wrap",gap:12}}>
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <span style={{fontSize:20}}>📋</span>
                <div>
                  <div style={{fontSize:16,color:"#e2c97e"}}>{selectedSedi.length===2?"Piano Comparativo":"Piano Erasmus"} — {selectedSedi.map(s=>`${s.flag} ${s.uni}`).join(" vs ")}</div>
                  <div style={{fontSize:11,color:"#5a7a9a",marginTop:1}}>{studentName&&<strong style={{color:"#c8a84b"}}>{studentName}</strong>} · LMG/01 · {esamiAttivi.length} materie</div>
                </div>
              </div>
              <div style={{display:"flex",gap:8}}>
                <button onClick={()=>setShowSedi(true)} style={{background:"none",border:"1px solid #2a4a7a",borderRadius:8,padding:"8px 16px",fontSize:13,color:"#7a96b0",cursor:"pointer"}}>✏️ Modifica</button>
                <button onClick={handleDocx} disabled={docxLoading}
                  style={{display:"inline-flex",alignItems:"center",gap:8,background:docxLoading?"#2a3a5a":"linear-gradient(135deg,#1a5a8b,#1e6ab0)",border:"1px solid #3080c055",borderRadius:10,padding:"10px 20px",fontSize:13,fontWeight:700,color:docxLoading?"#5a7a9a":"#fff",cursor:docxLoading?"not-allowed":"pointer"}}>
                  {docxLoading?<><span style={{display:"inline-block",animation:"spin 1s linear infinite"}}>⟳</span> Word...</>:<>📝 Scarica .docx</>}
                </button>
              </div>
            </div>
            <div>{renderMd(result)}</div>
            <div style={{marginTop:18,fontSize:11,color:"#3a5a7a",fontStyle:"italic",borderTop:"1px solid #c8a84b11",paddingTop:12}}>
              ⚠️ Piano orientativo — Il riconoscimento definitivo è subordinato all'approvazione della Commissione Erasmus del Dipartimento di Giurisprudenza di Perugia (Learning Agreement).
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
