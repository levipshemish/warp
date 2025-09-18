import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, X, Users, FileText, Eye, EyeOff } from 'lucide-react';
import { apiService } from '../../services/api';
import LoadingSpinner from '../Common/LoadingSpinner';
import './CreatePost.css';

const CreatePost = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    authorId: '',
    isPublished: false
  });

  const [validation, setValidation] = useState({
    title: null,
    content: null,
    authorId: null
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setUsersLoading(true);
      const response = await apiService.users.getAll();
      if (response.data.success) {
        // Filter only active users for post creation
        const activeUsers = response.data.data.filter(user => user.isActive);
        setUsers(activeUsers);
      } else {
        setError('Failed to load users');
      }
    } catch (err) {
      setError('Error loading users: ' + err.message);
    } finally {
      setUsersLoading(false);
    }
  };

  const validateField = (name, value) => {
    switch (name) {
      case 'title':
        if (!value || value.trim().length === 0) {
          return 'Title is required';
        }
        if (value.trim().length > 255) {
          return 'Title must be 255 characters or less';
        }
        return null;
      
      case 'content':
        if (value && value.trim().length > 10000) {
          return 'Content must be 10,000 characters or less';
        }
        return null;
      
      case 'authorId':
        if (!value || value === '') {
          return 'Author is required';
        }
        return null;
      
      default:
        return null;
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    
    setFormData(prev => ({
      ...prev,
      [name]: newValue
    }));

    // Validate field on change
    if (name !== 'isPublished') {
      const validationError = validateField(name, newValue);
      setValidation(prev => ({
        ...prev,
        [name]: validationError
      }));
    }

    // Clear general error when user starts typing
    if (error) {
      setError(null);
    }
  };

  const validateForm = () => {
    const errors = {
      title: validateField('title', formData.title),
      content: validateField('content', formData.content),
      authorId: validateField('authorId', formData.authorId)
    };

    setValidation(errors);
    return !Object.values(errors).some(error => error !== null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setError('Please fix the errors above');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const postData = {
        title: formData.title.trim(),
        content: formData.content.trim() || null,
        authorId: parseInt(formData.authorId),
        isPublished: formData.isPublished
      };

      const response = await apiService.posts.create(postData);

      if (response.data.success) {
        setSuccess(true);
        // Redirect to posts list after a short delay
        setTimeout(() => {
          navigate('/posts');
        }, 1500);
      } else {
        setError(response.data.error || 'Failed to create post');
      }
    } catch (err) {
      console.error('Error creating post:', err);
      if (err.response?.data?.details) {
        setError(`Validation error: ${err.response.data.details.join(', ')}`);
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Error creating post: ' + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const getSelectedAuthor = () => {
    return users.find(user => user.id === parseInt(formData.authorId));
  };

  if (usersLoading) {
    return <LoadingSpinner message="Loading users..." />;
  }

  if (success) {
    return (
      <div className="create-post-container">
        <div className="success-state">
          <div className="success-icon">
            <FileText size={64} />
          </div>
          <h2>Post Created Successfully!</h2>
          <p>Your post has been created and is now available.</p>
          <p>Redirecting you to the posts page...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="create-post-container">
      <div className="create-post-header">
        <div className="page-title">
          <FileText size={32} />
          <h1>Create New Post</h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('/posts')}
          className="btn btn-outline"
        >
          <X size={20} />
          Cancel
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="create-post-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="title">
              Post Title *
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter post title..."
              className={validation.title ? 'error' : ''}
              maxLength={255}
            />
            {validation.title && (
              <span className="field-error">{validation.title}</span>
            )}
            <span className="char-count">
              {formData.title.length}/255 characters
            </span>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="authorId">
              <Users size={16} />
              Author *
            </label>
            <select
              id="authorId"
              name="authorId"
              value={formData.authorId}
              onChange={handleInputChange}
              className={validation.authorId ? 'error' : ''}
            >
              <option value="">Select an author...</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
            {validation.authorId && (
              <span className="field-error">{validation.authorId}</span>
            )}
            {getSelectedAuthor() && (
              <div className="selected-author">
                <Users size={16} />
                <span>Selected: {getSelectedAuthor().name}</span>
              </div>
            )}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="content">
              Post Content
            </label>
            <textarea
              id="content"
              name="content"
              value={formData.content}
              onChange={handleInputChange}
              placeholder="Write your post content here..."
              rows={10}
              className={validation.content ? 'error' : ''}
              maxLength={10000}
            />
            {validation.content && (
              <span className="field-error">{validation.content}</span>
            )}
            <span className="char-count">
              {formData.content.length}/10,000 characters
            </span>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <div className="checkbox-group">
              <input
                type="checkbox"
                id="isPublished"
                name="isPublished"
                checked={formData.isPublished}
                onChange={handleInputChange}
              />
              <label htmlFor="isPublished" className="checkbox-label">
                {formData.isPublished ? (
                  <>
                    <Eye size={16} />
                    Publish immediately
                  </>
                ) : (
                  <>
                    <EyeOff size={16} />
                    Save as draft
                  </>
                )}
              </label>
            </div>
            <p className="form-help">
              {formData.isPublished 
                ? 'This post will be visible to all users immediately.'
                : 'This post will be saved as a draft and can be published later.'
              }
            </p>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/posts')}
            className="btn btn-outline"
            disabled={loading}
          >
            <X size={20} />
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="btn-spinner"></div>
                Creating...
              </>
            ) : (
              <>
                <Save size={20} />
                {formData.isPublished ? 'Publish Post' : 'Save Draft'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePost;