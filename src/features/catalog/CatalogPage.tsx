import { type FormEvent, useEffect, useState } from "react";
import { catalogApi, type CatalogItem } from "../../shared/api/catalogApi";
import ConfirmModal from "../../components/ConfirmModal";

type ToastType = "success" | "error" | "info";
type CatalogPageProps = { addToast: (message: string, type?: ToastType) => void };
type CatalogForm = { title: string; author: string; genre: string; year: number };

const initialForm: CatalogForm = {
  title: "", author: "", genre: "", year: new Date().getFullYear(),
};

export default function CatalogPage({ addToast }: CatalogPageProps) {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [form, setForm] = useState<CatalogForm>(initialForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<CatalogForm>(initialForm);

  const loadCatalog = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await catalogApi.getCatalog();
      setItems(data);
    } catch {
      setError("No se pudo cargar catalogo.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void (async () => { await loadCatalog(); })();
  }, []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError("");
      await catalogApi.createCatalogItem(form);
      setForm(initialForm);
      addToast("Item creado correctamente", "success");
      await loadCatalog();
    } catch {
      setError("No se pudo crear item.");
      addToast("Error al crear item", "error");
    } finally {
      setSaving(false);
    }
  };

  const onConfirmDelete = async () => {
    if (!deleteId) return;
    try {
      await catalogApi.deleteCatalogItem(deleteId);
      addToast("Item eliminado", "success");
      setDeleteId(null);
      await loadCatalog();
    } catch {
      addToast("Error al eliminar item", "error");
      setDeleteId(null);
    }
  };

  const startEdit = (i: CatalogItem) => {
    setEditId(i.id ?? null);
    setEditForm({ title: i.title, author: i.author, genre: i.genre, year: i.year });
  };

  const onSaveEdit = async (id: number) => {
    try {
      await catalogApi.updateCatalogItem(id, editForm);
      addToast("Item actualizado", "success");
      setEditId(null);
      await loadCatalog();
    } catch {
      addToast("Error al actualizar item", "error");
    }
  };

  return (
    <main className="card">
      <h1>Catalogo</h1>

      <form onSubmit={onSubmit}>
        <div className="form-row">
          <input placeholder="Titulo" value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))} required />
          <input placeholder="Autor" value={form.author}
            onChange={(e) => setForm((prev) => ({ ...prev, author: e.target.value }))} required />
          <input placeholder="Genero" value={form.genre}
            onChange={(e) => setForm((prev) => ({ ...prev, genre: e.target.value }))} required />
          <input type="number" placeholder="Year" value={form.year}
            onChange={(e) => setForm((prev) => ({ ...prev, year: Number(e.target.value) }))} required />
          <button className="btn-primary" type="submit" disabled={saving}>
            {saving ? "Guardando..." : "Crear"}
          </button>
        </div>
      </form>

      {error && <p className="message-error">{error}</p>}

      {loading ? (
        <p>Cargando...</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Titulo</th><th>Autor</th>
                <th>Genero</th><th>Year</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) =>
                editId === i.id ? (
                  <tr key={i.id}>
                    <td>{i.id}</td>
                    <td><input className="edit-input" value={editForm.title}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, title: e.target.value }))} /></td>
                    <td><input className="edit-input" value={editForm.author}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, author: e.target.value }))} /></td>
                    <td><input className="edit-input" value={editForm.genre}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, genre: e.target.value }))} /></td>
                    <td><input className="edit-input" type="number" value={editForm.year}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, year: Number(e.target.value) }))} /></td>
                    <td style={{ display: "flex", gap: 6 }}>
                      <button className="btn-primary btn-sm" onClick={() => void onSaveEdit(i.id!)}>Guardar</button>
                      <button className="btn-secondary btn-sm" onClick={() => setEditId(null)}>Cancelar</button>
                    </td>
                  </tr>
                ) : (
                  <tr key={i.id}>
                    <td>{i.id}</td><td>{i.title}</td><td>{i.author}</td>
                    <td>{i.genre}</td><td>{i.year}</td>
                    <td style={{ display: "flex", gap: 6 }}>
                      <button className="btn-primary btn-sm" onClick={() => startEdit(i)}>Editar</button>
                      <button className="btn-danger btn-sm" onClick={() => setDeleteId(i.id ?? null)}>Eliminar</button>
                    </td>
                  </tr>
                )
              )}
              {items.length === 0 && (
                <tr><td colSpan={6}>No hay items en catalogo.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {deleteId !== null && (
        <ConfirmModal
          message="¿Seguro que quieres eliminar este item?"
          onConfirm={() => void onConfirmDelete()}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </main>
  );
}