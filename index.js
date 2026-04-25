require('dotenv').config();
const express = require('express');
const app = express();

// Middleware: Logger - ghi [time] METHOD /path ra console
app.use((req, res, next) => {
    const time = new Date().toISOString();
    console.log(`[${time}] ${req.method} ${req.path}${req.url.includes('?') ? req.url.substring(req.path.length) : ''}`);
    next();
});

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files middleware - serve HTML từ thư mục public
app.use(express.static('public'));

// Middleware: checkAge - kiểm tra tuổi >= 18
const checkAge = (req, res, next) => {
    const age = req.query.age || req.body.age;

    if (!age || Number(age) < 18) {
        return res.status(400).json({
            error: 'Bạn chưa đủ 18 tuổi hoặc không cung cấp tuổi'
        });
    }

    next();
};

// Route: GET /api/info - gắn middleware checkAge
app.get('/api/info', checkAge, (req, res) => {
    const { name, age } = req.query;

    if (!name || name.trim() === '') {
        return res.status(400).json({
            error: 'Vui lòng nhập tên'
        });
    }

    res.json({
        name: name.trim(),
        age: Number(age),
        message: `Chào mừng ${name.trim()}!`
    });
});

// Route: POST /api/register
let nextId = 1;
app.post('/api/register', (req, res) => {
    const { name, age, email } = req.body;

    // Validate không bỏ trống
    if (!name || !age || !email || name.trim() === '') {
        return res.status(400).json({
            error: 'Vui lòng điền đầy đủ: name, age, email'
        });
    }

    if (Number(age) < 18) {
        return res.status(400).json({
            error: 'Bạn chưa đủ 18 tuổi'
        });
    }

    const user = {
        id: nextId++,
        name: name.trim(),
        age: Number(age),
        email: email.trim()
    };

    res.json(user);
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`\nServer đang chạy tại http://localhost:${PORT}`);
    console.log(`Mở trình duyệt và truy cập http://localhost:${PORT}\n`);
});
