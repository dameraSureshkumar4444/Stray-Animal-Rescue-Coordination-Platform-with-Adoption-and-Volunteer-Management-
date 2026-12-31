const express = require('express');
const path = require('path');
const cors = require('cors');
const mysql = require('mysql2');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const fs = require('fs');


require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();


app.use(cors({ origin: 'http://localhost:5173' })); 
app.use(express.json());


const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '4444',
  database: process.env.DB_NAME || 'stray_animal_db'
});

db.connect((err) => {
  if (err) {
    console.error('❌ DB Connection Failed:', err.message);
  } else {
    console.log('✅ MySQL Connected Successfully!');
  }
});


const uploadDir = path.join(__dirname, '../public/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

app.use('/uploads', express.static(uploadDir));

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    cb(null, `pet-${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ storage });


const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    req.user = user;
    next();
  });
};



app.post('/api/register', (req, res) => {
  const { username, password, full_name, email, phone } = req.body;
  db.query(
    'INSERT INTO users (username, password_hash, full_name, email, phone, role, is_approved) VALUES (?, ?, ?, ?, ?, "adopter", 0)',
    [username, password, full_name || username, email, phone || null],
    (err) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({ error: 'That username or email is already registered.' });
        }
        console.error('Registration failed:', err);
        return res.status(500).json({ error: 'Registration could not be completed. Please try again.' });
      }
      res.json({ message: 'Registration successful! Wait for Admin approval.' });
    }
  );
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  db.query('SELECT * FROM users WHERE username = ?', [username], (err, results) => {
    if (err || results.length === 0) return res.status(401).json({ error: 'User not found' });

    const user = results[0];
    if (password !== user.password_hash) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (user.is_approved === 0) {
      return res.status(403).json({ error: 'Account pending admin approval' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    res.json({ token, role: user.role, message: 'Login successful' });
  });
});



app.get('/api/pets', (req, res) => {
  db.query('SELECT * FROM pets WHERE status = "available"', (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(results);
  });
});

app.post('/api/messages', authenticate, (req, res) => {
  const { pet_id, message } = req.body;
  db.query(
    'INSERT INTO adoption_messages (pet_id, adopter_id, message, sender_role, status) VALUES (?, ?, ?, "adopter", "pending")',
    [pet_id, req.user.id, message],
    (err) => {
      if (err) return res.status(500).json({ error: 'Failed to send message' });
      res.json({ message: 'Request sent successfully!' });
    }
  );
});

app.get('/api/adopter/my-messages', authenticate, (req, res) => {
  const query = `
    SELECT m.*, p.name as pet_name 
    FROM adoption_messages m 
    JOIN pets p ON m.pet_id = p.id 
    WHERE m.adopter_id = ? 
    ORDER BY m.created_at DESC`;
  db.query(query, [req.user.id], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(results);
  });
});



app.get('/api/admin/pending-users', authenticate, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
  db.query('SELECT id, full_name, email, phone, created_at FROM users WHERE is_approved = 0', (err, results) => {
    res.json(results);
  });
});

app.get('/api/admin/active-users', authenticate, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
  db.query('SELECT id, full_name, email, role, phone FROM users WHERE is_approved = 1', (err, results) => {
    res.json(results);
  });
});

app.put('/api/admin/user-status/:id', authenticate, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
  const { action } = req.body;
  const status = action === 'approve' ? 1 : 0;
  db.query('UPDATE users SET is_approved = ? WHERE id = ?', [status, req.params.id], (err) => {
    res.json({ message: `User status updated successfully` });
  });
});

app.get('/api/admin/pets-list', authenticate, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
  db.query('SELECT * FROM pets ORDER BY created_at DESC', (err, results) => {
    res.json(results);
  });
});

app.post('/api/pets', authenticate, upload.array('photos', 3), (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  const { name, age, breed, gender, size, vaccinated, location, description } = req.body;
  const files = req.files || [];
  db.query(
    'INSERT INTO pets (name, age, breed, gender, size, vaccinated, location, description, photo1, photo2, photo3, added_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [name, age, breed, gender, size, vaccinated === 'true' || vaccinated === '1' ? 1 : 0, location, description, files[0]?.filename || null, files[1]?.filename || null, files[2]?.filename || null, req.user.id],
    (err) => {
      if (err) return res.status(500).json({ error: 'Failed to add pet' });
      res.json({ message: 'Pet added successfully' });
    }
  );
});

app.delete('/api/admin/delete-pet/:id', authenticate, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
  db.query('DELETE FROM pets WHERE id = ?', [req.params.id], (err) => {
    res.json({ message: 'Pet removed successfully' });
  });
});

app.get('/api/admin/messages', authenticate, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
  db.query(
    `SELECT m.*, u.full_name as adopter_name, p.name as pet_name 
     FROM adoption_messages m 
     JOIN users u ON m.adopter_id = u.id 
     JOIN pets p ON m.pet_id = p.id 
     ORDER BY m.created_at DESC`,
    (err, results) => { res.json(results); }
  );
});

app.put('/api/admin/request-status/:id', authenticate, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
  const { status } = req.body;
  db.query('UPDATE adoption_messages SET status = ? WHERE id = ?', [status, req.params.id], (err) => {
    res.json({ message: `Request ${status} successfully` });
  });
});



app.get('/api/admin/support-users', authenticate, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
  
  const query = `
    SELECT u.id, u.full_name, u.email, u.phone, MAX(s.created_at) as last_message
    FROM support_messages s 
    JOIN users u ON s.user_id = u.id
    GROUP BY u.id
    ORDER BY last_message DESC
  `;
  
  db.query(query, (err, results) => {
    if (err) {
      console.error("❌ SQL Error in support-users:", err); 
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(results);
  });
});

app.post('/api/support/send', authenticate, (req, res) => {
  const { message, recipient_id } = req.body; 
  const targetUserId = req.user.role === 'admin' ? recipient_id : req.user.id;
  
  if (!targetUserId || !message) {
    return res.status(400).json({ error: 'Missing message or recipient' });
  }

  db.query(
    'INSERT INTO support_messages (user_id, message, sender_role) VALUES (?, ?, ?)',
    [targetUserId, message, req.user.role],
    (err) => {
      if (err) {
        console.error("❌ Message Insert Error:", err);
        return res.status(500).json({ error: 'Message failed' });
      }
      res.json({ message: 'Message sent successfully' });
    }
  );
});

app.get('/api/support/history', authenticate, (req, res) => {
  const userId = (req.user.role === 'admin' && req.query.user_id) ? req.query.user_id : req.user.id;
  
  db.query(
    'SELECT * FROM support_messages WHERE user_id = ? ORDER BY created_at ASC',
    [userId],
    (err, results) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json(results);
    }
  );
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});