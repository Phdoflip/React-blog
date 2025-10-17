import { Outlet, Link } from "react-router-dom";
import { getAvatarUrl } from "../utils/avatar";
import { useEffect, useState } from "react";
import { getPosts } from "../api/api";
import { useAuth } from "../contexts/AuthContext";

function UserProfile() {
  const { user, logout } = useAuth();
  const id = user?.id ?? "anon";
  return (
    <>
      <img className="avatar" src={getAvatarUrl(id, 128)} alt="avatar" />
      <div>
        <div className="username">{user ? user.name : "Convidado"}</div>
        <div className="muted">{user ? `@${String(user.name).split(" ")[0].toLowerCase()}` : "@seuusuario"}</div>
        <div style={{ marginTop: 8 }}>
          {user ? (
            <button onClick={() => logout()} style={{ fontSize: 12 }}>Sair</button>
          ) : (
            <Link to="/login"><button style={{ fontSize: 12 }}>Entrar</button></Link>
          )}
        </div>
      </div>
    </>
  );
}

type TrendingPost = { id: number; title: string };

export default function MainLayout() {
  const [provider, setProvider] = useState(localStorage.getItem("avatar_provider") ?? "picsum");
  const [style, setStyle] = useState(localStorage.getItem("avatar_style") ?? "identicon");
  const [trending, setTrending] = useState<TrendingPost[]>([]);

  useEffect(() => {
    localStorage.setItem("avatar_provider", provider);
  }, [provider]);

  useEffect(() => {
    localStorage.setItem("avatar_style", style);
  }, [style]);

  // Trending random posts that appear/disappear periodically
  useEffect(() => {
    let mounted = true;
    let timer: number | undefined;

    async function load() {
      const all = await getPosts();
      if (!mounted) return;
      // shuffle and pick some
      function shuffle<T>(arr: T[]) { return arr.sort(() => Math.random() - 0.5); }
      let pool = shuffle(all).slice(0, 12).map((p) => ({ id: p.id, title: p.title }));
      setTrending(pool.slice(0, 5));

      timer = window.setInterval(() => {
        pool = shuffle(pool);
        setTrending(pool.slice(0, 5));
      }, 3000);
    }

    load();
    return () => { mounted = false; if (timer) clearInterval(timer); };
  }, []);

  return (
    <div>
      <header className="app-header">
        <div className="brand">
          <img className="logo" src={getAvatarUrl('brand', 64)} alt="logo" />
          <Link to="/">Blog Social</Link>
        </div>
        <div className="search">
          <input placeholder="Buscar posts, autores..." />
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <select value={provider} onChange={(e) => setProvider(e.target.value)}>
            <option value="picsum">Picsum</option>
            <option value="dicebear">DiceBear</option>
          </select>
          {provider === "dicebear" && (
            <select value={style} onChange={(e) => setStyle(e.target.value)}>
              <option value="identicon">identicon</option>
              <option value="pixel-art">pixel-art</option>
              <option value="avataaars">avataaars</option>
            </select>
          )}
          <div className="actions">
            <button>Notificações</button>
            <button>Perfil</button>
          </div>
        </div>
      </header>

      <div className="app-container">
        <aside className="sidebar">
            <div className="profile">
              <UserProfile />
            </div>
          <nav>
            <ul style={{ listStyle: "none", padding: 0 }}>
              <li><Link to="/">Início</Link></li>
              <li><Link to="/">Explorar</Link></li>
              <li><Link to="/">Mensagens</Link></li>
            </ul>
          </nav>
        </aside>

        <main>
          <Outlet />
        </main>

        <aside className="trending">
          <h4>Em alta</h4>
          <p className="muted">Tópicos quentes e sugestões.</p>
          <ul style={{ listStyle: "none", padding: 0, marginTop: 12 }}>
            {trending.map((t, i) => (
              <li key={t.id} style={{ padding: "6px 0", animationDelay: `${i * 120}ms` }}>{t.title}</li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
