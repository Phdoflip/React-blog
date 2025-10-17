import type { Post } from "../types/types";

const KEY = "local_posts_v1";

export function getLocalPosts(): Post[] {
  const raw = localStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : [];
}

export function saveLocalPosts(posts: Post[]) {
  localStorage.setItem(KEY, JSON.stringify(posts));
}

export function addLocalPost(p: Post) {
  const list = getLocalPosts();
  list.unshift(p);
  saveLocalPosts(list);
}

export function updateLocalPost(p: Post) {
  const list = getLocalPosts();
  const updated = list.map((x) => (x.id === p.id ? p : x));
  saveLocalPosts(updated);
}

export function deleteLocalPostById(id: number) {
  const list = getLocalPosts();
  saveLocalPosts(list.filter((x) => x.id !== id));
}
