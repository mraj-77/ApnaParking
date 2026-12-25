import { Router } from 'express';

import {
    loginLimiter,
    registerLimiter,
    resendVerificationLimiter
} from '../middleware/rateLimiter.js';

import { verifyFirebaseToken } from '../middleware/firebaseAuth.js';

import {
    register,
    login,
    me,
    forgotPassword,
    resetPassword,
    verifyRegisterOtp,
    syncFirebaseUser
} from '../controllers/authController.js';

import {
    listParkings,
    getParking,
    providerCreate,
    providerParkings,
    providerUpdate
} from '../controllers/parkingController.js';

import {
    createBooking,
    verifyPayment,
    myBookings,
    cancelBooking,
    retryPayment
} from '../controllers/bookingController.js';

import {
    overview,
    manageParkings,
    manageProviders,
    updateReport,
    resendProviderApprovalEmail,
    manageUsers,
    manageUserDetails,
    manageOrders,
    deleteUser,
    manageRefunds,
    processRefund
} from '../controllers/adminController.js';

import { createReport } from '../controllers/reportController.js';

import { photoSignature, savePhotos } from '../controllers/photoController.js';
import { requestDelete, reviewDelete } from '../controllers/deleteController.js';
import { tickets } from '../controllers/ticketController.js';
import { protect, allow } from '../middleware/auth.js';
import { leaveBooking } from '../controllers/leaveController.js';

import {
    requestVehicleExit,
    createLateExitPayment,
    confirmVehicleExit
} from '../controllers/lateExitController.js';

import {
    getProfile,
    updateProfile,
    changeProfilePassword,
    profilePhotoSignature,
    saveProfilePhoto,
    deleteProfilePhoto
} from '../controllers/profileController.js';

const r = Router();

// Profile Management
r.get('/profile', protect, getProfile);
r.put('/profile', protect, updateProfile);
r.put('/profile/password', protect, changeProfilePassword);

r.post('/profile/photo-signature', protect, profilePhotoSignature);
r.put('/profile/photo', protect, saveProfilePhoto);
r.delete('/profile/photo', protect, deleteProfilePhoto);

// Authentication
r.post('/auth/register', registerLimiter, register);
r.post('/auth/login', loginLimiter, login);

r.post('/auth/verify-otp', loginLimiter, verifyRegisterOtp);
r.post('/auth/forgot-password', resendVerificationLimiter, forgotPassword);
r.post('/auth/reset-password', loginLimiter, resetPassword);
r.post('/auth/sync', verifyFirebaseToken, syncFirebaseUser);
r.get('/auth/me', protect, me);

// Parking
r.get('/parkings', listParkings);
r.get('/parkings/:code', getParking);

r.post('/provider/parkings/:id/photo-signature', protect, allow('PROVIDER'), photoSignature);
r.put('/provider/parkings/:id/photos', protect, allow('PROVIDER'), savePhotos);
r.post('/provider/parkings/:id/delete-request', protect, allow('PROVIDER'), requestDelete);
r.post('/admin/parkings/:id/delete-review', protect, allow('ADMIN'), reviewDelete);
r.route('/tickets').get(protect, tickets).post(protect, tickets);
r.patch('/tickets/:id', protect, tickets);
r.get('/provider/parkings', protect, allow('PROVIDER'), providerParkings);
r.post('/provider/parkings', protect, allow('PROVIDER'), providerCreate);
r.patch('/provider/parkings/:id', protect, allow('PROVIDER'), providerUpdate);

// Bookings
r.post('/bookings', protect, createBooking);
r.patch('/bookings/:id/leave', protect, leaveBooking);
r.get('/bookings/mine', protect, myBookings);
r.post('/provider/bookings/:id/exit-request', protect, allow('PROVIDER'), requestVehicleExit);
r.patch('/provider/bookings/:id/confirm-exit', protect, allow('PROVIDER'), confirmVehicleExit);
r.post('/bookings/:id/late-exit-payment', protect, createLateExitPayment);
r.post('/bookings/:id/retry-payment', protect, retryPayment);
r.patch('/bookings/:id/cancel', protect, cancelBooking);

// Payments
r.post('/payments/verify', protect, verifyPayment);

// Reports
r.post('/reports', protect, createReport);

// Admin
r.get('/admin/overview', protect, allow('ADMIN'), overview);

r.get('/admin/users', protect, allow('ADMIN'), manageUsers);
r.get('/admin/users/:id', protect, allow('ADMIN'), manageUserDetails);
r.delete('/admin/users/:id', protect, allow('ADMIN'), deleteUser);
r.get('/admin/orders', protect, allow('ADMIN'), manageOrders);
// Admin Refund Management
r.get('/admin/refunds', protect, allow('ADMIN'), manageRefunds);
r.post('/admin/refunds/:id/process', protect, allow('ADMIN'), processRefund);


r.get('/admin/parkings', protect, allow('ADMIN'), manageParkings);
r.patch('/admin/parkings/:id', protect, allow('ADMIN'), manageParkings);
r.delete('/admin/parkings/:id', protect, allow('ADMIN'), manageParkings);

r.get('/admin/providers', protect, allow('ADMIN'), manageProviders);
r.patch('/admin/providers/:id', protect, allow('ADMIN'), manageProviders);

r.patch('/admin/reports/:id', protect, allow('ADMIN'), updateReport);

r.post(
    '/admin/providers/:id/resend-email',
    protect,
    allow('ADMIN'),
    resendProviderApprovalEmail
);

export default r;