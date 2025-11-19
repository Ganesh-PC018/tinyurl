const mongoose = require('mongoose');

const LinkSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, index: true },
  url: { type: String, required: true },
  clicks: { type: Number, default: 0 },
  lastClickedAt: { type: Date, default: null }
}, { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } });

module.exports = mongoose.model('Link', LinkSchema);
