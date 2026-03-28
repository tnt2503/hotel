require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Hotel = require('../models/Hotel');
const Room = require('../models/Room');
const User = require('../models/User');
const Review = require('../models/Review');

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/QLBooking');

async function seed() {
  await Hotel.deleteMany({});
  await Room.deleteMany({});
  await User.deleteMany({});
  await Review.deleteMany({});

  // Tạo admin
  const admin = await User.create({
    fullName: 'Admin System',
    email: 'admin@hotel.com',
    password: await bcrypt.hash('admin123', 10),
    phone: '0123456789',
    role: 'admin'
  });

  // Tạo user demo
  const user1 = await User.create({
    fullName: 'Nguyen Van A',
    email: 'a@gmail.com',
    password: await bcrypt.hash('123456', 10),
    phone: '0987654321',
    address: 'Da Nang'
  });

  // Tạo khách sạn
  const hotels = await Hotel.insertMany([
    {
      name: 'Sunrise Hotel',
      city: 'Nha Trang',
      address: '123 Tran Phu, Nha Trang',
      description: 'Khách sạn sang trọng gần biển với view tuyệt đẹp',
      stars: 5,
      amenities: ['wifi', 'ho boi', 'nha hang', 'spa', 'gym'],
      images: ['https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800'],
      status: 'active'
    },
    {
      name: 'Grand City Hotel',
      city: 'Da Nang',
      address: '456 Nguyen Van Linh, Da Nang',
      description: 'Khách sạn hiện đại trung tâm thành phố',
      stars: 4,
      amenities: ['wifi', 'nha hang', 'phong hop'],
      images: ['https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800'],
      status: 'active'
    },
    {
      name: 'Royal Plaza',
      city: 'Ho Chi Minh',
      address: '789 Le Loi, Q1, TP.HCM',
      description: 'Khách sạn 5 sao trung tâm Sài Gòn',
      stars: 5,
      amenities: ['wifi', 'ho boi', 'nha hang', 'bar', 'spa'],
      images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'],
      status: 'active'
    },
    {
      name: 'Green Leaf Hotel',
      city: 'Da Lat',
      address: '101 Nguyen Chi Thanh, Da Lat',
      description: 'Khách sạn yên tĩnh giữa rừng thông Đà Lạt',
      stars: 3,
      amenities: ['wifi', 'nha hang', 'vuon'],
      images: ['https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800'],
      status: 'active'
    }
  ]);

  // Tạo phòng
  const roomImages = [
    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
    'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
    'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800',
    'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800',
    'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800',
    'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800',
    'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800',
    'https://images.unsplash.com/photo-1560347876-aeef00ee58a1?w=800'
  ];

  await Room.insertMany([
    {
      hotelId: hotels[0]._id,
      roomType: 'Deluxe Ocean View',
      pricePerNight: 1500000,
      capacity: 2, quantity: 10, availableRooms: 5,
      size: 35, description: 'Phòng Deluxe view biển tuyệt đẹp, đầy đủ tiện nghi cao cấp',
      amenities: ['wifi', 'may lanh', 'ho boi', 'an sang mien phi', 'minibar'],
      images: [roomImages[0], roomImages[1]]
    },
    {
      hotelId: hotels[1]._id,
      roomType: 'Family Suite',
      pricePerNight: 2200000,
      capacity: 4, quantity: 5, availableRooms: 3,
      size: 60, description: 'Phòng Suite gia đình rộng rãi, phù hợp cho gia đình đông người',
      amenities: ['wifi', 'may lanh', 'an sang mien phi', 'bep nho', 'ban cong'],
      images: [roomImages[2], roomImages[3]]
    },
    {
      hotelId: hotels[2]._id,
      roomType: 'Executive Room',
      pricePerNight: 1800000,
      capacity: 2, quantity: 8, availableRooms: 4,
      size: 40, description: 'Phòng Executive sang trọng với view thành phố',
      amenities: ['wifi', 'may lanh', 'minibar', 'safe', 'TV man hinh phang'],
      images: [roomImages[4], roomImages[5]]
    },
    {
      hotelId: hotels[3]._id,
      roomType: 'Standard Room',
      pricePerNight: 900000,
      capacity: 2, quantity: 15, availableRooms: 10,
      size: 25, description: 'Phòng Standard thoải mái, view rừng thông Đà Lạt',
      amenities: ['wifi', 'may lanh', 'TV'],
      images: [roomImages[6]]
    },
    {
      hotelId: hotels[0]._id,
      roomType: 'Luxury Suite',
      pricePerNight: 3000000,
      capacity: 2, quantity: 3, availableRooms: 2,
      size: 80, description: 'Suite hạng sang với bồn tắm riêng và ban công rộng nhìn ra biển',
      amenities: ['wifi', 'may lanh', 'bon tam', 'minibar', 'butler service', 'ban cong'],
      images: [roomImages[7], roomImages[0]]
    },
    {
      hotelId: hotels[1]._id,
      roomType: 'Twin Room',
      pricePerNight: 1000000,
      capacity: 2, quantity: 12, availableRooms: 8,
      size: 30, description: 'Phòng Twin 2 giường đơn, phù hợp bạn bè du lịch',
      amenities: ['wifi', 'may lanh', 'TV', 'dan Nha'],
      images: [roomImages[1], roomImages[2]]
    },
    {
      hotelId: hotels[2]._id,
      roomType: 'Superior Room',
      pricePerNight: 1000000,
      capacity: 2, quantity: 10, availableRooms: 6,
      size: 28, description: 'Phòng Superior hiện đại, đầy đủ tiện nghi',
      amenities: ['wifi', 'may lanh', 'ho boi', 'TV'],
      images: [roomImages[3], roomImages[4]]
    },
    {
      hotelId: hotels[3]._id,
      roomType: 'Budget Room',
      pricePerNight: 500000,
      capacity: 1, quantity: 20, availableRooms: 15,
      size: 18, description: 'Phòng tiết kiệm, sạch sẽ thoải mái',
      amenities: ['wifi', 'quat', 'tu do khoa'],
      images: [roomImages[5]]
    }
  ]);

  // Tạo reviews
  await Review.insertMany([
    { userId: user1._id, hotelId: hotels[0]._id, rating: 5, comment: 'Phòng đẹp và sạch sẽ, view biển tuyệt vời, dịch vụ chu đáo.', guestName: 'Nguyen Van A' },
    { userId: user1._id, hotelId: hotels[0]._id, rating: 4, comment: 'Khách sạn tốt, phòng thoáng mát và đầy đủ tiện nghi. Nhân viên thân thiện.', guestName: 'Ngoc Huyen' },
    { userId: user1._id, hotelId: hotels[1]._id, rating: 4, comment: 'Vị trí đẹp, gần trung tâm. Phòng sạch sẽ.', guestName: 'Tran Thi B' },
    { userId: user1._id, hotelId: hotels[2]._id, rating: 5, comment: 'Tuyệt vời! Dịch vụ 5 sao thực sự.', guestName: 'Le Van C' }
  ]);

  console.log('✅ Seed data thành công!');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
