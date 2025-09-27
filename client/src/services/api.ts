import axios from 'axios';
import { Worker, Job, Booking, SearchFilters } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const workerService = {
  async getWorkers(filters: SearchFilters = {}) {
    const response = await api.get('/workers', { params: filters });
    return response.data;
  },

  async getWorker(id: string) {
    const response = await api.get(`/workers/${id}`);
    return response.data;
  },

  async updateWorkerProfile(workerData: Partial<Worker>) {
    const response = await api.put('/workers/profile', workerData);
    return response.data;
  },

  async getWorkerDashboard() {
    const response = await api.get('/workers/dashboard/me');
    return response.data;
  },

  async updateAvailability(availability: any) {
    const response = await api.put('/workers/availability', availability);
    return response.data;
  },
};

export const jobService = {
  async getJobs(filters: SearchFilters = {}) {
    const response = await api.get('/jobs', { params: filters });
    return response.data;
  },

  async getJob(id: string) {
    const response = await api.get(`/jobs/${id}`);
    return response.data;
  },

  async createJob(jobData: Partial<Job>) {
    const response = await api.post('/jobs', jobData);
    return response.data;
  },

  async getCustomerJobs(filters: SearchFilters = {}) {
    const response = await api.get('/jobs/customer/my-jobs', { params: filters });
    return response.data;
  },

  async applyForJob(jobId: string, applicationData: { proposedRate: number; message?: string }) {
    const response = await api.post(`/jobs/${jobId}/apply`, applicationData);
    return response.data;
  },

  async handleApplication(jobId: string, applicationId: string, status: 'accepted' | 'rejected') {
    const response = await api.put(`/jobs/${jobId}/application/${applicationId}`, { status });
    return response.data;
  },
};

export const bookingService = {
  async createBooking(bookingData: Partial<Booking>) {
    const response = await api.post('/bookings', bookingData);
    return response.data;
  },

  async getCustomerBookings(filters: SearchFilters = {}) {
    const response = await api.get('/bookings/customer/my-bookings', { params: filters });
    return response.data;
  },

  async getWorkerBookings(filters: SearchFilters = {}) {
    const response = await api.get('/bookings/worker/my-bookings', { params: filters });
    return response.data;
  },

  async getBooking(id: string) {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  },

  async updateBookingStatus(id: string, status: string, notes?: string) {
    const response = await api.put(`/bookings/${id}/status`, { status, notes });
    return response.data;
  },

  async submitFeedback(id: string, feedback: { rating: number; review?: string; type: 'customer' | 'worker' }) {
    const response = await api.post(`/bookings/${id}/feedback`, feedback);
    return response.data;
  },
};

export const adminService = {
  async getDashboardStats() {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  async getUsers(filters: SearchFilters = {}) {
    const response = await api.get('/admin/users', { params: filters });
    return response.data;
  },

  async getWorkers(filters: SearchFilters = {}) {
    const response = await api.get('/admin/workers', { params: filters });
    return response.data;
  },

  async getJobs(filters: SearchFilters = {}) {
    const response = await api.get('/admin/jobs', { params: filters });
    return response.data;
  },

  async getBookings(filters: SearchFilters = {}) {
    const response = await api.get('/admin/bookings', { params: filters });
    return response.data;
  },

  async updateUserStatus(userId: string, isVerified: boolean) {
    const response = await api.put(`/admin/users/${userId}/status`, { isVerified });
    return response.data;
  },

  async updateWorkerStatus(workerId: string, statusData: any) {
    const response = await api.put(`/admin/workers/${workerId}/status`, statusData);
    return response.data;
  },

  async deleteUser(userId: string) {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
  },
};

export default api;
