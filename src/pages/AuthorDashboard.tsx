import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { getPosts } from "../api/api";
import type { Post } from "../types/types";
import { getLocalPosts, addLocalPost, updateLocalPost, deleteLocalPostById } from "../utils/localPosts";

export default function AuthorDashboard() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    async function load() {
      const remote = await getPosts();
      const local = getLocalPosts();
      // mostrar posts do autor: tanto remotos quanto locais
      const userId = user?.id ?? 0;
      const filtered = [...local.filter((p) => p.userId === userId), ...remote.filter((p) => p.userId === userId)];
      setPosts(filtered);
    }
    load();
  }, [user]);

  function createPost() {
    if (!user) return alert("Faça login como autor");
    if (!title.trim() || !body.trim()) return;
    const p: Post = { id: Date.now(), userId: user.id, title, body };
    addLocalPost(p);
    setPosts((s) => [p, ...s]);
    setTitle("");
    setBody("");
  }

  function startEdit(p: Post) {
    setEditingId(p.id);
    setTitle(p.title);
    setBody(p.body);
  }

  function saveEdit() {
    if (!editingId) return;
    const p: Post = { id: editingId, userId: user?.id ?? 0, title, body };
    updateLocalPost(p);
    setPosts((s) => s.map((x) => (x.id === p.id ? p : x)));
    setEditingId(null);
    setTitle("");
    setBody("");
  }

  function removePost(id: number) {
    deleteLocalPostById(id);
    setPosts((s) => s.filter((x) => x.id !== id));
  }

  return (
    <div>
      <h2>Painel do Autor</h2>
      {!user && <p>Faça login para gerenciar seus posts.</p>}

      {user && (
        <div>
          <h3>Criar novo post</h3>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título" style={{ width: "100%", marginBottom: 8 }} />
          <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Conteúdo" style={{ width: "100%", minHeight: 120 }} />
          <div style={{ marginTop: 8 }}>
            {editingId ? (
              <>
                <button className="btn-primary" onClick={saveEdit}>Salvar</button>
                <button onClick={() => { setEditingId(null); setTitle(""); setBody(""); }} style={{ marginLeft: 8 }}>Cancelar</button>
              </>
            ) : (
              <button className="btn-primary" onClick={createPost}>Criar Post</button>
            )}
          </div>

          <h3 style={{ marginTop: 16 }}>Meus posts</h3>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {posts.map((p) => (
              <li key={p.id} style={{ marginBottom: 12, border: "1px solid var(--border)", padding: 12, borderRadius: 8 }}>
                <strong>{p.title}</strong>
                <div style={{ marginTop: 8 }}>
                  <button onClick={() => startEdit(p)} style={{ marginRight: 8 }}>Editar</button>
                  <button onClick={() => removePost(p.id)} style={{ color: "#b91c1c" }}>Excluir</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
