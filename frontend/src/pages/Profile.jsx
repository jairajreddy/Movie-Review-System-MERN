import React from 'react';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user } = useAuth();
  return (
    <div className="page-stack">
      <section className="page-title"><p className="eyebrow">Account</p><h1>Profile</h1></section>
      <section className="panel profile-card">
        <dl>
          <div><dt>Name</dt><dd>{user.name}</dd></div>
          <div><dt>Email</dt><dd>{user.email}</dd></div>
          <div><dt>Role</dt><dd>{user.role}</dd></div>
          {user.role === 'user' && <>
            <div><dt>Published reviews</dt><dd>{user.reviewCount || 0}</dd></div>
            <div><dt>Reviewer level</dt><dd>{user.reviewerLevel === 'gold' ? <span className="badge gold">Gold reviewer</span> : 'Normal reviewer'}</dd></div>
          </>}
        </dl>
        <p className="small muted">Passwords and password hashes are never included in profile responses.</p>
      </section>
    </div>
  );
};

export default Profile;
