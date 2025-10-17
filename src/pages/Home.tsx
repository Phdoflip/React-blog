import { useEffect, useState } from "react";
import { getRecentPosts, getPosts, getUserById, getUsers } from "../api/api";
import { translateText } from "../api/translate";
import { getAvatarUrl } from "../utils/avatar";
import type { Post, User } from "../types/types";
import PostCard from "../components/PostCard";

const LOCAL_POSTS_KEY = "local_posts_v1";

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [users, setUsers] = useState<Record<number, User>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"recent" | "all">("recent");
  const [localTitle, setLocalTitle] = useState("");
  const [localBody, setLocalBody] = useState("");
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [selectedAuthor, setSelectedAuthor] = useState<number>(0);
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingBody, setEditingBody] = useState("");
  const TRANSLATIONS_KEY = "translations_v1";

  // carregar posts (remotos) e posts locais
  async function load(remoteMode: "recent" | "all") {
    setLoading(true);
    setError(null);
    try {
      const remote = remoteMode === "recent" ? await getRecentPosts(10) : await getPosts();

      // posts locais do usuário (salvos em localStorage)
      const rawLocal = localStorage.getItem(LOCAL_POSTS_KEY);
      const localPosts: Post[] = rawLocal ? JSON.parse(rawLocal) : [];

      // mescla: posts locais aparecem no topo
      const merged = [...localPosts, ...remote];
      setPosts(merged);

      const userIds: number[] = [...new Set(merged.map((p: Post) => p.userId))];
      const userPromises = userIds.map((id: number) => getUserById(id));
      const usersData = await Promise.all(userPromises);
      const usersMap: Record<number, User> = {};
      usersData.forEach((u) => (usersMap[u.id] = u));
      setUsers(usersMap);
    } catch (e) {
      console.error("Erro ao carregar posts/usuários:", e);
      setError("Não foi possível carregar os posts. Tente novamente mais tarde.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(tab);
  }, [tab]);

  // carregar lista completa de usuários para o select do composer
  useEffect(() => {
    let mounted = true;
    async function loadUsers() {
      try {
        const list = await getUsers();
        if (!mounted) return;
        setAllUsers(list);
        // mesclar no mapa de usuários existente para garantir que autores estejam disponíveis
        setUsers((prev) => {
          const copy = { ...prev };
          list.forEach((u) => (copy[u.id] = u));
          return copy;
        });
        // definir autor padrão como primeiro usuário (se houver)
        if (list.length > 0) setSelectedAuthor(list[0].id);
      } catch (err) {
        console.error("Erro ao carregar lista de usuários:", err);
      }
    }
    loadUsers();
    return () => {
      mounted = false;
    };
  }, []);

  function retry() {
    load(tab);
  }

  function saveLocalPost() {
    if (!localTitle.trim() || !localBody.trim()) return;

    const rawLocal = localStorage.getItem(LOCAL_POSTS_KEY);
    const localPosts: Post[] = rawLocal ? JSON.parse(rawLocal) : [];

    // criar um id temporário único (timestamp negativo para evitar colisão)
    const newPost: Post = {
      id: Date.now(),
      userId: selectedAuthor ?? 0,
      title: localTitle,
      body: localBody,
    };

    const updated = [newPost, ...localPosts];
    localStorage.setItem(LOCAL_POSTS_KEY, JSON.stringify(updated));

    // atualiza estado para refletir imediatamente
    setPosts((prev) => [newPost, ...prev]);
    setLocalTitle("");
    setLocalBody("");
  }

  function startEditLocal(post: Post) {
    // só edita posts locais (userId pode ser 0 ou existente) — identificamos pelo id presente no localStorage
    setEditingPostId(post.id);
    setEditingTitle(post.title);
    setEditingBody(post.body);
  }

  function cancelEdit() {
    setEditingPostId(null);
    setEditingTitle("");
    setEditingBody("");
  }

  function updateLocalPost(postId: number) {
    if (!editingTitle.trim() || !editingBody.trim()) return;
    const rawLocal = localStorage.getItem(LOCAL_POSTS_KEY);
    const localPosts: Post[] = rawLocal ? JSON.parse(rawLocal) : [];
    const updated = localPosts.map((p) => (p.id === postId ? { ...p, title: editingTitle, body: editingBody } : p));
    localStorage.setItem(LOCAL_POSTS_KEY, JSON.stringify(updated));

    // atualizar estado global posts
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, title: editingTitle, body: editingBody } : p)));
    cancelEdit();
  }

  function deleteLocalPost(postId: number) {
    const rawLocal = localStorage.getItem(LOCAL_POSTS_KEY);
    const localPosts: Post[] = rawLocal ? JSON.parse(rawLocal) : [];
    const updated = localPosts.filter((p) => p.id !== postId);
    localStorage.setItem(LOCAL_POSTS_KEY, JSON.stringify(updated));

    setPosts((prev) => prev.filter((p) => p.id !== postId));
  }

  async function translatePost(post: Post) {
    // checar cache
    try {
      const raw = localStorage.getItem(TRANSLATIONS_KEY);
      const cache: Record<number, { title?: string; body?: string }> = raw ? JSON.parse(raw) : {};
      if (cache[post.id]) {
        // já traduzido, só atualiza estado
        setPosts((prev) => prev.map((p) => (p.id === post.id ? { ...p, title: cache[post.id].title ?? p.title, body: cache[post.id].body ?? p.body } : p)));
        return;
      }

      // chamar serviço de tradução
      const [tTitle, tBody] = await Promise.all([
        translateText(post.title, { target: "pt" }),
        translateText(post.body, { target: "pt" }),
      ]);

      // salvar no cache
      cache[post.id] = { title: tTitle, body: tBody };
      localStorage.setItem(TRANSLATIONS_KEY, JSON.stringify(cache));

      // atualizar estado para exibir tradução
      setPosts((prev) => prev.map((p) => (p.id === post.id ? { ...p, title: tTitle, body: tBody } : p)));
    } catch (err) {
      console.error("Erro ao traduzir:", err);
      alert("Falha na tradução. Tente novamente mais tarde.");
    }
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Blog</h2>
        <div>
          <button onClick={() => setTab("recent")} className={tab === "recent" ? "btn-primary" : ""}>
            Recentes
          </button>
          <button onClick={() => setTab("all")} style={{ marginLeft: 8 }} className={tab === "all" ? "btn-primary" : ""}>
            Todos
          </button>
        </div>
      </div>

      {/* Composer local */}
      <div className="composer" style={{ marginTop: 12 }}>
        <div className="composer-row">
          <img className="avatar-small" src={getAvatarUrl(selectedAuthor || 'anon')} alt="avatar" />
          <div className="controls">
            <input value={localTitle} onChange={(e) => setLocalTitle(e.target.value)} placeholder="Título" style={{ width: "100%", marginBottom: 8 }} />
            <textarea value={localBody} onChange={(e) => setLocalBody(e.target.value)} placeholder="Escreva algo..." maxLength={500} />

            <div style={{ marginTop: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <label style={{ marginRight: 8, fontSize: 12, color: "#374151" }}>Autor:</label>
                <select value={selectedAuthor} onChange={(e) => setSelectedAuthor(Number(e.target.value))}>
                  <option value={0}>Anônimo</option>
                  {allUsers.map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span className="char-count">{localBody.length}/500</span>
                <div>
                  <button className={"btn-primary " + (localTitle.trim() && localBody.trim() ? "" : "btn-disabled")} onClick={saveLocalPost} style={{ marginRight: 8 }}>
                    Postar local
                  </button>
                  <button onClick={() => { setLocalTitle(""); setLocalBody(""); }}>Cancelar</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 12 }}>
          <p className="error">{error}</p>
          <button onClick={retry}>Tentar novamente</button>
        </div>
      )}

      {loading ? (
        // skeletons
        <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div className="post-card" key={i}>
              <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 8 }}>
                <div style={{ width: 48, height: 48, borderRadius: 10, background: "#eef2f7" }} />
                <div style={{ flex: 1 }}>
                  <div className="skeleton" style={{ width: "40%", marginBottom: 8 }} />
                  <div className="skeleton" style={{ width: "20%" }} />
                </div>
              </div>
              <div className="skeleton" style={{ height: 16, marginBottom: 6 }} />
              <div className="skeleton" style={{ height: 16, width: "90%" }} />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <p className="dark-muted" style={{ marginTop: 12 }}>Nenhum post encontrado.</p>
      ) : (
        <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
          {posts.map((post) => (
            <div key={post.id}>
              {editingPostId === post.id ? (
                <div className="post-card">
                  <input value={editingTitle} onChange={(e) => setEditingTitle(e.target.value)} style={{ width: "100%", marginBottom: 8 }} />
                  <textarea value={editingBody} onChange={(e) => setEditingBody(e.target.value)} style={{ width: "100%" }} />
                  <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
                    <button onClick={() => updateLocalPost(post.id)} className="btn-primary">Salvar</button>
                    <button onClick={cancelEdit}>Cancelar</button>
                  </div>
                </div>
              ) : (
                <PostCard
                  post={{ ...post, isLocal: Number(localStorage.getItem(LOCAL_POSTS_KEY) || "") ? false : post.userId === 0 }}
                  author={users[post.userId]}
                  onEdit={(p) => startEditLocal(p)}
                  onDelete={(id) => deleteLocalPost(id)}
                  onTranslate={(p) => translatePost(p)}
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
