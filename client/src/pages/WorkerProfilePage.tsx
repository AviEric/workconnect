import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { Star, MapPin, Clock, Phone, Mail, Shield, Award, Users, DollarSign } from 'lucide-react';
import { workerService } from '../services/api';
import { Worker } from '../types';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const WorkerProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [worker, setWorker] = useState<Worker | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);

  useEffect(() => {
    if (id) {
      fetchWorker();
    }
  }, [id]);

  useEffect(() => {
    if (searchParams.get('book') === 'true') {
      setShowBookingModal(true);
    }
  }, [searchParams]);

  const fetchWorker = async () => {
    try {
      setLoading(true);
      const response = await workerService.getWorker(id!);
      setWorker(response);
    } catch (error) {
      toast.error('Failed to fetch worker details');
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < Math.floor(rating)
            ? 'text-yellow-400 fill-current'
            : i < rating
            ? 'text-yellow-400 fill-current opacity-50'
            : 'text-gray-300'
        }`}
      />
    ));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!worker) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Worker not found</h2>
          <Link to="/workers" className="btn-primary">
            Browse All Workers
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Header */}
            <div className="card p-6">
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center">
                    <Users className="w-10 h-10 text-primary-600" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">{worker.userId}</h1>
                    <p className="text-lg text-gray-600">{worker.primarySkill}</p>
                    <div className="flex items-center space-x-2 mt-2">
                      {renderStars(worker.rating.average)}
                      <span className="text-sm text-gray-600">
                        {worker.rating.average} ({worker.rating.count} reviews)
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary-600">₹{worker.dailyRate}</p>
                  <p className="text-sm text-gray-500">per day</p>
                  {worker.hourlyRate && (
                    <>
                      <p className="text-lg font-semibold text-gray-700">₹{worker.hourlyRate}</p>
                      <p className="text-xs text-gray-500">per hour</p>
                    </>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mx-auto mb-2">
                    <Award className="w-6 h-6 text-green-600" />
                  </div>
                  <p className="text-sm text-gray-600">Completed Jobs</p>
                  <p className="text-lg font-semibold text-gray-900">{worker.completedJobs}</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mx-auto mb-2">
                    <MapPin className="w-6 h-6 text-blue-600" />
                  </div>
                  <p className="text-sm text-gray-600">Work Radius</p>
                  <p className="text-lg font-semibold text-gray-900">{worker.workRadius} km</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-full mx-auto mb-2">
                    <Shield className="w-6 h-6 text-purple-600" />
                  </div>
                  <p className="text-sm text-gray-600">Verification</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {worker.verificationStatus.overall ? 'Verified' : 'Pending'}
                  </p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-yellow-100 rounded-full mx-auto mb-2">
                    <DollarSign className="w-6 h-6 text-yellow-600" />
                  </div>
                  <p className="text-sm text-gray-600">Total Earnings</p>
                  <p className="text-lg font-semibold text-gray-900">₹{worker.totalEarnings}</p>
                </div>
              </div>

              {worker.bio && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">About</h3>
                  <p className="text-gray-600">{worker.bio}</p>
                </div>
              )}

              {/* Skills */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Skills & Experience</h3>
                <div className="space-y-3">
                  {worker.skills.map((skill, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{skill.name}</p>
                        {skill.description && (
                          <p className="text-sm text-gray-600">{skill.description}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-primary-600">{skill.experience} years</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Languages */}
              {worker.languages.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Languages</h3>
                  <div className="flex flex-wrap gap-2">
                    {worker.languages.map((language, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm"
                      >
                        {language}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Availability */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Availability</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">Available Days</h4>
                    <div className="flex flex-wrap gap-2">
                      {worker.availability.days.map((day, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm"
                        >
                          {day}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">Time Slots</h4>
                    <div className="space-y-1">
                      {worker.availability.timeSlots.map((slot, index) => (
                        <p key={index} className="text-sm text-gray-600">
                          {slot.start} - {slot.end}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    Status: {worker.availability.isAvailable ? 'Available' : 'Not Available'}
                  </span>
                </div>
              </div>
            </div>

            {/* Reviews Section */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Reviews & Ratings</h3>
              <div className="text-center py-8">
                <div className="text-4xl font-bold text-gray-900 mb-2">{worker.rating.average}</div>
                <div className="flex justify-center mb-2">
                  {renderStars(worker.rating.average)}
                </div>
                <p className="text-gray-600">Based on {worker.rating.count} reviews</p>
              </div>
              {/* Reviews would be loaded here in a real implementation */}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact & Hire</h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-600">Contact for phone number</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-600">Contact for email</span>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => setShowBookingModal(true)}
                  className="btn-primary w-full"
                  disabled={!worker.availability.isAvailable}
                >
                  {worker.availability.isAvailable ? 'Hire Now' : 'Not Available'}
                </button>
                <Link
                  to="/post-job"
                  className="btn-outline w-full text-center"
                >
                  Post a Job
                </Link>
              </div>

              {!worker.availability.isAvailable && (
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    This worker is currently not available. You can still post a job and they may respond when available.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Booking Modal */}
        {showBookingModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-md w-full p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Book {worker.userId}</h3>
              <p className="text-gray-600 mb-4">
                You need to be logged in to book this worker.
              </p>
              <div className="flex space-x-3">
                <Link to="/login" className="btn-primary flex-1 text-center">
                  Login
                </Link>
                <button
                  onClick={() => setShowBookingModal(false)}
                  className="btn-outline flex-1"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkerProfilePage;
