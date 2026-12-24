import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import EmailVerification from '../models/EmailVerification.js';

<<<<<<< HEAD
const createMailTransporter = () => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        throw new Error('Email service is not configured. Set EMAIL_USER and EMAIL_PASS in server environment variables.');
    }
    if (process.env.EMAIL_HOST) {
        return nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: Number(process.env.EMAIL_PORT || 587),
            secure: String(process.env.EMAIL_SECURE || 'false') === 'true',
            auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
        });
    }
    return nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE || 'gmail',
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });
};

=======
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
// @desc    Start email-verified registration
// @route   POST /api/auth/register
export const register = async (req, res, next) => {
    try {
        const { fullName, email, password, phone, birthday } = req.body;
        const normalizedEmail = String(email || '').trim().toLowerCase();

        if (!fullName || !normalizedEmail || !password || !phone || !birthday) {
            return res.status(400).json({ success: false, message: 'Please provide all fields' });
        }
<<<<<<< HEAD
        if (!/^[\p{L}\p{M}\s.'-]{3,}$/u.test(String(fullName).trim())) {
=======
        if (!/^[a-zA-Z\s]{3,}$/.test(fullName)) {
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
            return res.status(400).json({ success: false, message: 'Full name must be at least 3 characters and contain only letters and spaces' });
        }

        const birthDate = new Date(birthday);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
        if (age < 18) return res.status(400).json({ success: false, message: 'User must be at least 18 years old' });
        if (!/^0\d{9}$/.test(phone)) return res.status(400).json({ success: false, message: 'Contact number must be a valid 10-digit Sri Lankan number' });
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return res.status(400).json({ success: false, message: 'Please provide a valid email' });
        if (password.length < 8 || !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/.test(password)) {
            return res.status(400).json({ success: false, message: 'Password must be at least 8 characters and contain 1 uppercase, 1 lowercase, 1 number, and 1 special character' });
        }

        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(409).json({ success: false, message: existingUser.isEmailVerified === false
                ? 'An account already exists but its email is not verified. Please use the verification code or resend it.'
                : 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);
        const otp = String(crypto.randomInt(100000, 1000000));
        const otpHash = crypto.createHash('sha256').update(otp).digest('hex');

        const now = Date.now();
        const pending = await EmailVerification.findOneAndUpdate(
            { email: normalizedEmail },
            {
                fullName, email: normalizedEmail, phone, birthday,
                passwordHash, otpHash,
                otpExpiresAt: new Date(now + 10 * 60 * 1000),
                attempts: 0, lastSentAt: new Date(now)
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );

<<<<<<< HEAD
        const transporter = createMailTransporter();
=======
        const transporter = nodemailer.createTransport({
            service: process.env.EMAIL_SERVICE || 'gmail',
            auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
        });
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108

        await transporter.sendMail({
            from: `"NearbyMe.lk" <${process.env.EMAIL_USER}>`,
            to: normalizedEmail,
            subject: 'Your NearbyMe.lk verification code',
            html: `
              <div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;padding:28px;border-radius:18px;background:#0f172a;color:#fff">
                <h2 style="margin:0 0 8px">Verify your NearbyMe.lk account</h2>
                <p style="color:#cbd5e1">Hello ${fullName}, use this one-time code to finish your registration.</p>
                <div style="font-size:34px;letter-spacing:10px;font-weight:800;text-align:center;padding:22px;margin:22px 0;background:#1e293b;border-radius:14px">${otp}</div>
                <p style="color:#94a3b8">This code expires in 10 minutes. Never share it with anyone.</p>
              </div>`
        });

        return res.status(200).json({
            success: true,
            requiresOtp: true,
            message: `A verification code was sent to ${normalizedEmail.replace(/(^.).*(@.*$)/, '$1••••$2')}`
        });
    } catch (err) {
        next(err);
    }
};

// @desc Verify OTP and create the account
// @route POST /api/auth/verify-otp
export const verifyRegistrationOtp = async (req, res, next) => {
    try {
        const { email, otp } = req.body;
        const normalizedEmail = String(email || '').trim().toLowerCase();
        if (!normalizedEmail || !/^\d{6}$/.test(String(otp || ''))) {
            return res.status(400).json({ success: false, message: 'Enter the 6-digit verification code.' });
        }

        const pending = await EmailVerification.findOne({ email: normalizedEmail });
        if (!pending) return res.status(404).json({ success: false, message: 'Verification request not found. Please register again.' });
        if (pending.otpExpiresAt.getTime() < Date.now()) {
            await EmailVerification.deleteOne({ _id: pending._id });
            return res.status(400).json({ success: false, message: 'Verification code expired. Please request a new code.' });
        }
        if (pending.attempts >= 5) {
            return res.status(429).json({ success: false, message: 'Too many incorrect attempts. Please request a new code.' });
        }

        const suppliedHash = crypto.createHash('sha256').update(String(otp)).digest('hex');
        if (suppliedHash !== pending.otpHash) {
            pending.attempts += 1;
            await pending.save();
            return res.status(400).json({ success: false, message: 'Incorrect verification code.' });
        }

        const existing = await User.findOne({ email: normalizedEmail });
        if (existing) {
            await EmailVerification.deleteOne({ _id: pending._id });
            return res.status(409).json({ success: false, message: 'User already exists. Please log in.' });
        }

        const user = await User.create({
            fullName: pending.fullName,
            email: pending.email,
            phone: pending.phone,
            birthday: pending.birthday,
            password: pending.passwordHash,
            isEmailVerified: true
        });

        await EmailVerification.deleteOne({ _id: pending._id });

        return res.status(201).json({
            success: true,
            message: 'Email verified and account created successfully.',
            user: { id: user._id, fullName: user.fullName, email: user.email }
        });
    } catch (err) {
        next(err);
    }
};

// @desc Resend registration OTP
// @route POST /api/auth/resend-otp
export const resendRegistrationOtp = async (req, res, next) => {
    try {
        const normalizedEmail = String(req.body.email || '').trim().toLowerCase();
        const pending = await EmailVerification.findOne({ email: normalizedEmail });
        if (!pending) return res.status(404).json({ success: false, message: 'No pending verification found.' });

        if (pending.lastSentAt && Date.now() - pending.lastSentAt.getTime() < 45 * 1000) {
            return res.status(429).json({ success: false, message: 'Please wait 45 seconds before requesting another code.' });
        }

        const otp = String(crypto.randomInt(100000, 1000000));
        pending.otpHash = crypto.createHash('sha256').update(otp).digest('hex');
        pending.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
        pending.attempts = 0;
        pending.lastSentAt = new Date();
        await pending.save();

<<<<<<< HEAD
        const transporter = createMailTransporter();
=======
        const transporter = nodemailer.createTransport({
            service: process.env.EMAIL_SERVICE || 'gmail',
            auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
        });
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
        await transporter.sendMail({
            from: `"NearbyMe.lk" <${process.env.EMAIL_USER}>`,
            to: normalizedEmail,
            subject: 'Your new NearbyMe.lk verification code',
            html: `<div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;padding:28px"><h2>NearbyMe.lk verification code</h2><p>Your new code is:</p><div style="font-size:34px;letter-spacing:10px;font-weight:800;text-align:center;padding:20px;background:#f1f5f9;border-radius:14px">${otp}</div><p>This code expires in 10 minutes.</p></div>`
        });
        return res.status(200).json({ success: true, message: 'A new verification code has been sent.' });
    } catch (err) {
        next(err);
    }
};

// @desc    Login user
// @route   POST /api/auth/login
export const login = async (req, res, next) => {
    try {
<<<<<<< HEAD
        const emailAddress = String(req.body.email || '').trim().toLowerCase();
        const { password } = req.body;

        // Check for user using a normalized email address.
        const user = await User.findOne({ email: emailAddress }).select('+password');
=======
        const { email, password } = req.body;

        // Check for user
        const user = await User.findOne({ email }).select('+password');
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108

        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        // Email must be verified before normal password login.
        if (user.isEmailVerified === false) {
            return res.status(403).json({ success: false, message: 'Please verify your email before logging in.' });
        }

        // Check if password matches
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        user.lastLoginAt = new Date();
        await user.save();

        // JWT Token එකක් සෑදීම
        const token = jwt.sign(
            { id: user._id, role: user.role || 'user' },
<<<<<<< HEAD
            process.env.JWT_SECRET,
=======
            process.env.JWT_SECRET || 'secret_key',
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
            { expiresIn: '1d' }
        );

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token: token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role || 'user'
            }
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
export const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(200).json({ success: true, message: 'If an account exists, a reset link has been sent.' });
        }

        // Generate reset token
        const resetToken = crypto.randomBytes(32).toString('hex');
        const resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
        const resetPasswordExpires = Date.now() + 30 * 60 * 1000; // 30 mins

        user.resetPasswordToken = resetPasswordToken;
        user.resetPasswordExpires = resetPasswordExpires;
        await user.save();

        const resetUrl = `http://localhost:5173/reset-password?token=${resetToken}`;

<<<<<<< HEAD
        const transporter = createMailTransporter();

        const mailOptions = {
            from: `"nearbyme.lk Support" <${process.env.EMAIL_USER}>`,
=======
        const transporter = nodemailer.createTransport({
            service: process.env.EMAIL_SERVICE,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        const mailOptions = {
            from: `"Holiday.lk Support" <${process.env.EMAIL_USER}>`,
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
            to: user.email,
            subject: 'Password Reset Request',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
<<<<<<< HEAD
                    <h2 style="color: #333; text-align: center;">nearbyme.lk Password Reset</h2>
=======
                    <h2 style="color: #333; text-align: center;">Holiday.lk Password Reset</h2>
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
                    <p>Hello ${user.fullName},</p>
                    <p>You are receiving this email because you (or someone else) have requested the reset of a password for your account.</p>
                    <p>Please click on the following link to complete the process:</p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${resetUrl}" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Reset Password</a>
                    </div>
                    <p>If you did not request this, please ignore this email and your password will remain unchanged.</p>
                    <p>This link will expire in 30 minutes.</p>
                    <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
<<<<<<< HEAD
                    <p style="font-size: 12px; color: #777; text-align: center;">&copy; 2026 nearbyme.lk. All rights reserved.</p>
=======
                    <p style="font-size: 12px; color: #777; text-align: center;">&copy; 2026 Holiday.lk. All rights reserved.</p>
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
                </div>
            `
        };

        try {
            await transporter.sendMail(mailOptions);
            res.status(200).json({
                success: true,
                message: 'If an account exists, a reset link has been sent.'
            });
        } catch (mailError) {
            console.error('Email send error:', mailError);
            res.status(500).json({
                success: false,
                message: 'Email could not be sent'
            });
        }
    } catch (err) {
        next(err);
    }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password
export const resetPassword = async (req, res, next) => {
    try {
        const resetPasswordToken = crypto.createHash('sha256').update(req.body.token).digest('hex');

        const user = await User.findOne({
            resetPasswordToken,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid or expired token' });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(req.body.password, salt);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        res.status(200).json({ success: true, message: 'Password reset successful' });
    } catch (err) {
        next(err);
    }
};

// @desc    Google Login
// @route   POST /api/auth/google-login
<<<<<<< HEAD
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '449753405119-gvvkuuti3kpufvnhultf34v4o4c4ejb0.apps.googleusercontent.com';

// Verifies the Google sign-in with Google itself. Email / name are taken ONLY from the verified
// Google response, never from the request body, so nobody can log in as someone else's e-mail.
// Two inputs are accepted: an ID token (`credential`) or an OAuth access token (`accessToken`,
// used by the "Continue with Google" pop-up button).
const verifyGoogleSignIn = async ({ credential, accessToken }) => {
    if (credential) {
        const r = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
        if (!r.ok) return null;
        const info = await r.json();
        const issuerOk = info.iss === 'accounts.google.com' || info.iss === 'https://accounts.google.com';
        if (info.aud !== GOOGLE_CLIENT_ID || !issuerOk || !info.email || String(info.email_verified) !== 'true' || Number(info.exp) * 1000 < Date.now()) return null;
        return { email: info.email, name: info.name, picture: info.picture };
    }
    if (accessToken) {
        const r = await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`);
        if (!r.ok) return null;
        const info = await r.json();
        // the token must have been issued to OUR Google client
        if ((info.aud || info.azp) !== GOOGLE_CLIENT_ID || Number(info.expires_in) <= 0) return null;
        const u = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${accessToken}` } });
        if (!u.ok) return null;
        const profile = await u.json();
        if (!profile.email || String(profile.email_verified) !== 'true') return null;
        if (info.email && String(info.email).toLowerCase() !== String(profile.email).toLowerCase()) return null;
        return { email: profile.email, name: profile.name, picture: profile.picture };
    }
    return null;
};

export const googleLogin = async (req, res, next) => {
    try {
        const { accessToken, credential } = req.body || {};
        const tokenOk = (v) => typeof v === 'string' && v.length > 10 && v.length < 4096;
        if (!tokenOk(accessToken) && !tokenOk(credential)) {
            return res.status(400).json({ success: false, message: 'Google token is required.' });
        }

        const profile = await verifyGoogleSignIn({ accessToken: tokenOk(accessToken) ? accessToken : '', credential: tokenOk(credential) ? credential : '' });
        if (!profile) {
            return res.status(401).json({ success: false, message: 'Google sign-in could not be verified.' });
        }

        const email = String(profile.email).toLowerCase();
        const fullName = String(profile.name || email.split('@')[0]).slice(0, 80);

        let user = await User.findOne({ email });
=======
export const googleLogin = async (req, res, next) => {
    try {
        const { fullName, email } = req.body;

        let user = await User.findOne({ email });

>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
        if (!user) {
            const salt = await bcrypt.genSalt(10);
            const randomPassword = crypto.randomBytes(20).toString('hex');
            const hashedPassword = await bcrypt.hash(randomPassword, salt);

            user = await User.create({
                fullName,
                email,
<<<<<<< HEAD
                password: hashedPassword,
                isEmailVerified: true
=======
                password: hashedPassword
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
            });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role || 'user' },
<<<<<<< HEAD
            process.env.JWT_SECRET,
=======
            process.env.JWT_SECRET || 'secret_key',
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
            { expiresIn: '1d' }
        );

        res.status(200).json({
            success: true,
            message: 'Google login successful',
            token: token,
<<<<<<< HEAD
            picture: profile.picture || '',
=======
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role || 'user'
            }
        });
    } catch (err) {
        next(err);
    }
};

export const getMe = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        const user = userId ? await User.findById(userId).select('fullName email phone birthday role points sellerStatus businessName businessContact isEmailVerified lastLoginAt') : null;
        if (!user) {
            return res.status(401).json({ success: false, message: 'User session is no longer valid.' });
        }

        res.status(200).json({
            success: true,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                birthday: user.birthday,
                role: user.role || 'user',
                points: user.points || 0,
                sellerStatus: user.sellerStatus,
                businessName: user.businessName,
                businessContact: user.businessContact,
                isEmailVerified: user.isEmailVerified,
                lastLoginAt: user.lastLoginAt
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Request to become a seller
// @route   PUT /api/auth/request-seller
export const requestSeller = async (req, res, next) => {
    try {
        const { businessName, businessContact } = req.body;

        const user = await User.findById(req.user._id || req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        if (user.role === 'seller') {
            return res.status(400).json({ success: false, message: 'User is already a seller' });
        }

        user.sellerStatus = 'pending';
        if (businessName) user.businessName = businessName;
        if (businessContact) user.businessContact = businessContact;

        await user.save();

        res.status(200).json({ success: true, message: 'Seller request submitted successfully', user });
    } catch (error) {
        next(error);
    }
};

// @desc    Update user profile
// @route   PUT /api/auth/update-profile
export const updateProfile = async (req, res, next) => {
    try {
        const { fullName, phone, birthday, password } = req.body;

        const user = await User.findById(req.user._id || req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        if (fullName) user.fullName = fullName;
        if (phone) user.phone = phone;
        if (birthday) user.birthday = birthday;

        if (password) {
            if (password.length < 8 || !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/.test(password)) {
                return res.status(400).json({ success: false, message: 'Password must be at least 8 characters and contain 1 uppercase, 1 lowercase, 1 number, and 1 special character' });
            }
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(password, salt);
        }

        await user.save();

        res.status(200).json({ success: true, message: 'Profile updated successfully', user: {
                id: user._id, fullName: user.fullName, email: user.email, role: user.role
            }});
    } catch (error) {
        next(error);
    }
};

<<<<<<< HEAD
// ── Shared helpers for social sign-in ───────────────────────────────────────────
const GRAPH_VERSION = process.env.FACEBOOK_GRAPH_VERSION || 'v25.0';
const escapeRegex = (v) => String(v).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// e-mails are matched case-insensitively so one person never ends up with two accounts
const findUserByEmail = (email) => User.findOne({ email: new RegExp(`^${escapeRegex(email)}$`, 'i') });
const issueSession = (user, message) => {
    const token = jwt.sign({ id: user._id, role: user.role || 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });
    return { success: true, message, token, user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role || 'user' } };
};

// @route GET /api/auth/social-config  -> which social sign-ins are configured on this server (no secrets)
export const getSocialConfig = (req, res) => {
    res.status(200).json({
        success: true,
        google: true,
        facebook: Boolean(process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET),
        facebookAppId: process.env.FACEBOOK_APP_ID || '',   // public value, lets the client detect an App ID mismatch
        apple: Boolean(process.env.APPLE_CLIENT_ID),
        appleClientId: process.env.APPLE_CLIENT_ID || ''
    });
};

// @desc Facebook Login (the access token is verified with Meta before an account is created / opened)
export const facebookLogin = async (req, res) => {
    const fail = (status, code, message) => res.status(status).json({ success: false, code, message });
    try {
        const { accessToken } = req.body || {};
        const appId = process.env.FACEBOOK_APP_ID;
        const appSecret = process.env.FACEBOOK_APP_SECRET;
        if (!appId || !appSecret) {
            return fail(503, 'SERVER_NOT_CONFIGURED', 'Facebook Login is not set up on the server yet: add FACEBOOK_APP_ID and FACEBOOK_APP_SECRET to server/.env and restart the server.');
        }
        if (!accessToken || typeof accessToken !== 'string' || accessToken.length > 2048) {
            return fail(400, 'NO_TOKEN', 'Facebook did not send an access token.');
        }

        // 1) is this token valid AND was it issued for OUR app?
        const debugUrl = new URL('https://graph.facebook.com/debug_token');
        debugUrl.searchParams.set('input_token', accessToken);
        debugUrl.searchParams.set('access_token', `${appId}|${appSecret}`);
        const verifyResponse = await fetch(debugUrl);
        const verifyData = await verifyResponse.json().catch(() => ({}));
        if (verifyData?.error) {
            console.error('Facebook debug_token error:', verifyData.error.message);
            return fail(502, 'APP_CREDENTIALS_REJECTED', 'Meta rejected the server App ID / App Secret. Check FACEBOOK_APP_ID and FACEBOOK_APP_SECRET in server/.env.');
        }
        const tokenData = verifyData?.data;
        if (!tokenData?.is_valid) return fail(401, 'TOKEN_INVALID', 'Facebook access token is invalid or expired. Please try again.');
        if (String(tokenData.app_id) !== String(appId)) {
            return fail(401, 'APP_ID_MISMATCH', 'The App ID used by the website (VITE_FACEBOOK_APP_ID) is different from the server FACEBOOK_APP_ID. Both must be the same Meta App ID.');
        }

        // 2) profile from Meta
        const graphUrl = new URL(`https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(tokenData.user_id)}`);
        graphUrl.searchParams.set('fields', 'id,name,email');
        graphUrl.searchParams.set('access_token', accessToken);
        const profileResponse = await fetch(graphUrl);
        const profile = await profileResponse.json().catch(() => ({}));
        if (!profileResponse.ok || String(profile.id) !== String(tokenData.user_id)) {
            console.error('Facebook profile error:', profile?.error?.message);
            return fail(502, 'PROFILE_FAILED', 'Could not read your Facebook profile. Please try again.');
        }
        const facebookId = String(profile.id);
        const email = profile.email ? String(profile.email).trim().toLowerCase() : '';

        // 3) existing account? (linked Facebook id first, then the same e-mail)
        let user = await User.findOne({ facebookId });
        if (!user && email) user = await findUserByEmail(email);

        if (!user) {
            if (!email) {
                return fail(400, 'EMAIL_REQUIRED', 'Facebook did not share your email address. Please allow "Email" when Facebook asks, or sign up with email.');
            }
            const password = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12);
            user = await User.create({
                fullName: String(profile.name || 'Facebook User').slice(0, 80), email, password,
                facebookId, isEmailVerified: true, role: 'user'
            });
        } else if (user.facebookId !== facebookId) {
            user.facebookId = facebookId;
            user.isEmailVerified = true;
            await user.save();
        }

        return res.status(200).json(issueSession(user, 'Facebook login successful'));
    } catch (error) {
        console.error('Facebook Login Error:', error.message);
        return fail(500, 'SERVER_ERROR', 'Facebook sign-in could not be completed. Please try again in a moment.');
    }
};

// @desc Apple Login (verify the Apple ID token signature, issuer, audience and expiry)
export const appleLogin = async (req, res) => {
    const fail = (status, code, message) => res.status(status).json({ success: false, code, message });
    try {
        const { identityToken, user: appleUser } = req.body || {};
        const clientId = process.env.APPLE_CLIENT_ID;
        if (!clientId) {
            return fail(503, 'SERVER_NOT_CONFIGURED', 'Apple Sign-In is not set up on the server yet: add APPLE_CLIENT_ID (your Apple Services ID) to server/.env and restart the server.');
        }
        if (!identityToken || typeof identityToken !== 'string' || identityToken.length > 8192) {
            return fail(400, 'NO_TOKEN', 'Apple did not send an identity token.');
        }

        const decoded = jwt.decode(identityToken, { complete: true });
        if (!decoded?.header?.kid || decoded.header.alg !== 'RS256') {
            return fail(401, 'TOKEN_INVALID', 'Invalid Apple identity token.');
        }
        const keysResponse = await fetch('https://appleid.apple.com/auth/keys');
        if (!keysResponse.ok) throw new Error('Could not retrieve Apple public signing keys.');
        const keySet = await keysResponse.json();
        const jwk = keySet.keys?.find((key) => key.kid === decoded.header.kid && key.kty === 'RSA');
        if (!jwk) return fail(401, 'TOKEN_INVALID', 'Apple signing key was not found.');

        const { createPublicKey } = await import('node:crypto');
        const publicKey = createPublicKey({ key: jwk, format: 'jwk' });
        let claims;
        try {
            claims = jwt.verify(identityToken, publicKey, { algorithms: ['RS256'], issuer: 'https://appleid.apple.com', audience: clientId });
        } catch (verifyError) {
            if (/audience/i.test(verifyError.message)) {
                return fail(401, 'CLIENT_ID_MISMATCH', 'The Apple Services ID used by the website (VITE_APPLE_CLIENT_ID) is different from the server APPLE_CLIENT_ID. Both must be the same Services ID.');
            }
            return fail(401, 'TOKEN_INVALID', 'Apple identity could not be verified. Please try again.');
        }
        if (!claims.sub) return fail(401, 'TOKEN_INVALID', 'Apple identity is incomplete.');

        const appleId = String(claims.sub);
        const email = claims.email ? String(claims.email).trim().toLowerCase() : '';
        const suppliedName = [appleUser?.name?.firstName, appleUser?.name?.lastName].filter(Boolean).join(' ').trim();

        // linked Apple id first (works even when Apple hides the e-mail), then the same e-mail
        let user = await User.findOne({ appleId });
        if (!user && email) user = await findUserByEmail(email);

        if (!user) {
            if (!email) return fail(400, 'EMAIL_REQUIRED', 'Apple did not share an email address. Please allow sharing your email, or sign up with email.');
            const password = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12);
            user = await User.create({
                fullName: (suppliedName || email.split('@')[0] || 'Apple User').slice(0, 80), email, password,
                appleId, isEmailVerified: true, role: 'user'
            });
        } else {
            let changed = false;
            if (user.appleId !== appleId) { user.appleId = appleId; changed = true; }
            if (suppliedName && /^(Apple User)?$/.test(user.fullName || '')) { user.fullName = suppliedName; changed = true; }
            if (!user.isEmailVerified) { user.isEmailVerified = true; changed = true; }
            if (changed) await user.save();
        }

        return res.status(200).json(issueSession(user, 'Apple login successful'));
    } catch (error) {
        console.error('Apple Login Error:', error.message);
        return fail(500, 'SERVER_ERROR', 'Apple sign-in could not be completed. Please try again in a moment.');
=======
// @desc    Facebook Login
// @route   POST /api/auth/facebook-login
export const facebookLogin = async (req, res) => {
    try {
        const { email, name, fullName, userID } = req.body;
        const userName = name || fullName || 'Facebook User';
        const userEmail = email || `${userID || Date.now()}@facebook.com`;

        let user = await User.findOne({ $or: [{ email: userEmail }, { facebookId: userID }] });

        if (!user) {
            const salt = await bcrypt.genSalt(10);
            const randomPassword = crypto.randomBytes(20).toString('hex');
            const hashedPassword = await bcrypt.hash(randomPassword, salt);

            user = await User.create({
                fullName: userName,
                email: userEmail,
                password: hashedPassword,
                facebookId: userID || '',
                role: 'user',
                sellerStatus: 'approved'
            });
        }

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secret_key', {
            expiresIn: '7d',
        });

        return res.status(200).json({
            success: true,
            message: "Facebook login successful",
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Facebook Login Error:", error);
        return res.status(500).json({ success: false, message: error.message });
    }
};

// @desc Apple Login (provider callback payload must be verified by Apple in production)
export const appleLogin = async (req, res) => {
    try {
        const { fullName, email, appleId, identityToken } = req.body;
        const claims = identityToken ? jwt.decode(identityToken) : null;
        const resolvedAppleId = appleId || claims?.sub || '';
        const userEmail = email || claims?.email || (resolvedAppleId ? `${resolvedAppleId}@privaterelay.appleid.com` : '');
        if (!userEmail) return res.status(400).json({ success: false, message: 'Apple identity did not include an email/subject.' });
        let user = await User.findOne({ $or: [{ email: userEmail }, ...(resolvedAppleId ? [{ appleId: resolvedAppleId }] : [])] });
        if (!user) {
            const password = await bcrypt.hash(crypto.randomBytes(20).toString('hex'), 10);
            user = await User.create({
                fullName: fullName || claims?.name || 'Apple User',
                email: userEmail,
                password,
                appleId: resolvedAppleId,
                role: 'user',
                sellerStatus: 'approved'
            });
        }
        const token = jwt.sign({ id: user._id, role: user.role || 'user' }, process.env.JWT_SECRET || 'secret_key', { expiresIn: '7d' });
        return res.status(200).json({ success: true, message: 'Apple login successful', token,
            user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role || 'user' } });
    } catch (error) {
        console.error('Apple Login Error:', error);
        return res.status(500).json({ success: false, message: error.message });
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    }
};
