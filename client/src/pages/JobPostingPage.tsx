import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { MapPin, Calendar, Clock, DollarSign, FileText } from 'lucide-react';
import { jobService } from '../services/api';
import toast from 'react-hot-toast';
import ProtectedRoute from '../components/ProtectedRoute';

const JobPostingPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    skillRequired: '',
    location: {
      address: '',
      city: '',
      state: '',
      pincode: ''
    },
    schedule: {
      preferredDate: '',
      preferredTime: {
        start: '09:00',
        end: '17:00'
      },
      duration: 8,
      isFlexible: false
    },
    budget: {
      min: '',
      max: '',
      type: 'daily' as 'hourly' | 'daily' | 'project'
    },
    priority: 'medium' as 'low' | 'medium' | 'high' | 'urgent'
  });
  const [loading, setLoading] = useState(false);

  const skills = [
    'Labour', 'Painter', 'Driver', 'Textile Worker', 'Plumber', 
    'Electrician', 'Carpenter', 'Cleaner', 'Gardener', 'Cook'
  ];

  const cities = [
    'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 
    'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Surat'
  ];

  const states = [
    'Maharashtra', 'Delhi', 'Karnataka', 'Telangana', 'Tamil Nadu',
    'West Bengal', 'Gujarat', 'Rajasthan', 'Uttar Pradesh', 'Bihar'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please login to post a job');
      navigate('/login');
      return;
    }

    // Validation
    if (!formData.title || !formData.description || !formData.skillRequired) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!formData.location.address || !formData.location.city || !formData.location.pincode) {
      toast.error('Please provide complete location details');
      return;
    }

    if (!formData.schedule.preferredDate) {
      toast.error('Please select a preferred date');
      return;
    }

    if (!formData.budget.min || !formData.budget.max) {
      toast.error('Please set budget range');
      return;
    }

    try {
      setLoading(true);
      // Convert string values to numbers for budget
      const jobData = {
        ...formData,
        budget: {
          ...formData.budget,
          min: Number(formData.budget.min),
          max: Number(formData.budget.max)
        }
      };
      await jobService.createJob(jobData);
      toast.success('Job posted successfully!');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      if (parent === 'location') {
        setFormData(prev => ({
          ...prev,
          location: {
            ...prev.location,
            [child]: value
          }
        }));
      } else if (parent === 'schedule' && child === 'preferredTime') {
        // Handle nested preferredTime
        const timeField = e.target.name.split('.')[2];
        setFormData(prev => ({
          ...prev,
          schedule: {
            ...prev.schedule,
            preferredTime: {
              ...prev.schedule.preferredTime,
              [timeField]: value
            }
          }
        }));
      } else if (parent === 'budget') {
        setFormData(prev => ({
          ...prev,
          budget: {
            ...prev.budget,
            [child]: value
          }
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
      }));
    }
  };

  const JobPostingForm = () => (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl shadow-soft p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Post a Job</h1>
            <p className="text-gray-600">
              Describe your requirements and find the right worker for your needs
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Job Details */}
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Job Details
              </h2>

              <div>
                <label htmlFor="title" className="label">
                  Job Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="e.g., Need a painter for house renovation"
                  required
                />
              </div>

              <div>
                <label htmlFor="skillRequired" className="label">
                  Required Skill *
                </label>
                <select
                  id="skillRequired"
                  name="skillRequired"
                  value={formData.skillRequired}
                  onChange={handleChange}
                  className="input-field"
                  required
                >
                  <option value="">Select required skill</option>
                  {skills.map(skill => (
                    <option key={skill} value={skill}>{skill}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="description" className="label">
                  Job Description *
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className="input-field"
                  placeholder="Describe the work in detail, including specific requirements, materials needed, etc."
                  required
                />
              </div>

              <div>
                <label htmlFor="priority" className="label">
                  Priority Level
                </label>
                <select
                  id="priority"
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="low">Low - Flexible timeline</option>
                  <option value="medium">Medium - Normal priority</option>
                  <option value="high">High - Urgent but flexible</option>
                  <option value="urgent">Urgent - ASAP</option>
                </select>
              </div>
            </div>

            {/* Location */}
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                <MapPin className="w-5 h-5 mr-2" />
                Location
              </h2>

              <div>
                <label htmlFor="location.address" className="label">
                  Address *
                </label>
                <input
                  type="text"
                  id="location.address"
                  name="location.address"
                  value={formData.location.address}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Enter complete address"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="location.city" className="label">
                    City *
                  </label>
                  <select
                    id="location.city"
                    name="location.city"
                    value={formData.location.city}
                    onChange={handleChange}
                    className="input-field"
                    required
                  >
                    <option value="">Select city</option>
                    {cities.map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="location.state" className="label">
                    State *
                  </label>
                  <select
                    id="location.state"
                    name="location.state"
                    value={formData.location.state}
                    onChange={handleChange}
                    className="input-field"
                    required
                  >
                    <option value="">Select state</option>
                    {states.map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="location.pincode" className="label">
                    Pincode *
                  </label>
                  <input
                    type="text"
                    id="location.pincode"
                    name="location.pincode"
                    value={formData.location.pincode}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="6-digit pincode"
                    pattern="[0-9]{6}"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Schedule */}
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Schedule
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="schedule.preferredDate" className="label">
                    Preferred Date *
                  </label>
                  <input
                    type="date"
                    id="schedule.preferredDate"
                    name="schedule.preferredDate"
                    value={formData.schedule.preferredDate}
                    onChange={handleChange}
                    className="input-field"
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="schedule.duration" className="label">
                    Duration (hours)
                  </label>
                  <input
                    type="number"
                    id="schedule.duration"
                    name="schedule.duration"
                    value={formData.schedule.duration}
                    onChange={handleChange}
                    className="input-field"
                    min="1"
                    max="24"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="schedule.preferredTime.start" className="label">
                    Start Time
                  </label>
                  <input
                    type="time"
                    id="schedule.preferredTime.start"
                    name="schedule.preferredTime.start"
                    value={formData.schedule.preferredTime.start}
                    onChange={handleChange}
                    className="input-field"
                  />
                </div>

                <div>
                  <label htmlFor="schedule.preferredTime.end" className="label">
                    End Time
                  </label>
                  <input
                    type="time"
                    id="schedule.preferredTime.end"
                    name="schedule.preferredTime.end"
                    value={formData.schedule.preferredTime.end}
                    onChange={handleChange}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="schedule.isFlexible"
                  name="schedule.isFlexible"
                  checked={formData.schedule.isFlexible}
                  onChange={handleChange}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="schedule.isFlexible" className="ml-2 block text-sm text-gray-900">
                  I'm flexible with the timing
                </label>
              </div>
            </div>

            {/* Budget */}
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                <DollarSign className="w-5 h-5 mr-2" />
                Budget
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="budget.min" className="label">
                    Minimum Budget (₹) *
                  </label>
                  <input
                    type="number"
                    id="budget.min"
                    name="budget.min"
                    value={formData.budget.min}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="1000"
                    min="100"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="budget.max" className="label">
                    Maximum Budget (₹) *
                  </label>
                  <input
                    type="number"
                    id="budget.max"
                    name="budget.max"
                    value={formData.budget.max}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="5000"
                    min="100"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="budget.type" className="label">
                    Payment Type
                  </label>
                  <select
                    id="budget.type"
                    name="budget.type"
                    value={formData.budget.type}
                    onChange={handleChange}
                    className="input-field"
                  >
                    <option value="daily">Daily Rate</option>
                    <option value="hourly">Hourly Rate</option>
                    <option value="project">Project Rate</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => navigate('/workers')}
                className="btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Posting Job...
                  </div>
                ) : (
                  'Post Job'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <ProtectedRoute>
      <JobPostingForm />
    </ProtectedRoute>
  );
};

export default JobPostingPage;
