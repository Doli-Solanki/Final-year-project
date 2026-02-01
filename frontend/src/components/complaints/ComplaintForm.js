import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import complaintService from '../../services/complaintService';
import LoadingSpinner from '../shared/LoadingSpinner';

const ComplaintForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    priority: 'medium'
  });
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEdit);
  const [error, setError] = useState('');

  const categories = [
    'technical',
    'billing',
    'service',
    'product',
    'support',
    'other'
  ];

  const priorities = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' }
  ];

  useEffect(() => {
    if (isEdit) {
      fetchComplaint();
    }
  }, [id, isEdit]);

  const fetchComplaint = async () => {
    try {
      const response = await complaintService.getComplaint(id);
      if (response.data.success) {
        const complaint = response.data.complaint;
        setFormData({
          title: complaint.title,
          description: complaint.description,
          category: complaint.category,
          priority: complaint.priority
        });
      } else {
        setError('Complaint not found');
      }
    } catch (error) {
      setError('Failed to load complaint');
      toast.error('Failed to load complaint');
    } finally {
      setInitialLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim() || !formData.category) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError('');

    try {
      let response;
      if (isEdit) {
        response = await complaintService.updateComplaint(id, formData);
      } else {
        response = await complaintService.createComplaint(formData);
      }

      if (response.data.success) {
        toast.success(isEdit ? 'Complaint updated successfully!' : 'Complaint created successfully!');
        navigate('/complaints');
      } else {
        setError(response.data.message || 'Operation failed');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Operation failed';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/complaints');
  };

  if (initialLoading) {
    return <LoadingSpinner text="Loading complaint..." />;
  }

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h1 className="page-title">{isEdit ? 'Edit Complaint' : 'Create New Complaint'}</h1>
            <p className="page-subtitle">
              {isEdit ? 'Update your complaint details' : 'Tell us about the issue you\'re experiencing'}
            </p>
          </div>
          <button onClick={handleCancel} className="btn btn-outline-primary">
            <i className="fas fa-arrow-left"></i>
            Back to Complaints
          </button>
        </div>
      </div>

      {/* Form */}
      <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div className="card-header">
          <h3 className="card-title">{isEdit ? 'Edit Complaint' : 'Create New Complaint'}</h3>
          <p className="text-muted text-sm mb-0">Fill in the details below</p>
        </div>
        <div className="card-body">
          {error && (
            <div className="alert alert-danger">
              <i className="fas fa-exclamation-triangle"></i>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label className="form-label">
                  Title <span style={{ color: '#dc3545' }}>*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter a clear, descriptive title"
                  required
                  maxLength={200}
                  className="form-control"
                />
                <div className="d-flex justify-content-between text-xs text-muted" style={{ marginTop: '0.25rem' }}>
                  <span>Be specific and concise</span>
                  <span>{formData.title.length}/200</span>
                </div>
              </div>
              
              <div>
                <label className="form-label">
                  Priority <span style={{ color: '#dc3545' }}>*</span>
                </label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  required
                  className="form-select"
                >
                  {priorities.map(priority => (
                    <option key={priority.value} value={priority.value}>
                      {priority.label}
                    </option>
                  ))}
                </select>
                <div className="text-xs text-muted" style={{ marginTop: '0.25rem' }}>
                  How urgent is this issue?
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label">
                Category <span style={{ color: '#dc3545' }}>*</span>
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="form-select"
              >
                <option value="">Select a category</option>
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </option>
                ))}
              </select>
              <div className="text-xs text-muted" style={{ marginTop: '0.25rem' }}>
                This helps us route your complaint to the right team
              </div>
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <label className="form-label">
                Description <span style={{ color: '#dc3545' }}>*</span>
              </label>
              <textarea
                rows={6}
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Please provide a detailed description of your complaint..."
                required
                maxLength={1000}
                className="form-control"
                style={{ resize: 'vertical' }}
              />
              <div className="d-flex justify-content-between text-xs text-muted" style={{ marginTop: '0.25rem' }}>
                <span>The more details you provide, the better we can help you</span>
                <span>{formData.description.length}/1000</span>
              </div>
            </div>

            <div className="d-flex gap-md justify-content-end">
              <button 
                type="button" 
                onClick={handleCancel}
                disabled={loading}
                className="btn btn-outline-primary"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={loading}
                className="btn btn-primary"
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" style={{ marginRight: '0.5rem' }}></span>
                    {isEdit ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  <>
                    <i className={`fas ${isEdit ? 'fa-save' : 'fa-paper-plane'}`}></i>
                    {isEdit ? 'Update Complaint' : 'Submit Complaint'}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ComplaintForm;