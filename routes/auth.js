const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');

router.get('/login', (req, res) => {
  res.render('auth/login', { title: 'Đăng Nhập' });
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      req.flash('error', 'Email hoặc mật khẩu không đúng');
      return res.redirect('/auth/login');
    }
    req.session.user = { _id: user._id, fullName: user.fullName, email: user.email, role: user.role };
    req.flash('success', `Chào mừng ${user.fullName}!`);
    res.redirect(user.role === 'admin' ? '/admin' : '/');
  } catch (err) {
    req.flash('error', 'Lỗi đăng nhập');
    res.redirect('/auth/login');
  }
});

router.get('/register', (req, res) => {
  res.render('auth/register', { title: 'Đăng Ký' });
});

router.post('/register', async (req, res) => {
  try {
    const { fullName, email, password, phone, address } = req.body;
    const existing = await User.findOne({ email });
    if (existing) { req.flash('error', 'Email đã được sử dụng'); return res.redirect('/auth/register'); }
    await User.create({ fullName, email, password, phone, address });
    req.flash('success', 'Đăng ký thành công! Vui lòng đăng nhập.');
    res.redirect('/auth/login');
  } catch (err) {
    req.flash('error', 'Lỗi đăng ký: ' + err.message);
    res.redirect('/auth/register');
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

module.exports = router;
