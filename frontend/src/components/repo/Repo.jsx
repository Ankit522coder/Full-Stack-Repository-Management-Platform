import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Navbar from "../Navbar";
import API_BASE_URL from "../../config/api";
import "./repo.css";

const emptyForm = { name: "", description: "", visibility: true };

const request = async (path, options = {}) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || data.message || "Something went wrong");
  return data;
};

const Repo = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");
  const [repositories, setRepositories] = useState([]);
  const [repository, setRepository] = useState(null);
  const [issues, setIssues] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [issueForm, setIssueForm] = useState({ title: "", description: "" });
  const [editing, setEditing] = useState(false);
  const [showForm, setShowForm] = useState(id === "new");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [fileForm, setFileForm] = useState({ name: "", content: "", type: "text" });
  const [showFileForm, setShowFileForm] = useState(false);

  const loadRepositories = async () => {
    const data = await request(`/repo/user/${userId}`);
    setRepositories(data.repositories || []);
  };

  const loadRepository = async (repositoryId) => {
    const data = await request(`/repo/${repositoryId}`);
    setRepository(data);
    setForm({ name: data.name || "", description: data.description || "", visibility: data.visibility !== false });
    const issueData = await request(`/issues/all/${repositoryId}`);
    setIssues(issueData || []);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    (async () => {
      try {
        if (id && id !== "new") await loadRepository(id);
        await loadRepositories();
      } catch (loadError) {
        if (active) setError(loadError.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [id]);

  const handleRepositorySubmit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      if (editing && repository) {
        const result = await request(`/repo/update/${repository._id}`, { method: "PUT", body: JSON.stringify(form) });
        setRepository(result.repository);
        setEditing(false);
      } else {
        const result = await request("/repo/create", { method: "POST", body: JSON.stringify({ ...form, owner: userId }) });
        await loadRepositories();
        navigate(`/repo/${result.repositoryID}`);
        setShowForm(false);
      }
    } catch (submitError) {
      setError(submitError.message);
    }
  };

  const deleteRepository = async () => {
    if (!repository || !window.confirm(`Delete ${repository.name}? This cannot be undone.`)) return;
    try {
      await request(`/repo/delete/${repository._id}`, { method: "DELETE" });
      navigate("/repo");
      setRepository(null);
      await loadRepositories();
    } catch (deleteError) { setError(deleteError.message); }
  };

  const toggleVisibility = async () => {
    try {
      const result = await request(`/repo/toggle/${repository._id}`, { method: "PATCH" });
      setRepository(result.repository);
      await loadRepositories();
    } catch (toggleError) { setError(toggleError.message); }
  };

  const createIssue = async (event) => {
    event.preventDefault();
    try {
      const created = await request(`/issues/${repository._id}`, { method: "POST", body: JSON.stringify(issueForm) });
      setIssues((current) => [...current, created]);
      setIssueForm({ title: "", description: "" });
    } catch (issueError) { setError(issueError.message); }
  };

  const addFile = async (event) => {
    event.preventDefault();
    try {
      const result = await request(`/repo/${repository._id}/files`, { method: "POST", body: JSON.stringify(fileForm) });
      setRepository((current) => ({ ...current, files: [...(current.files || []), result.file] }));
      setFileForm({ name: "", content: "", type: "text" });
      setShowFileForm(false);
    } catch (fileError) { setError(fileError.message); }
  };

  const updateIssueStatus = async (issue) => {
    try {
      const result = await request(`/issues/${issue._id}`, { method: "PUT", body: JSON.stringify({ status: issue.status === "open" ? "closed" : "open" }) });
      setIssues((current) => current.map((item) => item._id === issue._id ? result.issue : item));
    } catch (issueError) { setError(issueError.message); }
  };

  const deleteIssue = async (issueId) => {
    try {
      await request(`/issues/${issueId}`, { method: "DELETE" });
      setIssues((current) => current.filter((issue) => issue._id !== issueId));
    } catch (issueError) { setError(issueError.message); }
  };

  return <div className="repo-shell"><Navbar /><main className="repo-page">
    <div className="repo-breadcrumb"><Link to="/">Your repositories</Link>{repository && <> <span>/</span> <strong>{repository.name}</strong></>}</div>
    {error && <div className="repo-alert" role="alert">{error}</div>}
    {loading ? <div className="repo-loading">Loading repositories...</div> : repository ? <>
      <header className="repo-header"><div><p className="repo-kicker">{repository.visibility === false ? "PRIVATE REPOSITORY" : "PUBLIC REPOSITORY"}</p><h1>{repository.name}</h1><p>{repository.description || "No description provided"}</p></div><div className="repo-actions"><button type="button" onClick={() => setEditing((value) => !value)}>{editing ? "Cancel" : "Edit"}</button><button type="button" onClick={toggleVisibility}>{repository.visibility === false ? "Make public" : "Make private"}</button><button className="danger" type="button" onClick={deleteRepository}>Delete</button></div></header>
      {editing && <form className="repo-form inline-form" onSubmit={handleRepositorySubmit}><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Repository name" /><textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Description" /><button className="primary" type="submit">Save changes</button></form>}
      <div className="repo-tabs"><span className="active">Code</span><span>Issues {issues.length}</span><span>Pull requests</span><span>Actions</span></div>
      <section className="repo-content-grid"><div className="file-panel"><div className="file-toolbar"><strong>main</strong><span>{repository.files?.length || 0} files</span><button className="primary" type="button" onClick={() => setShowFileForm((value) => !value)}>＋ Add file</button></div>{showFileForm && <form className="file-form" onSubmit={addFile}><input required value={fileForm.name} onChange={(event) => setFileForm({ ...fileForm, name: event.target.value })} placeholder="README.md or src/app.js" /><select value={fileForm.type} onChange={(event) => setFileForm({ ...fileForm, type: event.target.value })}><option value="text">Text file</option><option value="code">Code file</option><option value="readme">README file</option></select><textarea required value={fileForm.content} onChange={(event) => setFileForm({ ...fileForm, content: event.target.value })} placeholder="Write your file content" /><div><button className="primary" type="submit">Add file</button><button type="button" onClick={() => setShowFileForm(false)}>Cancel</button></div></form>}<div className="file-list">{repository.files?.length ? repository.files.map((file) => <article className="file-item" key={file._id || file.path}><span>▤</span><div><strong>{file.path}</strong><small>{file.type}</small><pre>{file.content}</pre></div></article>) : <div className="readme"><h2>{repository.name}</h2><p>{repository.description || "Add a description to help people understand this repository."}</p><div className="readme-placeholder">Your repository is ready. Add a README or code file to start building.</div></div>}</div></div><aside className="issues-panel"><div className="section-title"><h2>Issues</h2><span>{issues.filter((issue) => issue.status === "open").length} open</span></div><form onSubmit={createIssue} className="issue-form"><input required value={issueForm.title} onChange={(event) => setIssueForm({ ...issueForm, title: event.target.value })} placeholder="Issue title" /><textarea value={issueForm.description} onChange={(event) => setIssueForm({ ...issueForm, description: event.target.value })} placeholder="Describe the issue" /><button className="primary" type="submit">Open issue</button></form><div className="issue-list">{issues.length ? issues.map((issue) => <article className="issue-item" key={issue._id}><div><strong>{issue.title}</strong><p>{issue.description || "No description"}</p><small className={issue.status}>{issue.status}</small></div><div className="issue-actions"><button type="button" onClick={() => updateIssueStatus(issue)}>{issue.status === "open" ? "Close" : "Reopen"}</button><button className="danger-text" type="button" onClick={() => deleteIssue(issue._id)}>Delete</button></div></article>) : <p className="muted">No issues yet.</p>}</div></aside></section>
    </> : <>
      <header className="repo-list-heading"><div><p className="repo-kicker">WORKSPACE</p><h1>Your repositories</h1><p>Manage the projects you build and share.</p></div><button className="primary" type="button" onClick={() => { setForm(emptyForm); setShowForm(true); }}>＋ New repository</button></header>
      {showForm && <form className="repo-form" onSubmit={handleRepositorySubmit}><h2>Create a new repository</h2><label>Name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="my-project" /></label><label>Description<textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="What are you building?" /></label><label className="visibility-choice"><input type="checkbox" checked={form.visibility} onChange={(event) => setForm({ ...form, visibility: event.target.checked })} /> Public repository</label><div><button className="primary" type="submit">Create repository</button><button type="button" onClick={() => setShowForm(false)}>Cancel</button></div></form>}
      <section className="repository-list">{repositories.length ? repositories.map((item) => <Link className="repository-card" to={`/repo/${item._id}`} key={item._id}><div><h2>{item.name}</h2><p>{item.description || "No description provided"}</p><small>{item.visibility === false ? "Private" : "Public"}</small></div><span>›</span></Link>) : <div className="repo-empty"><h2>No repositories yet</h2><p>Create your first repository to start building.</p></div>}</section>
    </>}
  </main></div>;
};

export default Repo;
