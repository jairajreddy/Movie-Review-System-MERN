import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const cards = isAdmin
    ? [
      ['/admin', 'Administration', 'Manage the catalog, shows, bookings, and users.'],
      ['/reviews', 'Review moderation', 'Read audience reviews and moderate when necessary.']
    ]
    : [
      ['/', 'Book tickets', 'Browse movies and reserve seats for an upcoming show.'],
      ['/reviews', 'View reviews', 'Explore verified opinions from other moviegoers.'],
      ['/bookings', 'My bookings', 'Track tickets, cancellations, and review eligibility.'],
      ['/profile', 'Profile', 'View your account and reviewer level.']
    ];

  return (
    <div className="page-stack">
      <section className="page-title">
        <p className="eyebrow">{isAdmin ? 'Administrator' : 'Moviegoer'}</p>
        <h1>Welcome, {user.name}</h1>
        <p className="muted">{isAdmin ? 'Your administration tools are ready.' : 'Book a show to unlock a verified review after it ends.'}</p>
      </section>
      <div className="quick-links dashboard-grid">
        {cards.map(([path, title, description]) => (
          <Link className="quick-link" to={path} key={title}>
            <strong>{title}</strong><span>{description}</span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
