import { type FormEvent, useEffect, useState } from "react";
import { usersApi, type User } from "../../shared/api/usersApi";

type ToastType = "success" | "error" | "info";

type UsersPageProps = {
  addToast: (message: string, type?: ToastType) => void;
};

type UserForm = {
  username: string;
  email: string;
};

const initialForm: UserForm = {
  username: "",
  email: "",
};

export default function UsersPage({ addToast }: UsersPageProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState<UserForm>(initialForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await usersApi.getUsers();
      setUsers(data);
    } catch {
      setError("No se pudo cargar usuarios.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      await loadUsers();
    };
    void loadData();
  }, []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError("");
      await usersApi.createUser(form);
      setForm(initialForm);
      addToast("Usuario creado correctamente", "success");
      await loadUsers();
    } catch {
      setError("No se pudo crear el usuario.");
      addToast("Error al crear usuario", "error");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id?: number) => {
    if (!id) return;
    try {
      setError("");
      await usersApi.deleteUser(id);
      addToast("Usuario eliminado", "success");
      await loadUsers();
    } catch {
      setError("No se pudo eliminar el usuario.");
      addToast("Error al eliminar usuario", "error");
    }
  };

  return (
    <main className="card">
      <h1>Usuarios</h1>

      <form onSubmit={onSubmit}>
        <div className="form-row">
          <input
            placeholder="Username"
            value={form.username}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, username: e.target.value }))
            }
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, email: e.target.value }))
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
                <th>Username</th>
                <th>Email</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.username}</td>
                  <td>{u.email}</td>
                  <td>
                    <button
                      className="btn-danger"
                      onClick={() => void onDelete(u.id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={4}>No hay usuarios aún.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}