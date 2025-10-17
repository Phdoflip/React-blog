import { Link } from "react-router-dom";
import type { Post, User } from "../types/types";
import { getAvatarUrl } from "../utils/avatar";

interface Props {
  post: Post & { isLocal?: boolean };
  author?: User;
  onEdit?: (post: Post) => void;
  onDelete?: (postId: number) => void;
  onTranslate?: (post: Post) => void;
}

export default function PostCard({ post, author, onEdit, onDelete, onTranslate }: Props) {
  return (
    <article className="post-card">
      <div className="post-top">
        <img className="avatar" src={getAvatarUrl(author?.id ?? post.userId ?? post.id)} alt="avatar" />
        <div className="post-content">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <h3 style={{ margin: 0 }}>
              <Link to={`/post/${post.id}`}>{post.title}</Link>
            </h3>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              {post.isLocal && <span className="badge-local">Local</span>}
              {onEdit && <button onClick={() => onEdit(post)} style={{ fontSize: 12 }}>Editar</button>}
              {onDelete && (
                <button
                  onClick={() => {
                    const ok = window.confirm("Tem certeza que deseja excluir este post? Esta ação não pode ser desfeita.");
                    if (ok) onDelete(post.id);
                  }}
                  style={{ fontSize: 12, color: "#b91c1c" }}
                >
                  Excluir
                </button>
              )}
              {onTranslate && <button onClick={() => onTranslate(post)} style={{ fontSize: 12 }}>Traduzir</button>}
            </div>
          </div>

          <div className="post-meta">
            <span>
              Autor:{" "}
              {author ? (
                <Link to={`/author/${author.id}`}>{author.name}</Link>
              ) : (
                "Carregando..."
              )}
            </span>
          </div>

          <div className="post-body">
            <p className="excerpt">{post.body}</p>
          </div>
        </div>
      </div>
    </article>
  );
}
