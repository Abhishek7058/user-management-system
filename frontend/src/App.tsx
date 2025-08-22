import React, { useState, useEffect } from 'react';
import './App.css';

interface User {
  id?: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface SearchFilters {
  name: string;
  email: string;
  phone: string;
  address: string;
  startDate: string;
  endDate: string;
}

interface PaginationData {
  users: User[];
  currentPage: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

// Enhanced API functions with advanced search
const API_BASE_URL = 'http://localhost:8080/api';

const userApi = {
  getAllUsers: async (): Promise<User[]> => {
    const response = await fetch(`${API_BASE_URL}/users`);
    if (!response.ok) throw new Error('Failed to fetch users');
    return response.json();
  },
  
  searchUsers: async (filters: Partial<SearchFilters>): Promise<User[]> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value.trim()) params.append(key, value.trim());
    });
    
    const response = await fetch(`${API_BASE_URL}/users/search/advanced?${params}`);
    if (!response.ok) throw new Error('Failed to search users');
    return response.json();
  },
  
  getUsersPaginated: async (page: number, size: number, sortBy: string, sortDir: string): Promise<PaginationData> => {
    const response = await fetch(`${API_BASE_URL}/users/paginated?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}`);
    if (!response.ok) throw new Error('Failed to fetch paginated users');
    return response.json();
  },
  
  filterByDateRange: async (startDate: string, endDate: string): Promise<User[]> => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const response = await fetch(`${API_BASE_URL}/users/filter?${params}`);
    if (!response.ok) throw new Error('Failed to filter users');
    return response.json();
  },
  
  createUser: async (user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> => {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user)
    });
    if (!response.ok) throw new Error('Failed to create user');
    return response.json();
  },
  
  updateUser: async (id: number, user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> => {
    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user)
    });
    if (!response.ok) throw new Error('Failed to update user');
    return response.json();
  },
  
  deleteUser: async (id: number): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/users/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Failed to delete user');
  },
  
  getUserStats: async (): Promise<{ totalUsers: number }> => {
    const response = await fetch(`${API_BASE_URL}/users/stats`);
    if (!response.ok) throw new Error('Failed to fetch stats');
    return response.json();
  }
};

function UserManagementDashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', address: '' });
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    name: '', email: '', phone: '', address: '', startDate: '', endDate: ''
  });
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalUsers, setTotalUsers] = useState(0);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  useEffect(() => {
    loadUsers();
    loadStats();
  }, []);

  useEffect(() => {
    if (users.length > 0) {
      setFilteredUsers(users);
    }
  }, [users]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await userApi.getAllUsers();
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const stats = await userApi.getUserStats();
      setTotalUsers(stats.totalUsers);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      setError(null);
      const results = await userApi.searchUsers(searchFilters);
      setFilteredUsers(results);
      showSuccessMessage(`Found ${results.length} users`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchFilters({ name: '', email: '', phone: '', address: '', startDate: '', endDate: '' });
    setFilteredUsers(users);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      
      if (editingUser) {
        const updated = await userApi.updateUser(editingUser.id!, formData);
        setUsers(users.map(u => u.id === updated.id ? updated : u));
        showSuccessMessage('User updated successfully!');
      } else {
        const newUser = await userApi.createUser(formData);
        setUsers([newUser, ...users]);
        showSuccessMessage('User created successfully!');
      }
      resetForm();
      loadStats();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save user');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      setLoading(true);
      await userApi.deleteUser(id);
      setUsers(users.filter(u => u.id !== id));
      setFilteredUsers(filteredUsers.filter(u => u.id !== id));
      showSuccessMessage('User deleted successfully!');
      loadStats();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete user');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({ 
      name: user.name, 
      email: user.email, 
      phone: user.phone || '', 
      address: user.address || '' 
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({ name: '', email: '', phone: '', address: '' });
    setEditingUser(null);
    setShowForm(false);
  };

  const showSuccessMessage = (message: string) => {
    setSuccess(message);
    setTimeout(() => setSuccess(null), 3000);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-title">
            <h1>User Management Dashboard</h1>
            <p>Professional MySQL Database Application</p>
          </div>
          <div className="header-stats">
            <div className="stat-card">
              <div className="stat-number">{totalUsers}</div>
              <div className="stat-label">Total Users</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{filteredUsers.length}</div>
              <div className="stat-label">Filtered Results</div>
            </div>
          </div>
        </div>
      </header>

      {/* Notifications */}
      {error && (
        <div className="notification error">
          <span className="notification-icon">⚠️</span>
          {error}
          <button onClick={() => setError(null)} className="notification-close">×</button>
        </div>
      )}
      
      {success && (
        <div className="notification success">
          <span className="notification-icon">✅</span>
          {success}
          <button onClick={() => setSuccess(null)} className="notification-close">×</button>
        </div>
      )}

      {/* Main Content */}
      <main className="dashboard-main">
        {/* Toolbar */}
        <div className="toolbar">
          <div className="toolbar-left">
            <button 
              className="btn btn-primary"
              onClick={() => setShowForm(!showForm)}
              disabled={loading}
            >
              <span className="btn-icon">+</span>
              {showForm ? 'Cancel' : 'Add User'}
            </button>
            
            <button 
              className="btn btn-secondary"
              onClick={() => setShowAdvancedSearch(!showAdvancedSearch)}
            >
              <span className="btn-icon">🔍</span>
              Advanced Search
            </button>
            
            <button 
              className="btn btn-outline"
              onClick={loadUsers}
              disabled={loading}
            >
              <span className="btn-icon">🔄</span>
              Refresh
            </button>
          </div>
          
          <div className="toolbar-right">
            <div className="view-toggle">
              <button 
                className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
              >
                📋
              </button>
              <button 
                className={`view-btn ${viewMode === 'cards' ? 'active' : ''}`}
                onClick={() => setViewMode('cards')}
              >
                📱
              </button>
            </div>
          </div>
        </div>

        {/* Advanced Search Panel */}
        {showAdvancedSearch && (
          <div className="search-panel">
            <h3>Advanced Search & Filters</h3>
            <div className="search-grid">
              <div className="search-group">
                <label>Name</label>
                <input
                  type="text"
                  value={searchFilters.name}
                  onChange={(e) => setSearchFilters({...searchFilters, name: e.target.value})}
                  placeholder="Search by name..."
                />
              </div>
              
              <div className="search-group">
                <label>Email</label>
                <input
                  type="text"
                  value={searchFilters.email}
                  onChange={(e) => setSearchFilters({...searchFilters, email: e.target.value})}
                  placeholder="Search by email..."
                />
              </div>
              
              <div className="search-group">
                <label>Phone</label>
                <input
                  type="text"
                  value={searchFilters.phone}
                  onChange={(e) => setSearchFilters({...searchFilters, phone: e.target.value})}
                  placeholder="Search by phone..."
                />
              </div>
              
              <div className="search-group">
                <label>Address</label>
                <input
                  type="text"
                  value={searchFilters.address}
                  onChange={(e) => setSearchFilters({...searchFilters, address: e.target.value})}
                  placeholder="Search by address..."
                />
              </div>
              
              <div className="search-group">
                <label>Start Date</label>
                <input
                  type="date"
                  value={searchFilters.startDate}
                  onChange={(e) => setSearchFilters({...searchFilters, startDate: e.target.value})}
                />
              </div>
              
              <div className="search-group">
                <label>End Date</label>
                <input
                  type="date"
                  value={searchFilters.endDate}
                  onChange={(e) => setSearchFilters({...searchFilters, endDate: e.target.value})}
                />
              </div>
            </div>
            
            <div className="search-actions">
              <button className="btn btn-primary" onClick={handleSearch} disabled={loading}>
                🔍 Search
              </button>
              <button className="btn btn-outline" onClick={clearSearch}>
                🗑️ Clear
              </button>
            </div>
          </div>
        )}

        {/* User Form */}
        {showForm && (
          <div className="form-panel">
            <h3>{editingUser ? 'Edit User' : 'Add New User'}</h3>
            <form onSubmit={handleSubmit} className="user-form">
              <div className="form-grid">
                <div className="form-group">
                  <label>Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="Enter full name"
                  />
                </div>
                
                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    placeholder="Enter email address"
                  />
                </div>
                
                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="Enter phone number"
                  />
                </div>
                
                <div className="form-group full-width">
                  <label>Address</label>
                  <textarea
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Enter address"
                    rows={3}
                  />
                </div>
              </div>
              
              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? '⏳ Saving...' : (editingUser ? '✏️ Update' : '➕ Create')}
                </button>
                <button type="button" className="btn btn-outline" onClick={resetForm}>
                  ❌ Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Users Display */}
        <div className="users-section">
          {loading && (
            <div className="loading-spinner">
              <div className="spinner"></div>
              <p>Loading users...</p>
            </div>
          )}
          
          {!loading && filteredUsers.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">👥</div>
              <h3>No users found</h3>
              <p>Add some users to get started or adjust your search filters.</p>
            </div>
          ) : (
            <>
              {viewMode === 'table' ? (
                <div className="table-container">
                  <table className="users-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Address</th>
                        <th>Created</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((user) => (
                        <tr key={user.id}>
                          <td>
                            <div className="user-name">
                              <div className="user-avatar">{user.name.charAt(0).toUpperCase()}</div>
                              <span>{user.name}</span>
                            </div>
                          </td>
                          <td>{user.email}</td>
                          <td>{user.phone || '-'}</td>
                          <td className="address-cell">{user.address || '-'}</td>
                          <td>{formatDate(user.createdAt)}</td>
                          <td>
                            <div className="action-buttons">
                              <button 
                                className="btn-action edit"
                                onClick={() => handleEdit(user)}
                                disabled={loading}
                                title="Edit user"
                              >
                                ✏️
                              </button>
                              <button 
                                className="btn-action delete"
                                onClick={() => handleDelete(user.id!)}
                                disabled={loading}
                                title="Delete user"
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="cards-container">
                  {filteredUsers.map((user) => (
                    <div key={user.id} className="user-card">
                      <div className="card-header">
                        <div className="user-avatar large">{user.name.charAt(0).toUpperCase()}</div>
                        <div className="user-info">
                          <h4>{user.name}</h4>
                          <p>{user.email}</p>
                        </div>
                      </div>
                      
                      <div className="card-body">
                        {user.phone && (
                          <div className="info-row">
                            <span className="info-label">📞 Phone:</span>
                            <span>{user.phone}</span>
                          </div>
                        )}
                        
                        {user.address && (
                          <div className="info-row">
                            <span className="info-label">📍 Address:</span>
                            <span>{user.address}</span>
                          </div>
                        )}
                        
                        <div className="info-row">
                          <span className="info-label">📅 Created:</span>
                          <span>{formatDate(user.createdAt)}</span>
                        </div>
                      </div>
                      
                      <div className="card-actions">
                        <button 
                          className="btn btn-outline"
                          onClick={() => handleEdit(user)}
                          disabled={loading}
                        >
                          ✏️ Edit
                        </button>
                        <button 
                          className="btn btn-danger"
                          onClick={() => handleDelete(user.id!)}
                          disabled={loading}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="dashboard-footer">
        <div className="footer-content">
          <div className="footer-info">
            <p>🚀 Professional MySQL Database Application</p>
            <p>Backend: {API_BASE_URL} | Frontend: http://localhost:5173</p>
          </div>
          <div className="footer-tech">
            <span className="tech-badge">React + TypeScript</span>
            <span className="tech-badge">Spring Boot</span>
            <span className="tech-badge">MySQL</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return <UserManagementDashboard />;
}

export default App;
