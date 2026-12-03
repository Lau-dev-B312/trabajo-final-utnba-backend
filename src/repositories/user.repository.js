import User from "../models/user.model.js"

class UserRepository {
    async create(nombre, email, password) {
        return await User.create({ nombre, email, password })
    }

    async get() {
        return await User.find().select('-password')
    }

    async getById(user_id) {
        return await User.findById(user_id).select('-password')
    }

    async getByEmail(email) {
        return await User.findOne({ email: email.toLowerCase().trim() })
    }

    async updateById(user_id, update_data) {
        return await User.findByIdAndUpdate(
            user_id,
            update_data,
            { new: true }
        ).select('-password')
    }

    async softDeleteById(user_id) {
        return await User.findByIdAndUpdate(user_id, { activo: false }, { new: true }).select('-password')
    }

    async deleteById(user_id) {
        return await User.findByIdAndDelete(user_id).select('-password')
    }
}

const user_repository = new UserRepository()

export default user_repository
