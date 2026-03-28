const express = require('express');
const router = express.Router();
const Room = require('../models/Room');
const Hotel = require('../models/Hotel');
const Review = require('../models/Review');

// Chi tiết phòng (Yêu cầu 2)
router.get('/:id', async (req, res) => {
  try {
    const room = await Room.findById(req.params.id).populate('hotelId');
    if (!room) { req.flash('error', 'Không tìm thấy phòng'); return res.redirect('/'); }

    const reviews = await Review.find({ hotelId: room.hotelId._id }).sort({ createdAt: -1 });
    const avgRating = reviews.length > 0 
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : 0;

    res.render('room-detail', { 
      room, reviews, avgRating,
      title: `${room.roomType} - ${room.hotelId.name}`
    });
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
});

module.exports = router;
