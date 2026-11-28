import multer from "multer";

const storage = multer.memoryStorage();
const maxFileSize = 10485760;

const upload = multer({
  storage,
  limits: { fileSize: maxFileSize },
});

export default upload;
