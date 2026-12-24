import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  appleId: { type: String, default: '', index: true },
  facebookId: { type: String, default: '', index: true },
    fullName: {
        type: String,
        required: [true, 'Please add a full name']
    },
    email: {
        type: String,
        required: [true, 'Please add an email'],
        unique: true,
        match: [
<<<<<<< HEAD
            /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
=======
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
            'Please add a valid email'
        ]
    },
    phone: {
        type: String,
    },
    birthday: {
        type: Date,
    },
    password: {
        type: String,
        required: [true, 'Please add a password'],
        minlength: 6,
        select: false
    },
    role: {
        type: String,
        enum: ['user', 'seller', 'admin'],
        default: 'user'
    },
    points: {
        type: Number,
        default: 0
    },
    businessName: {
        type: String,
        default: ''
    },
    businessContact: {
        type: String,
        default: ''
    },
    sellerStatus: {
        type: String,
        enum: ['none', 'pending', 'approved', 'rejected'],
        default: 'none'
    },
    resetPasswordToken: String,
    resetPasswordExpires: Date,
<<<<<<< HEAD
    isEmailVerified: { type: Boolean, default: false },
=======
    isEmailVerified: { type: Boolean, default: true },
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    lastLoginAt: { type: Date, default: null }
}, {
    timestamps: true
});

const User = mongoose.model('User', userSchema);

export default User;
