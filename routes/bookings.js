const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Hotel = require('../models/Hotel');

// Form đặt phòng (Yêu cầu 4)
router.get('/new/:roomId', async (req, res) => {
  try {
    const room = await Room.findById(req.params.roomId).populate('hotelId');
    if (!room) { req.flash('error', 'Không tìm thấy phòng'); return res.redirect('/'); }
    if (room.availableRooms <= 0) { req.flash('error', 'Phòng đã hết'); return res.redirect(`/rooms/${room._id}`); }

    const { checkIn, checkOut } = req.query;
    const user = req.session.user;

    res.render('booking-form', { 
      room, user, checkIn, checkOut,
      title: 'Đặt Phòng - Hotel Booking'
    });
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
});

// Xử lý đặt phòng
router.post('/', async (req, res) => {
  try {
    const { roomId, guestName, guestEmail, guestPhone, checkInDate, checkOutDate, roomCount } = req.body;
    const room = await Room.findById(roomId).populate('hotelId');
    if (!room) { req.flash('error', 'Không tìm thấy phòng'); return res.redirect('/'); }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    if (nights <= 0) { req.flash('error', 'Ngày không hợp lệ'); return res.redirect(`/bookings/new/${roomId}`); }

    const cnt = parseInt(roomCount) || 1;
    const totalPrice = nights * room.pricePerNight * cnt;

    const booking = await Booking.create({
      userId: req.session.user ? req.session.user._id : null,
      hotelId: room.hotelId._id,
      roomId: room._id,
      guestName, guestEmail, guestPhone,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      roomCount: cnt,
      totalPrice,
      status: 'confirmed',
      paymentStatus: 'unpaid'
    });

    // Cập nhật phòng trống
    await Room.findByIdAndUpdate(roomId, { $inc: { availableRooms: -cnt } });

    req.flash('success', 'Đặt phòng thành công! Mã đặt phòng: ' + booking._id);
    res.redirect('/bookings/success/' + booking._id);
  } catch (err) {
    console.error(err);
    req.flash('error', 'Có lỗi xảy ra, vui lòng thử lại');
    res.redirect('/');
  }
});

// Trang xác nhận đặt phòng
router.get('/success/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('hotelId').populate('roomId');
    res.render('booking-success', { booking, title: 'Đặt Phòng Thành Công' });
  } catch (err) {
    res.redirect('/');
  }
});

module.exports = router;
