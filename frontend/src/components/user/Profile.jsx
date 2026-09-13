import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import axios from "axios";
import "./profile.css";
import Navbar from "../Navbar";
import HeatMapProfile from "./HeatMap";
import { useAuth } from "../../authContext";
import API_BASE_URL from "../../config/api";

const Profile = () => {
  const [userDetails, setUserDetails] = useState({ username: "username" });
  const [editing, setEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({ username: "", email: "" });
  const { setCurrentUser } = useAuth();

  useEffect(() => {
    const fetchUserDetails = async () => {
      const userId = localStorage.getItem("userId");

      if (userId) {
        try {
          const response = await axios.get(
            `${API_BASE_URL}/userProfile/${userId}`
          );
          setUserDetails(response.data);
          setProfileForm({ username: response.data.username || "", email: response.data.email || "" });
        } catch (err) {
          console.error("Cannot fetch user details: ", err);
        }
      }
    };
    fetchUserDetails();
  }, []);

  return (
    <div className="profile-shell">
      <Navbar />
      <nav className="profile-tabs" aria-label="Profile navigation">
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `profile-tab ${isActive ? "active" : ""}`
          }
        >
          <span>◌</span> Overview
        </NavLink>

        <NavLink
          to="/repo"
          className={({ isActive }) =>
            `profile-tab ${isActive ? "active" : ""}`
          }
        >
          <span>◫</span> Repositories
        </NavLink>
      </nav>

      <main className="profile-page-wrapper">
        <section className="profile-identity">
          <div className="profile-avatar">{userDetails.username?.slice(0, 1).toUpperCase()}</div>
          <div className="profile-name"><h1>{userDetails.username}</h1><p>@{userDetails.username}</p></div>
          <p className="profile-bio">Building useful things, one commit at a time.</p>
          <button className="follow-btn" type="button">Follow</button>
          <div className="follower"><span><strong>10</strong> followers</span><span><strong>3</strong> following</span></div>
          <div className="profile-details"><span>◉ &nbsp; Developer</span><span>◷ &nbsp; Joined {userDetails.createdAt ? new Date(userDetails.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "recently"}</span><span>✉ &nbsp; {userDetails.email || "Email hidden"}</span></div>
        </section>
        <section className="profile-content">
          <div className="profile-intro"><div><p className="profile-kicker">DEVELOPER PROFILE</p><h2>Building in public</h2><p>Explore activity, repositories, and the projects shaping this developer&apos;s journey.</p></div><button className="edit-profile" type="button" onClick={() => setEditing((value) => !value)}>{editing ? "Cancel" : "Edit profile"}</button></div>
          {editing && <form className="profile-edit-form" onSubmit={async (event) => { event.preventDefault(); try { const userId = localStorage.getItem("userId"); const response = await axios.put(`${API_BASE_URL}/updateProfile/${userId}`, profileForm); setUserDetails(response.data); setEditing(false); } catch (error) { console.error("Cannot update profile: ", error); } }}><label>Username<input required value={profileForm.username} onChange={(event) => setProfileForm({ ...profileForm, username: event.target.value })} /></label><label>Email<input required type="email" value={profileForm.email} onChange={(event) => setProfileForm({ ...profileForm, email: event.target.value })} /></label><button type="submit">Save profile</button></form>}
          <section className="contribution-card"><div className="section-heading"><div><h2>Recent contributions</h2><p>{userDetails.username}&apos;s activity over the last year</p></div><span className="contribution-count">128 contributions</span></div><div className="heat-map-section"><HeatMapProfile /></div></section>
          <section className="profile-summary"><div><span className="summary-icon blue">◫</span><strong>Repositories</strong><p>Projects you&apos;ve created and maintain</p></div><b>View all&nbsp; →</b><div><span className="summary-icon green">✦</span><strong>Contribution streak</strong><p>Keep showing up and shipping work</p></div><b>128 days&nbsp; →</b></section>
        </section>
      </main>
      <button
        onClick={() => {
          localStorage.removeItem("token");
          localStorage.removeItem("userId");
          setCurrentUser(null);

          window.location.href = "/auth";
        }}
        id="logout"
      >
        <span>↪</span> Sign out
      </button>
    </div>
  );
};

export default Profile;
