import { type FormEvent, useEffect, useState } from "react";
import { usersApi, type User } from "../../shared/api/usersApi";

type UserForm = {
  username: string;
  email: string;
};

const initialForm: UserForm = {
  username: "",
  email: "",
};

export default function UsersPage() {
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
      await loadUsers();
    } catch {
      setError("No se pudo crear el usuario.");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id?: number) => {
    if (!id) return;
    try {
      setError("");
      await usersApi.deleteUser(id);
      await loadUsers();
    } catch {
      setError("No se pudo eliminar el usuario.");
    }
  };

  return (
    <main style={{ padding: 24, maxWidth: 900, margin: "0 auto" }}>
      <h1>Usuarios</h1>

      <form onSubmit={onSubmit} style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <input
          placeholder="Nombre"
          value={form.username}
          onChange={(e) => setForm((prev) => ({ ...prev, username: e.target.value }))}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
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
              <th align="left">Nombre</th>
              <th align="left">Email</th>
              <th align="left">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.username}</td>
                <td>{u.email}</td>
                <td>
                  <button onClick={() => void onDelete(u.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}