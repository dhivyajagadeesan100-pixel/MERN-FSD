const User = require('../model/userSchema');

const addUser = async (data) => User.create(data);
const getAllUsers = async () => User.find();
const getAUser = async (id) => User.findById(id);

// Load, update and save the document so schema validation and the password
// pre-save hashing hook both run for PATCH/PUT requests.
const updateUser = async (id, data) => {
  const user = await User.findById(id);
  if (!user) return null;

  const allowedFields = ['name', 'email', 'password', 'age', 'role'];
  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(data, field)) {
      user[field] = data[field];
    }
  }

  return user.save();
};

const deleteUser = async (id) => User.findByIdAndDelete(id);

module.exports = { addUser, getAllUsers, getAUser, updateUser, deleteUser };
