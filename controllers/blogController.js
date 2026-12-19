const Blog = require('../models/Blog');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');

// Cloudinary config (Render Environment Variables se automatic lega)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Helper: Upload local multer file (ya buffer) to Cloudinary
const uploadToCloudinary = async (file) => {
  if (file.path) {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: 'dw_crm_blogs',
    });
    if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
    return result;
  }
  // Agar memoryStorage (req.file.buffer) use ho raha hai
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'dw_crm_blogs' },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(file.buffer);
  });
};

// 1. Get All Blogs
exports.getBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.json(blogs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 2. Get Single Blog by ID
exports.getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    res.json(blog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 3. Create Blog (Employee & Admin dono ke liye)
exports.createBlog = async (req, res) => {
  try {
    const { title, description, status, imageUrl, authorName, authorRole } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }

    let finalImage = imageUrl || '';
    let cloudinaryId = '';

    if (req.file) {
      const uploaded = await uploadToCloudinary(req.file);
      finalImage = uploaded.secure_url;
      cloudinaryId = uploaded.public_id;
    }

    if (!finalImage) {
      return res.status(400).json({ message: 'Blog image file or URL is required' });
    }

    const blog = new Blog({
      title,
      description,
      image: finalImage,
      cloudinaryId,
      status: status || 'Active',
      authorName: authorName || req.user?.name || 'Team Member',
      authorRole: authorRole || req.user?.role || 'employee',
    });

    await blog.save();
    res.status(201).json({ message: 'Blog uploaded successfully', blog });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 4. Update Blog
exports.updateBlog = async (req, res) => {
  try {
    const { title, description, status, imageUrl } = req.body;
    const blog = await Blog.findById(req.params.id);

    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    if (title !== undefined) blog.title = title;
    if (description !== undefined) blog.description = description;
    if (status !== undefined) blog.status = status;

    // Agar nayi image file upload hui hai
    if (req.file) {
      if (blog.cloudinaryId) {
        await cloudinary.uploader.destroy(blog.cloudinaryId).catch(() => {});
      }
      const uploaded = await uploadToCloudinary(req.file);
      blog.image = uploaded.secure_url;
      blog.cloudinaryId = uploaded.public_id;
    } else if (imageUrl && imageUrl !== blog.image) {
      blog.image = imageUrl;
    }

    await blog.save();
    res.json({ message: 'Blog updated successfully', blog });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 5. Delete Blog
exports.deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    if (blog.cloudinaryId) {
      await cloudinary.uploader.destroy(blog.cloudinaryId).catch(() => {});
    }

    await Blog.findByIdAndDelete(req.params.id);
    res.json({ message: 'Blog deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};