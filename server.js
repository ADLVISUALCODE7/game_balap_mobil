// server.js

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors'); // Tambahkan paket CORS
require('dotenv').config(); 

const app = express();
const PORT = process.env.PORT || 3000;

// --- MIDDLEWARE ---
// Mengaktifkan CORS. Anda harus mengganti URL di 'origin' saat di-deploy
// Gunakan konfigurasi ini jika Anda masih melakukan pengembangan lokal (localhost)
const corsOptions = {
    // Izinkan permintaan hanya dari domain frontend game Anda
    origin: ['http://127.0.0.1:5500', 'http://localhost:5500', 'http://localhost:3000'],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
};
app.use(cors(corsOptions)); 

// Middleware untuk membaca body JSON
app.use(express.json());

// --- KONEKSI DATABASE ---
const MONGODB_URI = process.env.MONGODB_URI; 

mongoose.connect(MONGODB_URI)
    .then(() => console.log('Terkoneksi ke MongoDB Atlas!'))
    .catch(err => console.error('Koneksi DB Gagal:', err));

// --- SKEMA DATA ---
const scoreSchema = new mongoose.Schema({
    name: { type: String, required: true, maxlength: 20 },
    // Kita gunakan 'score' untuk menyimpan waktu dalam detik
    score: { type: Number, required: true }, 
    createdAt: { type: Date, default: Date.now }
});

// Indeks untuk mempercepat pencarian skor
scoreSchema.index({ score: 1 }); // 1 berarti ascending (waktu terendah)

const Score = mongoose.model('Score', scoreSchema);

// --- ENDPOINTS API ---

// Endpoint GET: Mengambil Skor Tertinggi (Waktu Tercepat)
// URL: /api/scores
app.get('/api/scores', async (req, res) => {
    try {
        // Ambil 10 skor teratas. score: 1 berarti ascending (waktu terendah adalah yang terbaik)
        const highScores = await Score.find()
                                     .sort({ score: 1 }) 
                                     .limit(10);
        res.json(highScores);
    } catch (err) {
        console.error("Error GET scores:", err);
        res.status(500).json({ message: 'Gagal mengambil skor' });
    }
});

// Endpoint POST: Menyimpan Skor Baru
// URL: /api/scores
app.post('/api/scores', async (req, res) => {
    // Kita mengharapkan data { name, score }
    const { name, score } = req.body;
    
    // Validasi sederhana
    if (!name || typeof score !== 'number' || score <= 0) {
        return res.status(400).json({ message: 'Data nama atau skor (waktu tempuh) tidak valid.' });
    }

    try {
        const newScore = new Score({ name, score });
        await newScore.save();
        res.status(201).json(newScore);
    } catch (err) {
        console.error("Error POST score:", err);
        res.status(500).json({ message: 'Gagal menyimpan skor' });
    }
});

// --- MULAI SERVER ---
app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});