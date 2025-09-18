import React from 'react';
import { Link } from 'react-router-dom';
import { Users, FileText, BarChart3, Zap, Globe, Shield } from 'lucide-react';
import './Home.css';

const Home = () => {
  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Welcome to <span className="hero-brand">Warp</span>
          </h1>
          <p className="hero-description">
            A powerful content management system built with modern technologies.
            Manage users, create posts, and track your content performance with ease.
          </p>
          <div className="hero-actions">
            <Link to="/posts" className="btn btn-primary btn-large">
              <FileText size={20} />
              Explore Posts
            </Link>
            <Link to="/dashboard" className="btn btn-outline btn-large">
              <BarChart3 size={20} />
              View Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <h2 className="section-title">Key Features</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">
              <Users size={32} />
            </div>
            <h3>User Management</h3>
            <p>Comprehensive user management with role-based access control and activity tracking.</p>
            <Link to="/users" className="feature-link">
              Manage Users →
            </Link>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <FileText size={32} />
            </div>
            <h3>Content Creation</h3>
            <p>Create, edit, and publish posts with an intuitive interface and rich content management.</p>
            <Link to="/posts" className="feature-link">
              View Posts →
            </Link>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <BarChart3 size={32} />
            </div>
            <h3>Analytics Dashboard</h3>
            <p>Monitor your platform's performance with detailed statistics and insights.</p>
            <Link to="/dashboard" className="feature-link">
              View Analytics →
            </Link>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <Zap size={32} />
            </div>
            <h3>Fast & Responsive</h3>
            <p>Built with performance in mind using React and modern web technologies.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <Globe size={32} />
            </div>
            <h3>Modern API</h3>
            <p>RESTful API built with Node.js and Express for seamless integrations.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <Shield size={32} />
            </div>
            <h3>Secure</h3>
            <p>Built with security best practices including authentication and authorization.</p>
          </div>
        </div>
      </section>

      {/* Quick Stats Section */}
      <section className="quick-stats-section">
        <h2 className="section-title">Quick Overview</h2>
        <div className="quick-stats-grid">
          <Link to="/users" className="quick-stat-card">
            <div className="quick-stat-icon users">
              <Users size={24} />
            </div>
            <div className="quick-stat-info">
              <h3>Users</h3>
              <p>Manage platform users</p>
            </div>
          </Link>

          <Link to="/posts" className="quick-stat-card">
            <div className="quick-stat-icon posts">
              <FileText size={24} />
            </div>
            <div className="quick-stat-info">
              <h3>Posts</h3>
              <p>Create and manage content</p>
            </div>
          </Link>

          <Link to="/dashboard" className="quick-stat-card">
            <div className="quick-stat-icon dashboard">
              <BarChart3 size={24} />
            </div>
            <div className="quick-stat-info">
              <h3>Dashboard</h3>
              <p>View analytics and stats</p>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;