import { type FormEvent, useEffect, useState } from "react";
import { catalogApi, type CatalogItem } from "../../shared/api/catalogApi";

type ToastType = "success" | "error" | "info";

type CatalogPageProps = {
  addToast: (message: string, type?: ToastType) => void;
};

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

export default function CatalogPage({ addToast }: CatalogPageProps) {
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
      addToast("Item creado correctamente", "success");
      await loadCatalog();
    } catch {
      setError("No se pudo crear item de catalogo.");
      addToast("Error al crear item", "error");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id?: number) => {
    if (!id) return;
    try {
      setError("");
      await catalogApi.deleteCatalogItem(id);
      addToast("Item eliminado", "success");
      await loadCatalog();
    } catch {
      setError("No se pudo eliminar item.");
      addToast("Error al eliminar item", "error");
    }
  };

  return (
    <main className="card">
      <h1>Catalogo</h1>

      <form onSubmit={onSubmit}>
        <div className="form-row">
          <input
            placeholder="Titulo"
            value={form.title}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, title: e.target.value }))
            }
            required
          />
          <input
            placeholder="Autor"
            value={form.author}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, author: e.target.value }))
            }
            required
          />
          <input
            placeholder="Genero"
            value={form.genre}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, genre: e.target.value }))
            }
            required
          />
          <input
            type="number"
            placeholder="Year"
            value={form.year}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, year: Number(e.target.value) }))
            }
            required
          />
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
                <th>ID</th>
                <th>Titulo</th>
                <th>Autor</th>
                <th>Genero</th>
                <th>Year</th>
                <th>Acciones</th>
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
                    <button
                      className="btn-danger"
                      onClick={() => void onDelete(i.id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={6}>No hay items en catalogo.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}