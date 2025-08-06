const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

exports.generateReceipt = async (payment, registration, event) => {
    const doc = new PDFDocument();
    const filename = `receipt-${payment._id}.pdf`;
    const filepath = path.join(__dirname, '../uploads/receipts', filename);

    // Pipe the PDF to a file
    doc.pipe(fs.createWriteStream(filepath));

    // Add content to PDF
    doc.fontSize(25).text('Payment Receipt', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Receipt Number: ${payment.receiptNumber}`);
    doc.text(`Date: ${new Date(payment.paymentDate).toLocaleDateString()}`);
    doc.moveDown();
    doc.text(`Event: ${event.title}`);
    doc.text(`Amount Paid: $${payment.amount}`);
    doc.text(`Payment Status: ${payment.status}`);
    doc.text(`Payment Method: ${payment.paymentMethod}`);
    
    // Finalize PDF
    doc.end();

    return `/receipts/${filename}`;
};

exports.sendPaymentNotification = async (type, payment, user) => {
    // Implementation for different notification types
    switch(type) {
        case 'confirmation':
            await emailUtil.sendPaymentConfirmation(user.email, payment);
            break;
        case 'reminder':
            await emailUtil.sendPaymentReminder(user.email, payment);
            break;
        case 'refund':
            await emailUtil.sendRefundNotification(user.email, payment);
            break;
    }

    // Record notification
    payment.notificationsSent.push({
        type,
        sentAt: new Date()
    });
    await payment.save();
}; 