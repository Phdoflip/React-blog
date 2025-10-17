import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getPostById, getUserById, getCommentsByPost } from "../api/api";
import type { Post, User, Comment } from "../types/types";
import CommentList from "../components/CommentList";
import CommentForm from "../components/CommentForm";

export default function PostPage() {
  const { id } = useParams<{ id: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [author, setAuthor] = useState<User | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);

  useEffect(() => {
    async function loadData() {
      if (!id) return;
      const postData = await getPostById(Number(id));
      setPost(postData);
      const userData = await getUserById(postData.userId);
      setAuthor(userData);
      const commentsData = await getCommentsByPost(postData.id);
      setComments(commentsData);
    }
    loadData();
  }, [id]);

  if (!post) return <p>Carregando...</p>;

  return (
    <div>
      <h2>{post.title}</h2>
      <p>
        Por:{" "}
        {author && <Link to={`/author/${author.id}`}>{author.name}</Link>}
      </p>
      <p>{post.body}</p>

      <h3>Comentários</h3>
      <CommentList comments={comments} />
      <CommentForm />
    </div>
  );
}
