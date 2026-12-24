// backend/server.js
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Always load server/.env, even when Node is started from a different working directory.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import connectDB from './config/db.js';

import authRoutes from './routes/auth.js';
import restaurantRoutes from './routes/restaurantRoutes.js';
import dayoutRoutes from './routes/dayoutRoutes.js';
import travelRoutes from './routes/travelRoutes.js';
import offerRoutes from './routes/offerRoutes.js';
import functionRoutes from './routes/functionRoutes.js';
import movieRoutes from './routes/movieRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import sellerRoutes from './routes/sellerRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import itemRoutes from './routes/itemRoutes.js';
import clubRoutes from './routes/clubRoutes.js';
import uploadRoutes, { UPLOAD_DIR } from './routes/uploadRoutes.js';
import mongoose from 'mongoose';
import { serveUpload, migrateDiskUploads } from './utils/mediaStore.js';
import assistantRoutes from './routes/assistantRoutes.js';
import puzzleRoutes from './routes/puzzleRoutes.js';
import { getShowcase } from './controllers/homeController.js';
import { submitFeedback } from './controllers/feedbackController.js';
import { verifyToken } from './middleware/authMiddleware.js';
import { buildItemQuery } from './utils/itemQuery.js';
import errorHandler from './middleware/errorHandler.js';

// Model එක import කරගැනීම (ඔබේ database model එක ඇතිနေရာට අනුව මෙය වෙනස් විය හැක)
import Item from './models/Item.js'; // හෝ Hotel Model එක

// Fail early with a useful message instead of letting mongoose report "uri undefined".
if (!process.env.MONGODB_URI) {
    console.error('❌ MONGODB_URI is missing.');
    console.error(`   Expected env file: ${path.join(__dirname, '.env')}`);
    console.error('   Make sure the file is named exactly .env (not .emv/.env.txt) and contains MONGODB_URI=...');
    process.exit(1);
}

if (!process.env.JWT_SECRET) {
    console.error('❌ JWT_SECRET is missing. Add JWT_SECRET to server/.env');
    process.exit(1);
}

// Connect to Database
connectDB();
// import photos that were uploaded before into the database (runs once the DB is connected)
mongoose.connection.once('open', () => { migrateDiskUploads(UPLOAD_DIR); });

const app = express();
const server = http.createServer(app);

// Enable Socket.io with CORS settings
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization']
    }
});

// Make `io` accessible inside routes if needed via `req.io`
app.use((req, res, next) => {
    req.io = io;
    next();
});

const PORT = process.env.PORT || 5001;
const HOST = '0.0.0.0';

// Enable CORS for all origins
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Log requests
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// Uploaded photos / videos (served publicly)
app.get(['/uploads/:filename'], serveUpload);                                   // from the database
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d', setHeaders: (res) => res.set('Cross-Origin-Resource-Policy', 'cross-origin') }));   // old files on disk

// Routes Middleware Stack
app.use('/api/auth', authRoutes);
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/dayouts', dayoutRoutes);
app.use('/api/travel', travelRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/movie-theaters', movieRoutes);
app.use('/api/functions', functionRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/seller', sellerRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/clubs', clubRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/assistant', assistantRoutes);
app.use('/api/puzzles', puzzleRoutes);
app.get('/api/home/showcase', getShowcase);
app.post('/api/feedback', verifyToken, submitFeedback);

// ── GENERIC LISTING ENDPOINTS (all categories, incl. club) ──
// Same filters + search for every category: category, district, city, subCategory,
// hotelType, hotelTier, functionType, movieType, search.
const listItems = async (req, res) => {
    try {
        const { query, text } = buildItemQuery(req.query, { adminView: false });
        const items = await Item.find(query).sort({ searchCount: -1, createdAt: -1 });

        if (text && items.length) {
            Item.updateMany({ _id: { $in: items.map((i) => i._id) } }, { $inc: { searchCount: 1 } })
                .catch((err) => console.error('Search count update error:', err.message));
        }
        res.status(200).json({ success: true, count: items.length, data: items });
    } catch (err) {
        console.error('Items API Error:', err);
        res.status(500).json({ success: false, message: err.message });
    }
};

app.get('/api/hotels', listItems);
app.get('/api/items', listItems);

app.use(errorHandler);

// Start Server
server.listen(PORT, HOST, () => {
    console.log(`🚀 Server running on http://${HOST}:${PORT}`);
});

export default app;