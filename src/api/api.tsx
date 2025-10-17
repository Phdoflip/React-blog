import type { Post, User, Comment } from "../types/types";

const BASE_URL = "https://jsonplaceholder.typicode.com";

export async function getPosts(): Promise<Post[]> {
  const res = await fetch(`${BASE_URL}/posts`);
  return (await res.json()) as Post[];
}

export async function getPostById(id: number): Promise<Post> {
  const res = await fetch(`${BASE_URL}/posts/${id}`);
  return (await res.json()) as Post;
}

export async function getUserById(id: number): Promise<User> {
  const res = await fetch(`${BASE_URL}/users/${id}`);
  return (await res.json()) as User;
}

export async function getCommentsByPost(postId: number): Promise<Comment[]> {
  const res = await fetch(`${BASE_URL}/posts/${postId}/comments`);
  return (await res.json()) as Comment[];
}

export async function getUsers(): Promise<User[]> {
  const res = await fetch(`${BASE_URL}/users`);
  return (await res.json()) as User[];
}

/**
 * Retorna os posts mais recentes. Por convenção usamos o id como proxy de recência
 * (maior id == mais recente). Retorna no máximo `limit` itens.
 */
export async function getRecentPosts(limit = 10): Promise<Post[]> {
  const posts = await getPosts();
  // ordena por id decrescente e retorna os primeiros `limit`
  return posts.sort((a, b) => b.id - a.id).slice(0, limit);
}
