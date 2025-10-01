//import sharp from "sharp-multer"
import sharp from 'sharp';


const compressImage = async(req, res, next) =>{
  try{
    if(!req.file) return next();

<<<<<<< HEAD
    const originalSize = req.file.size;
     console.log(`Original image size: ${(originalSize / 1024).toFixed(2)} KB`);
=======
    // const originalSize = req.file.size;
    //  console.log(`Original image size: ${(originalSize / 1024).toFixed(2)} KB`);
>>>>>>> 881e851a9ddcf027fb45a70b0efd93e21b67e408

    let quality = 40;
    let buffer = await sharp(req.file.buffer)
      .resize({width:1024})
      .jpeg({quality})
      .toBuffer();

      while(buffer.length > 500 * 1024 && quality > 40){
        quality-= 10;
        buffer = await sharp(req.file.buffer).resize({width:1024}).jpeg({quality}).tobuffer();
      }

      req.file.buffer = buffer;
      req.file.size = buffer.length;
      req.file.mimetype = 'image/';
      req.file.originalname = `${req.user.id}.jpg`

<<<<<<< HEAD
      console.log(`Compressed image size: ${(req.file.size / 1024).toFixed(2)} KB`);
=======
      //console.log(`Compressed image size: ${(req.file.size / 1024).toFixed(2)} KB`);
>>>>>>> 881e851a9ddcf027fb45a70b0efd93e21b67e408

      next();
  }catch(err){
    console.error('Compression Failed:', err);
    res.status(500).json({error:'Image compression failed'});
  }
};

export default compressImage;