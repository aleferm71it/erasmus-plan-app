#!/usr/bin/env python3
import http.server
import socketserver
import json
import os
from pathlib import Path

PORT = 8000
DATA_FILE = Path(__file__).parent / "sedi_data.json"

class MyHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/':
            self.path = '/index.html'
        return super().do_GET()

    def do_POST(self):
        content_length = int(self.headers['Content-Length'])
        body = self.rfile.read(content_length)

        try:
            data = json.loads(body)
            with open(DATA_FILE, 'w', encoding='utf-8') as f:
                json.dump(data, f, indent=2, ensure_ascii=False)

            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"ok": True}).encode())
        except Exception as e:
            self.send_response(500)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"error": str(e)}).encode())

    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

# HTML inline
HTML = '''<!DOCTYPE html>
<html lang="it">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Erasmus+ Plan Manager</title>
    <style>
        * { box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            margin: 0;
            padding: 20px;
            min-height: 100vh;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 12px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            padding: 30px;
        }
        h1 {
            color: #333;
            margin-top: 0;
            border-bottom: 3px solid #667eea;
            padding-bottom: 15px;
        }
        .controls {
            display: flex;
            gap: 10px;
            margin-bottom: 20px;
            flex-wrap: wrap;
        }
        button {
            padding: 10px 20px;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 14px;
            font-weight: 600;
            transition: all 0.2s;
        }
        .btn-add { background: #667eea; color: white; }
        .btn-add:hover { background: #5568d3; transform: translateY(-2px); }
        .btn-edit { background: #48bb78; color: white; }
        .btn-edit:hover { background: #38a169; }
        .btn-delete { background: #f56565; color: white; }
        .btn-delete:hover { background: #e53e3e; }
        .btn-save { background: #ed8936; color: white; }
        .btn-save:hover { background: #dd6b20; }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }
        th {
            background: #667eea;
            color: white;
            padding: 12px;
            text-align: left;
            font-weight: 600;
        }
        td {
            padding: 12px;
            border-bottom: 1px solid #e2e8f0;
        }
        tr:hover {
            background: #f7fafc;
        }
        tr.selected td {
            background: #bee3f8;
        }

        .modal {
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            z-index: 1000;
            align-items: center;
            justify-content: center;
        }
        .modal.show {
            display: flex;
        }
        .modal-content {
            background: white;
            padding: 30px;
            border-radius: 12px;
            max-width: 500px;
            width: 90%;
            max-height: 80vh;
            overflow-y: auto;
        }
        .form-group {
            margin-bottom: 15px;
        }
        label {
            display: block;
            margin-bottom: 5px;
            font-weight: 600;
            color: #333;
        }
        input, select {
            width: 100%;
            padding: 10px;
            border: 1px solid #cbd5e0;
            border-radius: 6px;
            font-size: 14px;
        }
        input:focus, select:focus {
            outline: none;
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }
        .modal-buttons {
            display: flex;
            gap: 10px;
            margin-top: 20px;
        }
        .modal-buttons button {
            flex: 1;
        }
        .info {
            color: #666;
            margin-top: 20px;
            padding: 15px;
            background: #f7fafc;
            border-radius: 6px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🌍 Erasmus+ Plan Manager</h1>

        <div class="controls">
            <button class="btn-add" onclick="openAddModal()">➕ Aggiungi Sede</button>
            <button class="btn-edit" onclick="openEditModal()">✏️ Modifica</button>
            <button class="btn-delete" onclick="deleteSede()">🗑️ Elimina</button>
            <button class="btn-save" onclick="saveData()">💾 Salva</button>
        </div>

        <table id="table">
            <thead>
                <tr>
                    <th>Paese</th>
                    <th>Università</th>
                    <th>Lingua</th>
                    <th>Livello</th>
                    <th>Mesi</th>
                </tr>
            </thead>
            <tbody id="tbody"></tbody>
        </table>

        <div class="info">
            <strong>Total:</strong> <span id="count">0</span> sedi
        </div>
    </div>

    <div class="modal" id="modal">
        <div class="modal-content">
            <h2 id="modalTitle">Aggiungi Sede</h2>
            <div class="form-group">
                <label>Paese:</label>
                <input type="text" id="paese" placeholder="es. Italia">
            </div>
            <div class="form-group">
                <label>Università:</label>
                <input type="text" id="uni" placeholder="es. Università di Roma">
            </div>
            <div class="form-group">
                <label>Lingua:</label>
                <input type="text" id="lingua" placeholder="es. Italiano">
            </div>
            <div class="form-group">
                <label>Livello:</label>
                <input type="text" id="livello" placeholder="es. B1">
            </div>
            <div class="form-group">
                <label>Mesi:</label>
                <input type="number" id="mesi" placeholder="es. 6">
            </div>
            <div class="modal-buttons">
                <button class="btn-save" onclick="saveModal()">Salva</button>
                <button style="background: #cbd5e0; color: #333;" onclick="closeModal()">Annulla</button>
            </div>
        </div>
    </div>

    <script>
        let sedi = [];
        let selectedIndex = null;
        let isEditing = false;

        function loadData() {
            fetch('/sedi_data.json')
                .then(r => r.json())
                .then(d => {
                    sedi = d.sedi || [];
                    renderTable();
                })
                .catch(e => console.error('Errore:', e));
        }

        function renderTable() {
            const tbody = document.getElementById('tbody');
            tbody.innerHTML = '';
            sedi.forEach((s, i) => {
                const tr = document.createElement('tr');
                tr.onclick = () => {
                    document.querySelectorAll('tr').forEach(t => t.classList.remove('selected'));
                    tr.classList.add('selected');
                    selectedIndex = i;
                };
                tr.innerHTML = `
                    <td>${s.paese}</td>
                    <td>${s.uni}</td>
                    <td>${s.lingua}</td>
                    <td>${s.livello}</td>
                    <td>${s.mesi}</td>
                `;
                tbody.appendChild(tr);
            });
            document.getElementById('count').textContent = sedi.length;
        }

        function openAddModal() {
            isEditing = false;
            document.getElementById('modalTitle').textContent = 'Aggiungi Sede';
            document.getElementById('paese').value = '';
            document.getElementById('uni').value = '';
            document.getElementById('lingua').value = '';
            document.getElementById('livello').value = '';
            document.getElementById('mesi').value = '';
            document.getElementById('modal').classList.add('show');
        }

        function openEditModal() {
            if (selectedIndex === null) {
                alert('Seleziona una sede');
                return;
            }
            isEditing = true;
            const s = sedi[selectedIndex];
            document.getElementById('modalTitle').textContent = 'Modifica Sede';
            document.getElementById('paese').value = s.paese;
            document.getElementById('uni').value = s.uni;
            document.getElementById('lingua').value = s.lingua;
            document.getElementById('livello').value = s.livello;
            document.getElementById('mesi').value = s.mesi;
            document.getElementById('modal').classList.add('show');
        }

        function closeModal() {
            document.getElementById('modal').classList.remove('show');
        }

        function saveModal() {
            const newSede = {
                paese: document.getElementById('paese').value,
                uni: document.getElementById('uni').value,
                lingua: document.getElementById('lingua').value,
                livello: document.getElementById('livello').value,
                mesi: parseInt(document.getElementById('mesi').value) || 0
            };

            if (!newSede.paese || !newSede.uni) {
                alert('Compila paese e università');
                return;
            }

            if (isEditing) {
                Object.assign(sedi[selectedIndex], newSede);
            } else {
                sedi.push(newSede);
            }

            renderTable();
            closeModal();
        }

        function deleteSede() {
            if (selectedIndex === null) {
                alert('Seleziona una sede');
                return;
            }
            if (confirm('Elimina questa sede?')) {
                sedi.splice(selectedIndex, 1);
                selectedIndex = null;
                renderTable();
            }
        }

        function saveData() {
            const data = { sedi };
            fetch('/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
            .then(r => r.json())
            .then(() => alert('Dati salvati!'))
            .catch(e => alert('Errore: ' + e));
        }

        loadData();
    </script>
</body>
</html>
'''

class MyRequestHandler(MyHandler):
    def do_GET(self):
        if self.path == '/' or self.path == '/index.html':
            self.send_response(200)
            self.send_header('Content-type', 'text/html; charset=utf-8')
            self.end_headers()
            self.wfile.write(HTML.encode())
        elif self.path == '/sedi_data.json':
            try:
                with open(DATA_FILE, 'r', encoding='utf-8') as f:
                    content = f.read()
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(content.encode())
            except:
                self.send_response(404)
                self.end_headers()
        else:
            self.send_response(404)
            self.end_headers()

if __name__ == '__main__':
    with socketserver.TCPServer(("", PORT), MyRequestHandler) as httpd:
        print(f"🌐 Server attivo su http://localhost:{PORT}")
        print("Apri il browser e vai a: http://localhost:8000")
        print("Premi Ctrl+C per fermare il server")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer fermato!")
