import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getPosts, getUserById } from "../api/api";
import type { Post, User } from "../types/types";
import PostCard from "../components/PostCard";

export default function AuthorPosts() {
  const { id } = useParams<{ id: string }>();
  const [posts, setPosts] = useState<Post[]>([]);
  const [author, setAuthor] = useState<User | null>(null);

  useEffect(() => {
    async function loadData() {
      if (!id) return;
      const user = await getUserById(Number(id));
      setAuthor(user);
      const allPosts = await getPosts();
      setPosts(allPosts.filter((p: Post) => p.userId === Number(id)));
    }
    loadData();
  }, [id]);

  return (
    <div>
      <h2>Posts de {author?.name}</h2>
      {posts.map((p) => (
        <PostCard key={p.id} post={p} author={author!} />
      ))}
    </div>
  );
}
