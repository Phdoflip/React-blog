import type { Comment } from "../types/types";
import { getAvatarUrl } from "../utils/avatar";

interface Props {
  comments: Comment[];
}

export default function CommentList({ comments }: Props) {
  return (
    <div className="comments">
      {comments.map((c) => (
        <div className="comment" key={c.id}>
          <img className="c-avatar" src={getAvatarUrl(c.email ?? c.id)} alt="avatar" />
          <div className="c-body">
            <strong>{c.name}</strong> <span style={{ color: "#6b7280", fontSize: 12 }}>({c.email})</span>
            <p style={{ marginTop: 6 }}>{c.body}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
