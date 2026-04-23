import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";
import UsersPage from "./features/users/UsersPage";
import CatalogPage from "./features/catalog/CatalogPage";

function App() {
  return (
    <BrowserRouter>
      <nav style={{ display: "flex", gap: 12, padding: 16 }}>
        <Link to="/users">Users</Link>
        <Link to="/catalog">Catalog</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Navigate to="/users" replace />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/catalog" element={<CatalogPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;