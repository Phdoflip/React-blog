import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function LoginPage() {
  const { users, login } = useAuth();
  const [selected, setSelected] = useState<number | null>(null);
  const nav = useNavigate();

  function doLogin() {
    if (selected) {
      login(selected);
      nav("/dashboard");
    }
  }

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <h2>Login de Autor</h2>
      <p>Escolha seu usuário para acessar o painel.</p>
      <select style={{ width: "100%", padding: 8 }} value={selected ?? ""} onChange={(e) => setSelected(Number(e.target.value))}>
        <option value="">-- selecione --</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>{u.name}</option>
        ))}
      </select>
      <div style={{ marginTop: 12 }}>
        <button onClick={doLogin} className="btn-primary" disabled={!selected}>Entrar</button>
      </div>
    </div>
  );
}
