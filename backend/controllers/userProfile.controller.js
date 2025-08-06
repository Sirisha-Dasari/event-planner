const User = require('../models/user.model');
const bcrypt = require('bcryptjs');

exports.getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .select('-password')
            .populate('preferences');
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const {
            fullName,
            phone,
            address,
            bio,
            preferences
        } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user._id,
            {
                fullName,
                phone,
                address,
                bio,
                preferences,
                updatedAt: Date.now()
            },
            { new: true }
        ).select('-password');

        res.json({
            message: 'Profile updated successfully',
            user
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        const user = await User.findById(req.user._id);

        // Verify current password
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Current password is incorrect' });
        }

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        user.passwordChangedAt = Date.now();

        await user.save();

        res.json({ message: 'Password changed successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateNotificationPreferences = async (req, res) => {
    try {
        const { emailNotifications, pushNotifications, smsNotifications } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user._id,
            {
                'preferences.notifications': {
                    email: emailNotifications,
                    push: pushNotifications,
                    sms: smsNotifications
                }
            },
            { new: true }
        ).select('-password');

        res.json({
            message: 'Notification preferences updated',
            preferences: user.preferences.notifications
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteAccount = async (req, res) => {
    try {
        const { password } = req.body;

        const user = await User.findById(req.user._id);

        // Verify password before deletion
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Password is incorrect' });
        }

        // Soft delete user
        user.status = 'deleted';
        user.deletedAt = Date.now();
        await user.save();

        res.json({ message: 'Account deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}; 