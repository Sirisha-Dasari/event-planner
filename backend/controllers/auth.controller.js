const User = require('../models/user.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { sendEmail } = require('../utils/email.util');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
require('dotenv').config();

// Register new user
const register = async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;
        console.log('Registration attempt:', { name, email }); // Debug log

        // Check if user already exists
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new user using your model schema
        user = new User({
            name,
            email,
            phone,
            password: hashedPassword,
            role: 'user',
            isVerified: false,
            emailPreferences: {
                marketing: true,
                events: true,
                updates: true
            }
        });

        // Save user to database
        await user.save();
        console.log('User registered successfully:', user.email); // Debug log

        res.status(201).json({ 
            message: 'User registered successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Server error during registration' });
    }
};

// Login user
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log('\n=== Login Attempt ===');
        console.log('Email:', email);

        const user = await User.findOne({ email });
        if (!user) {
            console.log('User not found');
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Compare passwords
        const isMatch = await bcrypt.compare(password, user.password);
        console.log('Password verification:', {
            email: user.email,
            passwordMatch: isMatch,
            providedPassword: password,
            storedHash: user.password
        });

        if (!isMatch) {
            console.log('Password mismatch');
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        console.log('Login successful');
        res.json({
            token,
            user: {
                id: user._id,
                email: user.email,
                name: user.name
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Error during login' });
    }
};

// Register admin user
const registerAdmin = async (req, res) => {
    try {
        const { fullName, email, password, role, permissions } = req.body;

        // Check if user exists
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Create admin user
        user = new User({
            fullName,
            email,
            password,
            isAdmin: true,
            role: role || 'admin',
            permissions: permissions || ['create_event', 'edit_event', 'manage_categories']
        });

        // Hash password
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);

        await user.save();

        // Generate token
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(201).json({
            message: 'Admin registration successful',
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                permissions: user.permissions
            }
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error in admin registration',
            error: error.message
        });
    }
};

const logout = async (req, res) => {
    try {
        // In a real application, you might want to blacklist the token
        res.json({ message: 'Logged out successfully' });
    } catch (error) {
        res.status(500).json({
            message: 'Logout failed'
        });
    }
};

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        console.log('\n=== Forgot Password Request ===');
        console.log('Email:', email);
        
        const user = await User.findOne({ email });
        if (!user) {
            console.log('User not found');
            return res.status(404).json({ message: 'User not found' });
        }

        const resetToken = crypto.randomBytes(32).toString('hex');
        const resetTokenExpiry = Date.now() + 3600000; // 1 hour

        // Update user with reset token
        await User.findByIdAndUpdate(user._id, {
            resetPasswordToken: resetToken,
            resetPasswordExpires: resetTokenExpiry
        });

        // Use backend URL
        const resetUrl = `http://localhost:5000/pages/reset-password.html?token=${resetToken}`;
        console.log('Reset URL:', resetUrl);

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        await transporter.sendMail({
            from: `"EventPro Support" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: 'Password Reset Request',
            html: `
                <h1>Password Reset Request</h1>
                <p>Click the link below to reset your password:</p>
                <a href="${resetUrl}">Reset Password</a>
                <p>This link will expire in 1 hour.</p>
            `
        });

        console.log('Reset email sent successfully');
        res.json({ message: 'Password reset link sent to email' });

    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ message: 'Error sending reset email' });
    }
};

const resetPassword = async (req, res) => {
    try {
        const { token, password } = req.body;
        console.log('\n=== Password Reset ===');
        console.log('Token:', token.substring(0, 10) + '...');

        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            console.log('Invalid or expired token');
            return res.status(400).json({ message: 'Invalid or expired reset token' });
        }

        // Generate new password hash
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Update user with new password
        const updatedUser = await User.findByIdAndUpdate(
            user._id,
            {
                $set: {
                    password: hashedPassword,
                    resetPasswordToken: null,
                    resetPasswordExpires: null
                }
            },
            { new: true }
        );

        console.log('Password updated for user:', updatedUser.email);

        // Verify new password
        const verifyPassword = await bcrypt.compare(password, updatedUser.password);
        console.log('Password verification:', verifyPassword);

        res.json({ message: 'Password has been reset successfully' });

    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ message: 'Error resetting password' });
    }
};

const verifyEmail = async (req, res) => {
    try {
        const { token } = req.body;

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Find and update user
        const user = await User.findByIdAndUpdate(
            decoded.userId,
            { isVerified: true },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.json({
            message: 'Email verified successfully'
        });
    } catch (error) {
        console.error('Email verification error:', error);
        res.status(500).json({
            message: 'Failed to verify email'
        });
    }
};

const verifyResetToken = async (req, res) => {
    try {
        const { token } = req.body;
        
        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired reset token' });
        }

        res.json({ message: 'Token is valid' });
    } catch (error) {
        console.error('Verify reset token error:', error);
        res.status(500).json({ message: 'Error verifying reset token' });
    }
};

module.exports = {
    register,
    login,
    logout,
    forgotPassword,
    resetPassword,
    verifyEmail,
    verifyResetToken,
    registerAdmin
}; 