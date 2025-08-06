const json2csv = require('json2csv').parse;
const excel = require('excel4node');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

exports.exportReport = async (req, res) => {
    try {
        const { format, data, reportName } = req.body;
        const timestamp = Date.now();
        let filePath;

        switch (format) {
            case 'csv':
                const csv = json2csv(data);
                filePath = path.join(__dirname, `../exports/${reportName}_${timestamp}.csv`);
                fs.writeFileSync(filePath, csv);
                break;

            case 'excel':
                const wb = new excel.Workbook();
                const ws = wb.addWorksheet('Report');
                
                // Add headers
                const headers = Object.keys(data[0]);
                headers.forEach((header, i) => {
                    ws.cell(1, i + 1).string(header);
                });

                // Add data
                data.forEach((row, i) => {
                    headers.forEach((header, j) => {
                        ws.cell(i + 2, j + 1).string(String(row[header]));
                    });
                });

                filePath = path.join(__dirname, `../exports/${reportName}_${timestamp}.xlsx`);
                await wb.write(filePath);
                break;

            case 'pdf':
                const doc = new PDFDocument();
                filePath = path.join(__dirname, `../exports/${reportName}_${timestamp}.pdf`);
                const stream = fs.createWriteStream(filePath);
                
                doc.pipe(stream);
                doc.fontSize(16).text(reportName, { align: 'center' });
                doc.moveDown();
                
                data.forEach(row => {
                    Object.entries(row).forEach(([key, value]) => {
                        doc.fontSize(12).text(`${key}: ${value}`);
                    });
                    doc.moveDown();
                });

                doc.end();
                await new Promise(resolve => stream.on('finish', resolve));
                break;

            default:
                return res.status(400).json({ message: 'Unsupported format' });
        }

        res.json({
            message: 'Report exported successfully',
            downloadUrl: `/exports/${path.basename(filePath)}`
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}; 