import { Link, useNavigate } from "react-router-dom";
import './navbar.css';
import githubMark from '../assets/github-mark-white.svg';

const Navbar = () => {
    const navigate = useNavigate();
    const userId = localStorage.getItem("userId");

    return (
        <nav className="topbar">
            <div className="topbar-inner">
                <Link className="brand" to="/" aria-label="GitHub home"><img className="github-mark" src={githubMark} alt="" /></Link>
                <button className="mobile-menu" type="button" aria-label="Open menu">☰</button>
                <div className="global-search"><span>⌕</span><input aria-label="Search or jump to" placeholder="Search or jump to..." /><kbd>/</kbd></div>
                <div className="top-links"><Link to="/">Pull requests</Link><Link to="/">Issues</Link><Link to="/repo">Marketplace</Link><Link to="/">Explore</Link></div>
                <div className="top-actions"><button type="button" className="icon-button" aria-label="Create new" onClick={() => navigate('/repo/new')}>＋</button><button type="button" className="icon-button" aria-label="Notifications">♢</button><button type="button" className="avatar-button" onClick={() => navigate('/profile')} aria-label="Open profile">{userId ? userId.slice(0, 1).toUpperCase() : 'A'}</button></div>
            </div>
        </nav>
    )
};

export default Navbar;