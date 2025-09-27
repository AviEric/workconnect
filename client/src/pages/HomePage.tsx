import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Star, Users, Clock, Shield } from 'lucide-react';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [location, setLocation] = useState('');

  const categories = [
    { name: 'Labour', icon: '👷', count: 150 },
    { name: 'Painter', icon: '🎨', count: 85 },
    { name: 'Driver', icon: '🚗', count: 120 },
    { name: 'Textile Worker', icon: '🧵', count: 95 },
    { name: 'Plumber', icon: '🔧', count: 75 },
    { name: 'Electrician', icon: '⚡', count: 60 },
  ];

  const features = [
    {
      icon: <Shield className="w-8 h-8 text-primary-600" />,
      title: 'Verified Workers',
      description: 'All workers are verified with proper documentation and background checks.'
    },
    {
      icon: <Clock className="w-8 h-8 text-primary-600" />,
      title: 'Quick Booking',
      description: 'Book workers instantly or schedule for later. Available 24/7.'
    },
    {
      icon: <Star className="w-8 h-8 text-primary-600" />,
      title: 'Quality Assurance',
      description: 'Rate and review workers to maintain high service quality.'
    },
    {
      icon: <Users className="w-8 h-8 text-primary-600" />,
      title: 'Trusted Community',
      description: 'Join thousands of satisfied customers and skilled workers.'
    }
  ];

  const handleSearch = () => {
    if (searchTerm.trim()) {
      navigate(`/workers?skill=${encodeURIComponent(searchTerm)}&city=${encodeURIComponent(location)}`);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Find Trusted Daily Workers
              <span className="block text-primary-100">Near You</span>
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 mb-12 max-w-3xl mx-auto">
              Connect with skilled professionals for all your daily needs. 
              From labour to painting, driving to textile work - we have you covered.
            </p>

            {/* Search Bar */}
            <div className="max-w-4xl mx-auto mb-8">
              <div className="bg-white rounded-xl shadow-large p-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="text"
                        placeholder="What service do you need?"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="input-field pl-10"
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                      />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="text"
                        placeholder="Enter your location"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="input-field pl-10"
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleSearch}
                    className="btn-primary px-8 py-3 whitespace-nowrap"
                  >
                    Search Workers
                  </button>
                </div>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/workers" className="btn-primary bg-white text-primary-600 hover:bg-gray-50">
                Hire Now
              </Link>
              <Link to="/register?role=worker" className="btn-outline border-white text-white hover:bg-white hover:text-primary-600">
                Register as a Worker
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Categories */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Popular Services
            </h2>
            <p className="text-xl text-gray-600">
              Find skilled workers for all your needs
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {categories.map((category, index) => (
              <Link
                key={index}
                to={`/workers?skill=${encodeURIComponent(category.name)}`}
                className="card p-6 text-center hover:shadow-medium transition-shadow duration-200 group"
              >
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-200">
                  {category.icon}
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{category.name}</h3>
                <p className="text-sm text-gray-500">{category.count}+ Workers</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose WorkConnect?
            </h2>
            <p className="text-xl text-gray-600">
              We make it easy to find and hire trusted workers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 rounded-full mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600">
              Get started in just a few simple steps
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 text-white rounded-full text-2xl font-bold mb-4">
                1
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Search & Browse
              </h3>
              <p className="text-gray-600">
                Find workers by skill, location, or browse our categories
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 text-white rounded-full text-2xl font-bold mb-4">
                2
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Book & Connect
              </h3>
              <p className="text-gray-600">
                Book instantly or post a job request and get responses
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 text-white rounded-full text-2xl font-bold mb-4">
                3
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Get Work Done
              </h3>
              <p className="text-gray-600">
                Workers arrive on time and deliver quality work
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Join thousands of satisfied customers and skilled workers on our platform
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary bg-white text-primary-600 hover:bg-gray-50">
              Sign Up Now
            </Link>
            <Link to="/workers" className="btn-outline border-white text-white hover:bg-white hover:text-primary-600">
              Browse Workers
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
