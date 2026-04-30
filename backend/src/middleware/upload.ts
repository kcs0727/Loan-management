import multer from 'multer';

export const salarySlipUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_request, file, callback) => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!allowedTypes.includes(file.mimetype)) {
      callback(new Error('Only PDF, JPG, and PNG files are allowed'));
      return;
    }

    callback(null, true);
  }
});
