import multer from 'multer';

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const mimeType = file?.mimetype;

  if (!mimeType) {
    return cb(new Error('File mimetype is missing'), false);
  }

  if(mimeType.startsWith('image/')){
      cb(null, true);
  } else if (mimeType == 'application/pdf'){
    cb(null, true);
  }  else {
    cb(new Error('Only images and PDFs are allowed'), false);
  }
};

const limits = {
  fileSize: 5 * 1024 * 1024
};

const upload = multer({ storage, fileFilter, limits });

export default {
<<<<<<< HEAD
  uploadSingleFile: upload.single('file')
=======
  uploadSingleFile: upload.single('documentInfo')
>>>>>>> 881e851a9ddcf027fb45a70b0efd93e21b67e408
};
