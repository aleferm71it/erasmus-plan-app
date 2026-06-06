# 🌍 Erasmus+ Plan Manager - Documentazione Completa

## 📋 Riepilogo Progetto

Progetto per creare un'app di gestione dei piani di studio Erasmus+ per l'Università di Perugia (Dipartimento di Giurisprudenza).

**Data inizio:** 6 Giugno 2026  
**Stato:** ✅ COMPLETATO

---

## 🎯 Obiettivi Raggiunti

✅ **App Web Online** - Accessibile da browser, gratuita su Vercel  
✅ **App Web Locale** - Funziona offline su Mac/Windows con Python  
✅ **Gestione Sedi** - Aggiungi/modifica/elimina università partner  
✅ **Piano Comparativo** - Genera piani confrontando esami italiani con esteri  
✅ **Download Word** - Esporta i piani in documenti .docx  

---

## 🚀 2 SOLUZIONI DISPONIBILI

### Soluzione 1: APP ONLINE (Consigliata) 🌐

**URL:** https://erasmus-plan-app.vercel.app

**Vantaggi:**
- ✅ Accessibile da qualsiasi device (Mac, Windows, iPhone, iPad)
- ✅ Nessun setup necessario
- ✅ Sempre aggiornata (deploy automatico da GitHub)
- ✅ Funzionalità complete: selezione sedi, esami, generazione piani, download Word

**Come usarla:**
1. Apri: https://erasmus-plan-app.vercel.app
2. Seleziona fino a 2 università estere
3. Scegli gli esami che cerchi all'estero
4. Clicca "Genera Piano Comparativo Erasmus"
5. Scarica il documento Word (.docx)

**Tech Stack:**
- React.js
- Vercel (hosting)
- GitHub (version control)

---

### Soluzione 2: APP LOCALE (Offline) 💻

**Per Mac/Windows senza internet**

**Vantaggi:**
- ✅ Funziona offline
- ✅ Nessun dipendenza da internet
- ✅ Semplice da usare

**Come usarla:**

**Su Mac:**
```bash
# Apri Terminale e naviga nella cartella istruzioni/
cd /percorso/della/cartella/istruzioni

# Lancia l'app
python3 erasmus_web.py

# Apri il browser e vai a
http://localhost:8000
```

**Su Windows:**
```powershell
# Apri PowerShell e naviga nella cartella
cd C:\percorso\della\cartella\istruzioni

# Lancia l'app
python erasmus_web.py

# Apri il browser e vai a
http://localhost:8000
```

**Cosa contiene:**
- `erasmus_web.py` - Server web locale
- `sedi_data.json` - Database sedi (42 università partner)
- `ISTRUZIONI.txt` - Guida passo passo

---

## 📁 Struttura File Progetto

```
erasmus-app/
├── src/
│   ├── erasmus_app_v2.jsx        # Componente React principale
│   ├── App.js                     # Entry point React
│   └── index.js
│
├── public/
│   ├── sedi.json                  # Dati sedi (per React)
│   ├── index.html
│   └── favicon.ico
│
├── istruzioni/                    # Cartella per distribuire l'app locale
│   ├── erasmus_web.py
│   ├── sedi_data.json
│   └── ISTRUZIONI.txt
│
├── erasmus_web.py                 # App locale (standalone)
├── erasmus_desktop.py             # App desktop con tkinter (legacy)
│
├── package.json
├── README.md                       # Readme originale CRA
└── PROGETTO.md                     # Questo file
```

---

## 🔧 Configurazione Setup

### Prerequisiti (Per versione locale)

**Mac:**
```bash
# Python 3 (di solito preinstallato)
python3 --version
```

**Windows:**
- Scarica Python da https://www.python.org/downloads/
- **IMPORTANTE:** Spunta "Add Python to PATH" durante l'installazione

---

## 📊 Database Sedi

**42 Università partner** in:
- 🇦🇹 Austria (1)
- 🇧🇪 Belgio (2)
- 🇪🇪 Estonia (1)
- 🇫🇷 Francia (6)
- 🇩🇪 Germania (5)
- 🇬🇷 Grecia (1)
- 🇱🇹 Lituania (1)
- 🇲🇹 Malta (1)
- 🇵🇱 Polonia (3)
- 🇵🇹 Portogallo (3)
- 🇲🇰 Macedonia del Nord (1)
- 🇷🇴 Romania (2)
- 🇷🇸 Serbia (1)
- 🇸🇰 Slovacchia (1)
- 🇪🇸 Spagna (9)
- 🇹🇷 Turchia (2)

**Dati per ogni sede:**
- ID e Codice Erasmus
- Paese e Università
- Lingua e Livello (A2, B1, B2, ecc)
- Numero studenti max
- Durata mobilità (mesi)

---

## 🎓 Esami Disponibili

**15 Esami LMG/01** (Giurisprudenza):
- Diritto Romano
- Filosofia del Diritto
- Economia Politica
- Diritto Internazionale
- Diritto del Lavoro
- Diritto Privato Comparato
- Diritto dell'Unione Europea
- Diritto Pubblico Comparato
- Diritto Tributario
- Diritto Ecclesiastico
- E altri...

**Esami NON sostenibili all'estero:**
- ❌ Diritto Privato/Civile
- ❌ Diritto Costituzionale
- ❌ Diritto Penale
- ❌ Diritto Commerciale
- ❌ Diritto Amministrativo
- ❌ Procedure Civili/Penali

---

## 🔄 Workflow GitHub + Vercel

**Automatico:**
1. ✏️ Modifica codice su Mac
2. 📤 Commit e push a GitHub
3. 🔄 Vercel detecta il push
4. 🏗️ Build automatico (npm run build)
5. 🚀 Deploy in production
6. ✅ App aggiornata online in ~2 minuti

**Repository:**  
https://github.com/aleferm71it/erasmus-plan-app

---

## 📝 Iterazioni e Tentativi

### Iterazione 1: React Web App con Vercel ✅
**Risultato:** App online funzionante  
**Problemi incontrati:** File sedi.json non veniva caricato nei primi tentativi  
**Soluzione:** Importazione hardcoded dei dati nel componente

### Iterazione 2: App Desktop Python con Tkinter 🔄
**Tentativo:** Creare un'app desktop con GUI  
**Problemi:** Errore Tk deprecato su macOS  
**Status:** Non utilizzato (abbandonato per soluzione web)

### Iterazione 3: App Web Server Local (Python) ✅
**Risultato:** Server HTTP locale perfettamente funzionante  
**URL locale:** http://localhost:8000  
**Files:** erasmus_web.py + sedi_data.json  
**Vantaggi:** Offline, no dipendenze, semplice

### Iterazione 4: Build Vercel - Errore ESLint ❌
**Errore:** Regex invalida `/[^\x00-\xFF]/g` alla linea 35  
**Soluzione:** Rimozione regex non necessaria  
**Risultato:** ✅ Build riuscito

---

## 🎯 Funzionalità Finale

### App Vercel Online
```
[Seleziona 2 Università] → [Scegli Esami] → [Genera Piano] → [Scarica Word]
```

**Features:**
- ✅ Filtro per paese
- ✅ Ricerca libera per università
- ✅ Selezione esami per anno
- ✅ Piano comparativo tra 2 sedi
- ✅ Export documento Word (.docx)
- ✅ Styling moderno e responsive

### App Locale
```
[Interfaccia Web Browser] → [CRUD Sedi] → [Salva JSON]
```

**Features:**
- ✅ Aggiungi sede manualmente
- ✅ Modifica dati esistenti
- ✅ Elimina sedi
- ✅ Salva in JSON
- ✅ Tabella interattiva

---

## 💾 Come Condividere l'App Locale

**Cartella "istruzioni" contiene:**
- `erasmus_web.py` (l'app)
- `sedi_data.json` (i dati)
- `ISTRUZIONI.txt` (guida d'uso)

**Per distribuire:**
1. Copia la cartella `istruzioni/`
2. Manda via email/USB/cloud
3. Chi la riceve esegue: `python3 erasmus_web.py` (Mac) o `python erasmus_web.py` (Windows)
4. Apre il browser su `http://localhost:8000`

---

## 🚨 Troubleshooting

### App Vercel non carica
- ✅ Ricarica pagina (Cmd+R o Ctrl+F5)
- ✅ Cancella cache browser
- ✅ Prova URL: https://erasmus-plan-app.vercel.app

### App locale: "Server non raggiungibile"
- ✅ Verifica che il server è in esecuzione nel terminale
- ✅ Prova: `http://127.0.0.1:8000` al posto di `localhost:8000`
- ✅ Controlla che sedi_data.json è nella stessa cartella di erasmus_web.py

### App locale: "Failed to fetch"
- ✅ Ferma il server (Ctrl+C)
- ✅ Rilancialo: `python3 erasmus_web.py`
- ✅ Ricarica il browser

### Python non trovato (Windows)
- ✅ Reinstalla Python da https://www.python.org/downloads/
- ✅ Spunta "Add Python to PATH"
- ✅ Riavvia il PC

---

## 📚 Tech Stack Summary

### Frontend
- **React.js** - UI framework
- **React Scripts** - Build tool
- **HTML/CSS/JavaScript** - Markup & styling

### Backend (locale)
- **Python 3** - Runtime
- **http.server** - Server HTTP built-in

### Hosting
- **Vercel** - Deployment gratuito
- **GitHub** - Version control + CI/CD

### Database
- **JSON** - File-based storage (sedi.json)

### Librerie Specifiche
- **docx** (unpkg CDN) - Generazione documenti Word
- **Anthropic API** - Generazione piani con Claude

---

## 📞 Contatti & Supporto

**Repository GitHub:**  
https://github.com/aleferm71it/erasmus-plan-app

**Branch:** main  
**Ultimo commit:** Fix ESLint error in regex

---

## ✅ Checklist Finale

- [x] App React online funzionante
- [x] App locale Python funzionante
- [x] Database 42 sedi Erasmus
- [x] 15 Esami LMG/01
- [x] Generazione piani comparativi
- [x] Export Word (.docx)
- [x] GitHub integration
- [x] Vercel CI/CD
- [x] Documentazione completa
- [x] Cartella "istruzioni" per distribuzione

---

**🎉 PROGETTO COMPLETATO CON SUCCESSO! 🎉**

Creato: 6 Giugno 2026  
Completato: 6 Giugno 2026
