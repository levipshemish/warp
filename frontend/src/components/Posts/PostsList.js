import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Plus, Search, Calendar, User, Eye, EyeOff } from 'lucide-react';
import { apiService } from '../../services/api';
import LoadingSpinner from '../Common/LoadingSpinner';
import './Posts.css';

const PostsList = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const filtered = posts.filter(post =>
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.author?.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredPosts(filtered);
    } else {
      setFilteredPosts(posts);
    }
  }, [searchQuery, posts]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await apiService.posts.getAll();
      if (response.data.success) {
        setPosts(response.data.data);
        setError(null);
      } else {
        setError('Failed to fetch posts');
      }
    } catch (err) {
      setError('Error loading posts: ' + err.message);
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

  const truncateContent = (content, maxLength = 150) => {
    if (!content) return '';
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="posts-container">
      <div className="posts-header">
        <div className="page-title">
          <FileText size={32} />
          <h1>Posts</h1>
        </div>
        <Link to="/posts/create" className="btn btn-primary">
          <Plus size={20} />
          Create Post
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
            placeholder="Search posts by title, content, or author..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="posts-list">
        {filteredPosts.map((post) => (
          <article key={post.id} className="post-card">
            <div className="post-header">
              <div className="post-status">
                {post.isPublished ? (
                  <span className="status published">
                    <Eye size={16} />
                    Published
                  </span>
                ) : (
                  <span className="status draft">
                    <EyeOff size={16} />
                    Draft
                  </span>
                )}
              </div>
              <div className="post-date">
                <Calendar size={16} />
                {formatDate(post.createdAt)}
              </div>
            </div>

            <div className="post-content">
              <h2 className="post-title">
                <Link to={`/posts/${post.id}`}>
                  {post.title}
                </Link>
              </h2>
              
              {post.content && (
                <p className="post-excerpt">
                  {truncateContent(post.content)}
                </p>
              )}

              <div className="post-meta">
                {post.author && (
                  <div className="post-author">
                    <User size={16} />
                    <Link to={`/users/${post.author.id}`}>
                      {post.author.name}
                    </Link>
                  </div>
                )}
              </div>
            </div>

            <div className="post-actions">
              <Link to={`/posts/${post.id}`} className="btn btn-secondary btn-sm">
                View
              </Link>
              <Link to={`/posts/${post.id}/edit`} className="btn btn-outline btn-sm">
                Edit
              </Link>
            </div>
          </article>
        ))}
      </div>

      {filteredPosts.length === 0 && !loading && (
        <div className="empty-state">
          <FileText size={64} />
          <h3>No posts found</h3>
          <p>
            {searchQuery
              ? `No posts match "${searchQuery}"`
              : 'No posts have been created yet.'
            }
          </p>
          <Link to="/posts/create" className="btn btn-primary">
            <Plus size={20} />
            Create your first post
          </Link>
        </div>
      )}
    </div>
  );
};

export default PostsList;