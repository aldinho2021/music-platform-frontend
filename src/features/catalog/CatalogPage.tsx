import { type FormEvent, useEffect, useState } from "react";
import { catalogApi, type CatalogItem } from "../../shared/api/catalogApi";

type CatalogForm = {
  title: string;
  author: string;
  genre: string;
  year: number;
};

const initialForm: CatalogForm = {
  title: "",
  author: "",
  genre: "",
  year: new Date().getFullYear(),
};

export default function CatalogPage() {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [form, setForm] = useState<CatalogForm>(initialForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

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
    const loadData = async () => {
        await loadCatalog();
    };
    void loadData();
    }, []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError("");
      await catalogApi.createCatalogItem(form);
      setForm(initialForm);
      await loadCatalog();
    } catch {
      setError("No se pudo crear item de catalogo.");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id?: number) => {
    if (!id) return;
    try {
      setError("");
      await catalogApi.deleteCatalogItem(id);
      await loadCatalog();
    } catch {
      setError("No se pudo eliminar item.");
    }
  };

  return (
    <main style={{ padding: 24, maxWidth: 1000, margin: "0 auto" }}>
      <h1>Catalogo</h1>

      <form onSubmit={onSubmit} style={{ display: "grid", gap: 8, marginBottom: 16 }}>
        <input
          placeholder="Titulo"
          value={form.title}
          onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
          required
        />
        <input
          placeholder="Autor"
          value={form.author}
          onChange={(e) => setForm((prev) => ({ ...prev, author: e.target.value }))}
          required
        />
        <input
          placeholder="Genero"
          value={form.genre}
          onChange={(e) => setForm((prev) => ({ ...prev, genre: e.target.value }))}
          required
        />
        <input
          type="number"
          placeholder="Year"
          value={form.year}
          onChange={(e) => setForm((prev) => ({ ...prev, year: Number(e.target.value) }))}
          required
        />
        <button type="submit" disabled={saving}>
          {saving ? "Guardando..." : "Crear"}
        </button>
      </form>

      {error && <p style={{ color: "crimson" }}>{error}</p>}
      {loading ? (
        <p>Cargando...</p>
      ) : (
        <table width="100%" cellPadding={8} style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th align="left">ID</th>
              <th align="left">Titulo</th>
              <th align="left">Autor</th>
              <th align="left">Genero</th>
              <th align="left">Year</th>
              <th align="left">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id}>
                <td>{i.id}</td>
                <td>{i.title}</td>
                <td>{i.author}</td>
                <td>{i.genre}</td>
                <td>{i.year}</td>
                <td>
                  <button onClick={() => void onDelete(i.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}