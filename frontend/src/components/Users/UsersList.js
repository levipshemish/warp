import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User, Search, UserPlus, Calendar, Mail, Power, PowerOff } from 'lucide-react';
import { apiService } from '../../services/api';
import LoadingSpinner from '../Common/LoadingSpinner';
import './Users.css';

const UsersList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const filtered = users.filter(user =>
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredUsers(filtered);
    } else {
      setFilteredUsers(users);
    }
  }, [searchQuery, users]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await apiService.users.getAll();
      if (response.data.success) {
        setUsers(response.data.data);
        setError(null);
      } else {
        setError('Failed to fetch users');
      }
    } catch (err) {
      setError('Error loading users: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleUserStatus = async (userId, isActive) => {
    try {
      if (isActive) {
        await apiService.users.deactivate(userId);
      } else {
        await apiService.users.activate(userId);
      }
      // Refresh the users list
      fetchUsers();
    } catch (err) {
      setError('Error updating user status: ' + err.message);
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
    <div className="users-container">
      <div className="users-header">
        <div className="page-title">
          <User size={32} />
          <h1>Users</h1>
        </div>
        <Link to="/users/create" className="btn btn-primary">
          <UserPlus size={20} />
          Add User
        </Link>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="search-container">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="users-grid">
        {filteredUsers.map((user) => (
          <div key={user.id} className="user-card">
            <div className="user-avatar">
              <User size={40} />
            </div>
            <div className="user-info">
              <h3 className="user-name">{user.name}</h3>
              <p className="user-email">
                <Mail size={16} />
                {user.email}
              </p>
              <div className="user-meta">
                <span className={`user-status ${user.isActive ? 'active' : 'inactive'}`}>
                  {user.isActive ? 'Active' : 'Inactive'}
                </span>
                <span className="user-role">{user.role}</span>
              </div>
              <p className="user-date">
                <Calendar size={16} />
                Joined {formatDate(user.createdAt)}
              </p>
            </div>
            <div className="user-actions">
              <Link to={`/users/${user.id}`} className="btn btn-secondary btn-sm">
                View
              </Link>
              <Link to={`/users/${user.id}/edit`} className="btn btn-outline btn-sm">
                Edit
              </Link>
              <button
                className={`btn btn-sm ${user.isActive ? 'btn-warning' : 'btn-success'}`}
                onClick={() => toggleUserStatus(user.id, user.isActive)}
              >
                {user.isActive ? <PowerOff size={16} /> : <Power size={16} />}
                {user.isActive ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredUsers.length === 0 && !loading && (
        <div className="empty-state">
          <User size={64} />
          <h3>No users found</h3>
          <p>
            {searchQuery
              ? `No users match "${searchQuery}"`
              : 'No users have been created yet.'
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default UsersList;