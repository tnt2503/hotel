const express = require('express');
const router = express.Router();
const Room = require('../models/Room');
const Hotel = require('../models/Hotel');

// Trang chủ - hiển thị danh sách phòng (Yêu cầu 1)
router.get('/', async (req, res) => {
  try {
    const { city, checkIn, checkOut } = req.query;
    let query = { availableRooms: { $gt: 0 } };

    const rooms = await Room.find(query).populate('hotelId').limit(8);
    const cities = await Hotel.distinct('city');

    res.render('home', { 
      rooms, 
      cities, 
      searchParams: { city, checkIn, checkOut },
      title: 'Trang Chủ - Hotel Booking'
    });
  } catch (err) {
    console.error(err);
    res.render('home', { rooms: [], cities: [], searchParams: {}, title: 'Trang Chủ' });
  }
});

// Tìm phòng còn trống theo ngày (Yêu cầu 3)
router.get('/search', async (req, res) => {
  try {
    const { city, checkIn, checkOut, guests } = req.query;
    let hotelQuery = { status: 'active' };
    if (city) hotelQuery.city = new RegExp(city, 'i');

    const hotels = await Hotel.find(hotelQuery);
    const hotelIds = hotels.map(h => h._id);

    let roomQuery = { availableRooms: { $gt: 0 } };
    if (hotelIds.length > 0) roomQuery.hotelId = { $in: hotelIds };
    if (guests) roomQuery.capacity = { $gte: parseInt(guests) };

    const rooms = await Room.find(roomQuery).populate('hotelId');
    const cities = await Hotel.distinct('city');

    res.render('search', { 
      rooms, cities, 
      searchParams: { city, checkIn, checkOut, guests },
      title: 'Tìm Phòng - Hotel Booking'
    });
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
});

module.exports = router;
