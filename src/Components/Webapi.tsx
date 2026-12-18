import React, { useState } from "react";
import axios from "axios";

interface Post {
  id: number;
  userId: number;
  title: string;
  body: string;
}

const url = "https://jsonplaceholder.typicode.com/posts";

export default function Webapp() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [editing, setEditing] = useState<Post | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("Click Load posts to start.");
  const [error, setError] = useState("");

  // READ: replace the list with the first five API records.
  async function loadPosts() {
    const response = await axios.get<Post[]>(url + "?_limit=15");
    setPosts(response.data);
    setMessage("GET /posts?_limit=5 · HTTP " + response.status + " · List replaced");
  }

  // CREATE: JSONPlaceholder returns 101 repeatedly. Use a unique local ID.
  async function createPost() {
    const response = await axios.post<Post>(url, { title, body, userId: 1 });
    const id = Math.max(100, ...posts.map(post => post.id)) + 1;
    const newPost = { ...response.data, id };
    setPosts([newPost, ...posts]);
    setMessage("POST /posts · HTTP " + response.status + " · Added local #" + id);
    resetForm();

  }

  // UPDATE: replace only the matching row.
  async function updatePost(post: Post) {
    const updated = { ...post, title, body };
    if (post.id > 100) {
      setMessage("Local edit · New posts exist only in this browser session.");
    } else {
      const response = await axios.put<Post>(url + "/" + post.id, updated);
      setMessage("PUT /posts/" + post.id + " · HTTP " + response.status);
    }
    setPosts(posts.map(item => item.id === post.id ? updated : item));
    resetForm();
  }

  // DELETE: keep every row except the one selected.
  async function deletePost(post: Post) {
    if (!window.confirm("Delete post #" + post.id + "?")) return;
    if (post.id > 100) {
      setMessage("Local delete · Removed #" + post.id);
    } else {
      const response = await axios.delete(url + "/" + post.id);
      setMessage("DELETE /posts/" + post.id + " · HTTP " + response.status);
    }
    setPosts(posts.filter(item => item.id !== post.id));

  }

  function resetForm() {
    setEditing(null);
    setTitle("");
    setBody("");
    setError("");
  }

  // Share loading and error handling across the four operations.
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (err) {
      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      setError(status ? "Request failed (HTTP " + status + "). Try again."
                      : "Request failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <h1>CRUD</h1>

      <button disabled={busy || !!editing} onClick={() => run(loadPosts)}>
        Load posts
      </button>
      <p role="status">{busy ? "Sending request…" : error || message}</p>

      <form onSubmit={event => {
        event.preventDefault();
        run(editing ? () => updatePost(editing) : createPost);
      }}>
        <fieldset disabled={busy}>
          {/* <legend>{editing ? "Edit post #" + editing.id : "New post"}</legend> */}
          <label>Title
            <input required value={title} onChange={e => setTitle(e.target.value)} />
          </label>
          <label>Body
            <textarea required rows={3} value={body} onChange={e => setBody(e.target.value)} />
          </label>
          <button disabled={!title.trim() || !body.trim()}>
            {editing ? "Save changes" : "Add post"}
          </button>
          {editing && <button type="button" onClick={resetForm}>Cancel</button>}
        </fieldset>
      </form>

      <h2>Posts ({posts.length})</h2>
      {posts.map(post => (
        <article key={post.id}>
          <small>#{post.id} · {post.id > 100 ? "LOCAL" : "API"}</small>
          <h3>{post.title}</h3>
          <p>{post.body}</p>
          <button disabled={busy || !!editing} onClick={() => {
            setEditing(post);
            setTitle(post.title);
            setBody(post.body);
            setError("");
            window.scrollTo(0, 0);
          }}>Edit</button>
          <button className="danger" disabled={busy || !!editing}
            onClick={() => run(() => deletePost(post))}>Delete</button>
        </article>
      ))}
    </main>
  );
}
