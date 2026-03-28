const express = require('express');
const router = express.Router();
const Room = require('../models/Room');
const Hotel = require('../models/Hotel');
const Booking = require('../models/Booking');
const { isAdmin } = require('../middleware/auth');

// Dashboard admin
router.get('/', isAdmin, async (req, res) => {
  try {
    const [roomCount, bookingCount, hotelCount] = await Promise.all([
      Room.countDocuments(),
      Booking.countDocuments(),
      Hotel.countDocuments()
    ]);
    const recentBookings = await Booking.find().populate('roomId').populate('hotelId').sort({ createdAt: -1 }).limit(5);
    res.render('admin/dashboard', { roomCount, bookingCount, hotelCount, recentBookings, title: 'Admin Dashboard' });
  } catch (err) { res.redirect('/'); }
});

// Danh sách phòng (admin)
router.get('/rooms', isAdmin, async (req, res) => {
  try {
    const rooms = await Room.find().populate('hotelId').sort({ createdAt: -1 });
    const hotels = await Hotel.find({ status: 'active' });
    res.render('admin/rooms', { rooms, hotels, title: 'Quản Lý Phòng' });
  } catch (err) { res.redirect('/admin'); }
});

// Form thêm phòng
router.get('/rooms/new', isAdmin, async (req, res) => {
  const hotels = await Hotel.find({ status: 'active' });
  res.render('admin/room-form', { room: null, hotels, title: 'Thêm Phòng Mới' });
});

// Xử lý thêm phòng (C)
router.post('/rooms', isAdmin, async (req, res) => {
  try {
    const { hotelId, roomType, pricePerNight, capacity, quantity, size, description, amenities, images } = req.body;
    const qty = parseInt(quantity) || 1;
    await Room.create({
      hotelId, roomType,
      pricePerNight: parseFloat(pricePerNight),
      capacity: parseInt(capacity) || 2,
      quantity: qty, availableRooms: qty,
      size: parseFloat(size) || 0,
      description,
      amenities: amenities ? amenities.split(',').map(a => a.trim()) : [],
      images: images ? images.split(',').map(i => i.trim()) : []
    });
    req.flash('success', 'Thêm phòng thành công!');
    res.redirect('/admin/rooms');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Lỗi khi thêm phòng: ' + err.message);
    res.redirect('/admin/rooms/new');
  }
});

// Form sửa phòng
router.get('/rooms/:id/edit', isAdmin, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    const hotels = await Hotel.find({ status: 'active' });
    res.render('admin/room-form', { room, hotels, title: 'Sửa Phòng' });
  } catch (err) { res.redirect('/admin/rooms'); }
});

// Xử lý sửa phòng (U)
router.put('/rooms/:id', isAdmin, async (req, res) => {
  try {
    const { hotelId, roomType, pricePerNight, capacity, quantity, availableRooms, size, description, amenities, images } = req.body;
    await Room.findByIdAndUpdate(req.params.id, {
      hotelId, roomType,
      pricePerNight: parseFloat(pricePerNight),
      capacity: parseInt(capacity) || 2,
      quantity: parseInt(quantity) || 1,
      availableRooms: parseInt(availableRooms) || 0,
      size: parseFloat(size) || 0,
      description,
      amenities: amenities ? amenities.split(',').map(a => a.trim()) : [],
      images: images ? images.split(',').map(i => i.trim()) : []
    });
    req.flash('success', 'Cập nhật phòng thành công!');
    res.redirect('/admin/rooms');
  } catch (err) {
    req.flash('error', 'Lỗi khi cập nhật');
    res.redirect(`/admin/rooms/${req.params.id}/edit`);
  }
});

// Xóa phòng (D)
router.delete('/rooms/:id', isAdmin, async (req, res) => {
  try {
    await Room.findByIdAndDelete(req.params.id);
    req.flash('success', 'Xóa phòng thành công!');
  } catch (err) {
    req.flash('error', 'Lỗi khi xóa phòng');
  }
  res.redirect('/admin/rooms');
});

// Danh sách khách đặt phòng (Yêu cầu 6)
router.get('/bookings', isAdmin, async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = {};
    if (status) query.status = status;
    if (search) query.$or = [
      { guestName: new RegExp(search, 'i') },
      { guestEmail: new RegExp(search, 'i') },
      { guestPhone: new RegExp(search, 'i') }
    ];
    const bookings = await Booking.find(query).populate('hotelId').populate('roomId').sort({ createdAt: -1 });
    res.render('admin/bookings', { bookings, status, search, title: 'Danh Sách Đặt Phòng' });
  } catch (err) { res.redirect('/admin'); }
});

// Cập nhật trạng thái booking
router.put('/bookings/:id/status', isAdmin, async (req, res) => {
  try {
    await Booking.findByIdAndUpdate(req.params.id, { status: req.body.status });
    req.flash('success', 'Cập nhật trạng thái thành công!');
  } catch (err) {
    req.flash('error', 'Lỗi cập nhật trạng thái');
  }
  res.redirect('/admin/bookings');
});

module.exports = router;
