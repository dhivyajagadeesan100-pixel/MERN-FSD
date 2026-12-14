
const User = require('../model/userSchema');

const addUser = async (data) => {
    return await User.create(data);
};

const getAllUsers = async () => {
    return await User.find();
};

const getAUser = async (id) => {
    return await User.findById(id);
};

const updateUser = async (id, data) => {
    return await User.findByIdAndUpdate(id, data, {
        new: true,
        runValidators: true
    });
};

const deleteUser = async (id) => {
    return await User.findByIdAndDelete(id);
};

module.exports = {
    addUser,
    getAllUsers,
    getAUser,
    updateUser,
    deleteUser
};
