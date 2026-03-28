const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
  roomType: { type: String, required: true },
  pricePerNight: { type: Number, required: true },
  capacity: { type: Number, default: 2 },
  quantity: { type: Number, default: 10 },
  availableRooms: { type: Number, default: 10 },
  size: { type: Number },
  description: { type: String },
  amenities: [{ type: String }],
  images: [{ type: String }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Room', roomSchema);
