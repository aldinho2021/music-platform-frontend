import { type FormEvent, useEffect, useState } from "react";
import { usersApi, type User } from "../../shared/api/usersApi";
import ConfirmModal from "../../components/ConfirmModal";

type ToastType = "success" | "error" | "info";
type UsersPageProps = { addToast: (message: string, type?: ToastType) => void };
type UserForm = { username: string; email: string };

const initialForm: UserForm = { username: "", email: "" };

export default function UsersPage({ addToast }: UsersPageProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState<UserForm>(initialForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<UserForm>(initialForm);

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
    void (async () => { await loadUsers(); })();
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

  const onConfirmDelete = async () => {
    if (!deleteId) return;
    try {
      await usersApi.deleteUser(deleteId);
      addToast("Usuario eliminado", "success");
      setDeleteId(null);
      await loadUsers();
    } catch {
      addToast("Error al eliminar usuario", "error");
      setDeleteId(null);
    }
  };

  const startEdit = (u: User) => {
    setEditId(u.id ?? null);
    setEditForm({ username: u.username, email: u.email });
  };

  const onSaveEdit = async (id: number) => {
    try {
      await usersApi.updateUser(id, editForm);
      addToast("Usuario actualizado", "success");
      setEditId(null);
      await loadUsers();
    } catch {
      addToast("Error al actualizar usuario", "error");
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
              {users.map((u) =>
                editId === u.id ? (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>
                      <input
                        className="edit-input"
                        value={editForm.username}
                        onChange={(e) => setEditForm((prev) => ({ ...prev, username: e.target.value }))}
                      />
                    </td>
                    <td>
                      <input
                        className="edit-input"
                        type="email"
                        value={editForm.email}
                        onChange={(e) => setEditForm((prev) => ({ ...prev, email: e.target.value }))}
                      />
                    </td>
                    <td style={{ display: "flex", gap: 6 }}>
                      <button className="btn-primary btn-sm" onClick={() => void onSaveEdit(u.id!)}>
                        Guardar
                      </button>
                      <button className="btn-secondary btn-sm" onClick={() => setEditId(null)}>
                        Cancelar
                      </button>
                    </td>
                  </tr>
                ) : (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.username}</td>
                    <td>{u.email}</td>
                    <td style={{ display: "flex", gap: 6 }}>
                      <button className="btn-primary btn-sm" onClick={() => startEdit(u)}>
                        Editar
                      </button>
                      <button className="btn-danger btn-sm" onClick={() => setDeleteId(u.id ?? null)}>
                        Eliminar
                      </button>
                    </td>
                  </tr>
                )
              )}
              {users.length === 0 && (
                <tr><td colSpan={4}>No hay usuarios aún.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {deleteId !== null && (
        <ConfirmModal
          message="¿Seguro que quieres eliminar este usuario?"
          onConfirm={() => void onConfirmDelete()}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </main>
  );
}