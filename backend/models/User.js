const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  password: { type: String, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user', required: true }
}, { timestamps: true });

userSchema.methods.comparePassword = async function (candidatePassword) {
  const hash = this.passwordHash || this.password;
  return Boolean(hash) && bcrypt.compare(candidatePassword, hash);
};

userSchema.set('toJSON', {
  transform: (document, result) => {
    delete result.passwordHash;
    delete result.password;
    delete result.__v;
    return result;
  }
});

module.exports = mongoose.model('User', userSchema);
