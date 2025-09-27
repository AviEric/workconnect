import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, Filter, Star, Clock, Users } from 'lucide-react';
import { workerService } from '../services/api';
import { Worker } from '../types';
import toast from 'react-hot-toast';

const WorkersPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    skill: searchParams.get('skill') || '',
    city: searchParams.get('city') || '',
    minRate: '',
    maxRate: '',
    availability: false,
    sortBy: 'rating.average',
    sortOrder: 'desc' as 'asc' | 'desc'
  });

  const skills = [
    'Labour', 'Painter', 'Driver', 'Textile Worker', 'Plumber', 
    'Electrician', 'Carpenter', 'Cleaner', 'Gardener', 'Cook'
  ];

  const cities = [
    'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 
    'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Surat'
  ];

  useEffect(() => {
    fetchWorkers();
  }, [filters]);

  const fetchWorkers = async () => {
    try {
      setLoading(true);
      const params = {
        ...filters,
        minRate: filters.minRate ? Number(filters.minRate) : undefined,
        maxRate: filters.maxRate ? Number(filters.maxRate) : undefined,
        availability: filters.availability // Keep as boolean, not string
      };
      
      // Remove empty values
      Object.keys(params).forEach(key => {
        if (params[key as keyof typeof params] === '' || params[key as keyof typeof params] === undefined) {
          delete params[key as keyof typeof params];
        }
      });

      const response = await workerService.getWorkers(params);
      setWorkers(response.workers);
    } catch (error) {
      toast.error('Failed to fetch workers');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
    
    // Update URL params
    const newParams = new URLSearchParams(searchParams);
    if (value !== false && value !== '') {
      newParams.set(key, value.toString());
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setFilters({
      skill: '',
      city: '',
      minRate: '',
      maxRate: '',
      availability: false,
      sortBy: 'rating.average',
      sortOrder: 'desc'
    });
    setSearchParams({});
  };

  const WorkerCard: React.FC<{ worker: Worker }> = ({ worker }) => (
    <div className="card p-6 hover:shadow-medium transition-shadow duration-200">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
            <Users className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{worker.userId}</h3>
            <p className="text-sm text-gray-600">{worker.primarySkill}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-semibold text-primary-600">₹{worker.dailyRate}</p>
          <p className="text-xs text-gray-500">per day</p>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center space-x-2 mb-2">
          <Star className="w-4 h-4 text-yellow-400 fill-current" />
          <span className="text-sm font-medium">{worker.rating.average}</span>
          <span className="text-sm text-gray-500">({worker.rating.count} reviews)</span>
        </div>
        <p className="text-sm text-gray-600">
          {worker.completedJobs} jobs completed
        </p>
      </div>

      <div className="mb-4">
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <MapPin className="w-4 h-4" />
          <span>Within {worker.workRadius} km</span>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <Clock className="w-4 h-4" />
          <span>{worker.availability.isAvailable ? 'Available' : 'Not Available'}</span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <Link
          to={`/workers/${worker._id}`}
          className="btn-primary text-sm"
        >
          View Profile
        </Link>
        <Link
          to={`/workers/${worker._id}?book=true`}
          className="btn-outline text-sm"
        >
          Hire Now
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Find Skilled Workers
          </h1>
          <p className="text-gray-600">
            Browse through our verified workers and find the perfect match for your needs
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-4">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                  <Filter className="w-5 h-5 mr-2" />
                  Filters
                </h2>
                <button
                  onClick={clearFilters}
                  className="text-sm text-primary-600 hover:text-primary-700"
                >
                  Clear All
                </button>
              </div>

              {/* Skill Filter */}
              <div className="mb-6">
                <label className="label">Skill</label>
                <select
                  value={filters.skill}
                  onChange={(e) => handleFilterChange('skill', e.target.value)}
                  className="input-field"
                >
                  <option value="">All Skills</option>
                  {skills.map(skill => (
                    <option key={skill} value={skill}>{skill}</option>
                  ))}
                </select>
              </div>

              {/* Location Filter */}
              <div className="mb-6">
                <label className="label">City</label>
                <select
                  value={filters.city}
                  onChange={(e) => handleFilterChange('city', e.target.value)}
                  className="input-field"
                >
                  <option value="">All Cities</option>
                  {cities.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <label className="label">Daily Rate Range</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.minRate}
                    onChange={(e) => handleFilterChange('minRate', e.target.value)}
                    className="input-field text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.maxRate}
                    onChange={(e) => handleFilterChange('maxRate', e.target.value)}
                    className="input-field text-sm"
                  />
                </div>
              </div>

              {/* Availability */}
              <div className="mb-6">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.availability}
                    onChange={(e) => handleFilterChange('availability', e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Available Now</span>
                </label>
              </div>

              {/* Sort By */}
              <div className="mb-6">
                <label className="label">Sort By</label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  className="input-field"
                >
                  <option value="rating.average">Rating</option>
                  <option value="dailyRate">Price (Low to High)</option>
                  <option value="-dailyRate">Price (High to Low)</option>
                  <option value="createdAt">Newest</option>
                </select>
              </div>
            </div>
          </div>

          {/* Workers Grid */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="card p-6 animate-pulse">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                        <div>
                          <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
                          <div className="h-3 bg-gray-200 rounded w-16"></div>
                        </div>
                      </div>
                      <div className="h-6 bg-gray-200 rounded w-16"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-200 rounded w-full"></div>
                      <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : workers.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {workers.map(worker => (
                  <WorkerCard key={worker._id} worker={worker} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No workers found</h3>
                <p className="text-gray-600 mb-4">
                  Try adjusting your filters or search criteria
                </p>
                <button
                  onClick={clearFilters}
                  className="btn-primary"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkersPage;
