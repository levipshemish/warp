import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  BarChart3, 
  Users, 
  FileText, 
  TrendingUp, 
  Activity, 
  Calendar,
  Eye,
  UserCheck,
  MessageSquare
} from 'lucide-react';
import { apiService } from '../../services/api';
import LoadingSpinner from '../Common/LoadingSpinner';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    users: null,
    posts: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [recentPosts, setRecentPosts] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch statistics
      const [userStatsResponse, postStatsResponse, postsResponse, usersResponse] = await Promise.all([
        apiService.users.getStats(),
        apiService.posts.getStats(),
        apiService.posts.getAll({ limit: 5 }),
        apiService.users.getAll({ limit: 5 })
      ]);

      setStats({
        users: userStatsResponse.data.success ? userStatsResponse.data.data : null,
        posts: postStatsResponse.data.success ? postStatsResponse.data.data : null,
      });

      if (postsResponse.data.success) {
        setRecentPosts(postsResponse.data.data.slice(0, 5));
      }

      if (usersResponse.data.success) {
        setRecentUsers(usersResponse.data.data.slice(0, 5));
      }

      setError(null);
    } catch (err) {
      setError('Error loading dashboard data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="page-title">
          <BarChart3 size={32} />
          <h1>Dashboard</h1>
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon users">
            <Users size={32} />
          </div>
          <div className="stat-info">
            <h3>Total Users</h3>
            <div className="stat-number">
              {stats.users?.total || 0}
            </div>
            <div className="stat-details">
              <span className="stat-detail">
                <UserCheck size={16} />
                {stats.users?.active || 0} Active
              </span>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon posts">
            <FileText size={32} />
          </div>
          <div className="stat-info">
            <h3>Total Posts</h3>
            <div className="stat-number">
              {stats.posts?.total || 0}
            </div>
            <div className="stat-details">
              <span className="stat-detail">
                <Eye size={16} />
                {stats.posts?.published || 0} Published
              </span>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon activity">
            <Activity size={32} />
          </div>
          <div className="stat-info">
            <h3>Activity</h3>
            <div className="stat-number">
              {(stats.users?.total || 0) + (stats.posts?.total || 0)}
            </div>
            <div className="stat-details">
              <span className="stat-detail">
                <TrendingUp size={16} />
                Total Items
              </span>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon engagement">
            <MessageSquare size={32} />
          </div>
          <div className="stat-info">
            <h3>Engagement</h3>
            <div className="stat-number">
              {Math.round(((stats.posts?.published || 0) / Math.max(stats.users?.total || 1, 1)) * 100) / 100}
            </div>
            <div className="stat-details">
              <span className="stat-detail">
                Posts per User
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="activity-section">
        <div className="recent-posts">
          <div className="section-header">
            <h2>Recent Posts</h2>
            <Link to="/posts" className="view-all-link">
              View All
            </Link>
          </div>
          <div className="activity-list">
            {recentPosts.length > 0 ? (
              recentPosts.map((post) => (
                <div key={post.id} className="activity-item">
                  <div className="activity-icon">
                    <FileText size={20} />
                  </div>
                  <div className="activity-content">
                    <h4>
                      <Link to={`/posts/${post.id}`}>
                        {post.title}
                      </Link>
                    </h4>
                    <p>
                      By {post.author?.name || 'Unknown'} • 
                      <Calendar size={14} />
                      {formatDate(post.createdAt)}
                    </p>
                  </div>
                  <div className={`activity-status ${post.isPublished ? 'published' : 'draft'}`}>
                    {post.isPublished ? 'Published' : 'Draft'}
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-activity">
                <FileText size={32} />
                <p>No posts yet</p>
              </div>
            )}
          </div>
        </div>

        <div className="recent-users">
          <div className="section-header">
            <h2>Recent Users</h2>
            <Link to="/users" className="view-all-link">
              View All
            </Link>
          </div>
          <div className="activity-list">
            {recentUsers.length > 0 ? (
              recentUsers.map((user) => (
                <div key={user.id} className="activity-item">
                  <div className="activity-icon">
                    <Users size={20} />
                  </div>
                  <div className="activity-content">
                    <h4>
                      <Link to={`/users/${user.id}`}>
                        {user.name}
                      </Link>
                    </h4>
                    <p>
                      {user.email} • 
                      <Calendar size={14} />
                      {formatDate(user.createdAt)}
                    </p>
                  </div>
                  <div className={`activity-status ${user.isActive ? 'active' : 'inactive'}`}>
                    {user.isActive ? 'Active' : 'Inactive'}
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-activity">
                <Users size={32} />
                <p>No users yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;