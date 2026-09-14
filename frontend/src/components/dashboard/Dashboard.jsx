import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../Navbar';
import './dashboard.css';
import API_BASE_URL from '../../config/api';

const Dashboard = () => {
    const navigate = useNavigate();
    const currentDate = new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
    }).format(new Date()).toUpperCase();
    const [repositories, setRepositories] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [suggestedRepositories, setSuggestedRepositories] = useState([]);
    const searchResults = useMemo(() => {
        const normalizedQuery = searchQuery.trim().toLowerCase();
        if (!normalizedQuery) return repositories;
        return repositories.filter((repo) => repo.name.toLowerCase().includes(normalizedQuery));
    }, [searchQuery, repositories]);
    const contributionLevels = [0, 1, 2, 1, 3, 2, 0, 1, 3, 4, 2, 1, 0, 2, 3, 4, 1, 2, 0, 1, 3, 2, 4, 3, 1, 0, 2, 3, 4, 2, 1, 3, 4, 2, 1, 0, 2, 4, 3, 1, 2, 3, 0, 1, 4, 2, 3, 1, 0, 2, 3, 4];

    useEffect(() => {
        const userId = localStorage.getItem("userId");

        const fetchRepositories = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/repo/user/${userId}`);
                const data = await response.json();
                setRepositories(Array.isArray(data?.repositories) ? data.repositories : []);
            } catch (error) {
                console.error("Error fetching repositories:", error);
                setRepositories([]);
            }
        };

        const fetchSuggestedRepositories = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/repo/all`);
                const data = await response.json();
                setSuggestedRepositories(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Error fetching suggested repositories:", error);
                setSuggestedRepositories([]);
            }
        };

        fetchRepositories();
        fetchSuggestedRepositories();
    }, []);

    return (
        <div className="github-app">
            <Navbar />
            <div className="dashboard-layout">
                <aside className="sidebar">
                    <div className="sidebar-title"><span className="sidebar-avatar">A</span><strong>Your teams</strong><button type="button">＋</button></div>
                    <div className="team-row"><span className="team-icon">A</span><span>Apna GitHub</span><span className="chevron">›</span></div>
                    <nav className="side-nav" aria-label="Workspace navigation"><a className="active" href="#repositories">⌘ <span>Overview</span></a><a href="#repositories">◫ <span>Repositories</span><b>{repositories.length}</b></a><a href="#activity">◷ <span>Activity</span></a><a href="#projects">▣ <span>Projects</span></a></nav>
                    <div className="sidebar-section"><span>Recent repositories</span><button type="button">＋</button></div>
                    {repositories.slice(0, 5).map((repo) => <a className="recent-repo" href="#repositories" key={repo._id}>◼ {repo.name}</a>)}
                </aside>
                <main className="dashboard-main">
                    <section className="welcome-row"><div><p className="eyebrow">{currentDate}</p><h1>Good afternoon, developer</h1><p className="muted">Here&apos;s what&apos;s happening with your code today.</p></div><button className="green-button" type="button" onClick={() => navigate('/repo/new')}>＋ New repository</button></section>
                    <section className="stats-row" aria-label="Workspace statistics"><div><span>Repositories</span><strong>{repositories.length}</strong></div><div><span>Contributions</span><strong>128</strong></div><div><span>Pull requests</span><strong>12</strong></div><div><span>Issues</span><strong>8</strong></div></section>
                    <section className="pulse-panel"><div className="pulse-copy"><span className="pulse-icon">✦</span><div><h2>Your contribution pulse</h2><p className="muted">You&apos;ve made <strong>128 contributions</strong> in the last year. Keep the momentum going.</p></div></div><div className="contribution-grid" aria-label="Contribution activity">{contributionLevels.map((level, index) => <span className={`level-${level}`} key={`${level}-${index}`}></span>)}</div><div className="pulse-footer"><span>Less</span><i className="level-0"></i><i className="level-1"></i><i className="level-2"></i><i className="level-3"></i><i className="level-4"></i><span>More</span></div></section>
                    <div className="content-grid">
                        <section className="repo-panel" id="repositories"><div className="panel-heading"><div><h2>Your repositories</h2><p className="muted">A quick look at the projects you work on</p></div><label className="repo-search">⌕<input type="search" value={searchQuery} placeholder="Find a repository..." onChange={(e) => setSearchQuery(e.target.value)} /></label></div><div className="repo-list">{searchResults.length ? searchResults.map((repo) => <Link className="repo-item" to={`/repo/${repo._id}`} key={repo._id}><div><h3>{repo.name}</h3><p>{repo.description || 'No description provided'}</p><span className="repo-meta"><i></i> JavaScript&nbsp;&nbsp; · &nbsp;{repo.visibility === false ? 'Private' : 'Public'}</span></div><span className="arrow">›</span></Link>) : <div className="empty-state"><span>◫</span><h3>No repositories found</h3><p>Try a different search or create your first repository.</p></div>}</div></section>
                        <aside className="right-rail"><section className="activity-panel" id="activity"><div className="panel-heading"><div><h2>Recent activity</h2><p className="muted">Your latest work</p></div><a href="#activity">View all</a></div><div className="activity-item"><span className="activity-dot green"></span><div><strong>Created a repository</strong><p>Welcome to your new workspace</p><small>2 days ago</small></div></div><div className="activity-item"><span className="activity-dot blue"></span><div><strong>Profile updated</strong><p>Your developer profile is looking good</p><small>5 days ago</small></div></div></section><section className="suggestions"><div className="panel-heading"><h2>Explore repositories</h2><a href="#explore">View all</a></div>{suggestedRepositories.slice(0, 3).map((repo) => <a className="suggestion-item" href="#explore" key={repo._id}><span className="suggestion-icon">◫</span><div><strong>{repo.name}</strong><p>{repo.description || 'A community project'}</p><small>★ 24&nbsp;&nbsp; ◉ JavaScript</small></div></a>)}</section></aside>
                    </div>
                </main>
            </div>
        </div>
    )
  
}

export default Dashboard;