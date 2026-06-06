import tkinter as tk
from tkinter import ttk, messagebox, filedialog
import json
import os
from pathlib import Path

class ErasmusApp:
    def __init__(self, root):
        self.root = root
        self.root.title("Erasmus+ Plan Manager")
        self.root.geometry("900x600")
        self.root.minsize(800, 500)

        self.data_file = Path(os.path.dirname(__file__)) / "sedi_data.json"
        self.sedi = []
        self.selected_index = None

        self.load_data()
        self.create_ui()

    def load_data(self):
        """Carica i dati dal JSON"""
        try:
            if self.data_file.exists():
                with open(self.data_file, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    self.sedi = data.get('sedi', [])
            else:
                self.sedi = []
        except Exception as e:
            messagebox.showerror("Errore", f"Errore nel caricamento: {e}")
            self.sedi = []

    def save_data(self):
        """Salva i dati nel JSON"""
        try:
            with open(self.data_file, 'w', encoding='utf-8') as f:
                json.dump({'sedi': self.sedi}, f, indent=2, ensure_ascii=False)
            messagebox.showinfo("Successo", "Dati salvati!")
        except Exception as e:
            messagebox.showerror("Errore", f"Errore nel salvataggio: {e}")

    def create_ui(self):
        """Crea l'interfaccia grafica"""
        # Frame superiore con bottoni
        top_frame = ttk.Frame(self.root)
        top_frame.pack(fill=tk.X, padx=10, pady=10)

        ttk.Button(top_frame, text="➕ Aggiungi Sede", command=self.open_add_dialog).pack(side=tk.LEFT, padx=5)
        ttk.Button(top_frame, text="✏️ Modifica", command=self.open_edit_dialog).pack(side=tk.LEFT, padx=5)
        ttk.Button(top_frame, text="🗑️ Elimina", command=self.delete_sede).pack(side=tk.LEFT, padx=5)
        ttk.Button(top_frame, text="💾 Salva", command=self.save_data).pack(side=tk.LEFT, padx=5)

        # Frame tabella
        table_frame = ttk.Frame(self.root)
        table_frame.pack(fill=tk.BOTH, expand=True, padx=10, pady=10)

        # Scrollbar
        scrollbar = ttk.Scrollbar(table_frame)
        scrollbar.pack(side=tk.RIGHT, fill=tk.Y)

        # Treeview (tabella)
        self.tree = ttk.Treeview(
            table_frame,
            columns=("Paese", "Università", "Lingua", "Livello", "Mesi"),
            height=15,
            yscrollcommand=scrollbar.set
        )
        scrollbar.config(command=self.tree.yview)

        self.tree.column("#0", width=50, heading="ID")
        self.tree.column("Paese", width=80, heading="Paese")
        self.tree.column("Università", width=300, heading="Università")
        self.tree.column("Lingua", width=100, heading="Lingua")
        self.tree.column("Livello", width=60, heading="Livello")
        self.tree.column("Mesi", width=50, heading="Mesi")

        self.tree.heading("#0", text="ID")
        self.tree.heading("Paese", text="Paese")
        self.tree.heading("Università", text="Università")
        self.tree.heading("Lingua", text="Lingua")
        self.tree.heading("Livello", text="Livello")
        self.tree.heading("Mesi", text="Mesi")

        self.tree.pack(fill=tk.BOTH, expand=True)
        self.tree.bind("<ButtonRelease-1>", self.on_select)

        # Frame info
        info_frame = ttk.Frame(self.root)
        info_frame.pack(fill=tk.X, padx=10, pady=10)

        self.info_label = ttk.Label(info_frame, text="")
        self.info_label.pack(side=tk.LEFT)

        self.refresh_table()

    def refresh_table(self):
        """Aggiorna la tabella con i dati"""
        for item in self.tree.get_children():
            self.tree.delete(item)

        for i, sede in enumerate(self.sedi):
            self.tree.insert("", "end", text=str(i),
                values=(
                    sede.get("paese", ""),
                    sede.get("uni", ""),
                    sede.get("lingua", ""),
                    sede.get("livello", ""),
                    sede.get("mesi", "")
                ))

        self.info_label.config(text=f"Total: {len(self.sedi)} sedi")

    def on_select(self, event):
        """Seleziona una riga"""
        selection = self.tree.selection()
        if selection:
            self.selected_index = int(self.tree.item(selection[0])['text'])

    def open_add_dialog(self):
        """Apre dialog per aggiungere una sede"""
        dialog = tk.Toplevel(self.root)
        dialog.title("Aggiungi Sede")
        dialog.geometry("500x400")

        # Form
        ttk.Label(dialog, text="ID:").grid(row=0, column=0, sticky=tk.W, padx=10, pady=5)
        id_entry = ttk.Entry(dialog, width=30)
        id_entry.grid(row=0, column=1, padx=10, pady=5)

        ttk.Label(dialog, text="Codice:").grid(row=1, column=0, sticky=tk.W, padx=10, pady=5)
        codice_entry = ttk.Entry(dialog, width=30)
        codice_entry.grid(row=1, column=1, padx=10, pady=5)

        ttk.Label(dialog, text="Paese:").grid(row=2, column=0, sticky=tk.W, padx=10, pady=5)
        paese_entry = ttk.Entry(dialog, width=30)
        paese_entry.grid(row=2, column=1, padx=10, pady=5)

        ttk.Label(dialog, text="Flag:").grid(row=3, column=0, sticky=tk.W, padx=10, pady=5)
        flag_entry = ttk.Entry(dialog, width=30)
        flag_entry.grid(row=3, column=1, padx=10, pady=5)

        ttk.Label(dialog, text="Università:").grid(row=4, column=0, sticky=tk.W, padx=10, pady=5)
        uni_entry = ttk.Entry(dialog, width=30)
        uni_entry.grid(row=4, column=1, padx=10, pady=5)

        ttk.Label(dialog, text="Lingua:").grid(row=5, column=0, sticky=tk.W, padx=10, pady=5)
        lingua_entry = ttk.Entry(dialog, width=30)
        lingua_entry.grid(row=5, column=1, padx=10, pady=5)

        ttk.Label(dialog, text="Livello (B1/B2):").grid(row=6, column=0, sticky=tk.W, padx=10, pady=5)
        livello_entry = ttk.Entry(dialog, width=30)
        livello_entry.grid(row=6, column=1, padx=10, pady=5)

        ttk.Label(dialog, text="N. Studenti:").grid(row=7, column=0, sticky=tk.W, padx=10, pady=5)
        nstudenti_entry = ttk.Entry(dialog, width=30)
        nstudenti_entry.grid(row=7, column=1, padx=10, pady=5)

        ttk.Label(dialog, text="Mesi:").grid(row=8, column=0, sticky=tk.W, padx=10, pady=5)
        mesi_entry = ttk.Entry(dialog, width=30)
        mesi_entry.grid(row=8, column=1, padx=10, pady=5)

        def save_sede():
            new_sede = {
                "id": id_entry.get(),
                "codice": codice_entry.get(),
                "paese": paese_entry.get(),
                "flag": flag_entry.get(),
                "uni": uni_entry.get(),
                "lingua": lingua_entry.get(),
                "livello": livello_entry.get(),
                "nStudenti": int(nstudenti_entry.get() or 0),
                "mesi": int(mesi_entry.get() or 0)
            }
            self.sedi.append(new_sede)
            self.refresh_table()
            dialog.destroy()
            messagebox.showinfo("Successo", "Sede aggiunta!")

        ttk.Button(dialog, text="Salva", command=save_sede).grid(row=9, column=1, sticky=tk.E, padx=10, pady=20)

    def open_edit_dialog(self):
        """Modifica una sede selezionata"""
        if self.selected_index is None:
            messagebox.showwarning("Attenzione", "Seleziona una sede da modificare")
            return

        sede = self.sedi[self.selected_index]

        dialog = tk.Toplevel(self.root)
        dialog.title("Modifica Sede")
        dialog.geometry("500x400")

        ttk.Label(dialog, text="Università:").grid(row=0, column=0, sticky=tk.W, padx=10, pady=5)
        uni_entry = ttk.Entry(dialog, width=30)
        uni_entry.insert(0, sede.get("uni", ""))
        uni_entry.grid(row=0, column=1, padx=10, pady=5)

        ttk.Label(dialog, text="Paese:").grid(row=1, column=0, sticky=tk.W, padx=10, pady=5)
        paese_entry = ttk.Entry(dialog, width=30)
        paese_entry.insert(0, sede.get("paese", ""))
        paese_entry.grid(row=1, column=1, padx=10, pady=5)

        ttk.Label(dialog, text="Lingua:").grid(row=2, column=0, sticky=tk.W, padx=10, pady=5)
        lingua_entry = ttk.Entry(dialog, width=30)
        lingua_entry.insert(0, sede.get("lingua", ""))
        lingua_entry.grid(row=2, column=1, padx=10, pady=5)

        ttk.Label(dialog, text="Livello:").grid(row=3, column=0, sticky=tk.W, padx=10, pady=5)
        livello_entry = ttk.Entry(dialog, width=30)
        livello_entry.insert(0, sede.get("livello", ""))
        livello_entry.grid(row=3, column=1, padx=10, pady=5)

        ttk.Label(dialog, text="Mesi:").grid(row=4, column=0, sticky=tk.W, padx=10, pady=5)
        mesi_entry = ttk.Entry(dialog, width=30)
        mesi_entry.insert(0, str(sede.get("mesi", "")))
        mesi_entry.grid(row=4, column=1, padx=10, pady=5)

        def update_sede():
            self.sedi[self.selected_index]["uni"] = uni_entry.get()
            self.sedi[self.selected_index]["paese"] = paese_entry.get()
            self.sedi[self.selected_index]["lingua"] = lingua_entry.get()
            self.sedi[self.selected_index]["livello"] = livello_entry.get()
            self.sedi[self.selected_index]["mesi"] = int(mesi_entry.get() or 0)
            self.refresh_table()
            dialog.destroy()
            messagebox.showinfo("Successo", "Sede modificata!")

        ttk.Button(dialog, text="Aggiorna", command=update_sede).grid(row=5, column=1, sticky=tk.E, padx=10, pady=20)

    def delete_sede(self):
        """Elimina una sede selezionata"""
        if self.selected_index is None:
            messagebox.showwarning("Attenzione", "Seleziona una sede da eliminare")
            return

        if messagebox.askyesno("Conferma", "Sei sicuro di voler eliminare questa sede?"):
            self.sedi.pop(self.selected_index)
            self.refresh_table()
            self.selected_index = None
            messagebox.showinfo("Successo", "Sede eliminata!")

if __name__ == "__main__":
    root = tk.Tk()
    app = ErasmusApp(root)
    root.mainloop()
