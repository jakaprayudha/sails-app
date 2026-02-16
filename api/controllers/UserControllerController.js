/**
 * UserControllerController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

const bcrypt = require("bcrypt");
const { v4: uuidv4 } = require("uuid");

module.exports = {
  async register(req, res) {
    const { name, email, password } = req.body;

    const hash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hash,
    }).fetch();

    return res.json(user);
  },

  async login(req, res) {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) return res.badRequest({ message: "User tidak ditemukan" });

    const match = await bcrypt.compare(password, user.password);

    if (!match) return res.badRequest({ message: "Password salah" });

    return res.json({
      message: "Login berhasil",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  },
  async find(req, res) {
    const users = await User.find();
    return res.json(users);
  },
  async findOne(req, res) {
    const user = await User.findOne({ id: req.params.id });
    return res.json(user);
  },
  async update(req, res) {
    const user = await User.updateOne({ id: req.params.id }).set(req.body);

    return res.json(user);
  },
  async destroy(req, res) {
    await User.destroyOne({ id: req.params.id });

    return res.json({ message: "deleted" });
  },
  async requestReset(req, res) {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) return res.badRequest({ message: "Email tidak terdaftar" });

    const token = uuidv4();

    await User.updateOne({ id: user.id }).set({
      resetToken: token,
      resetTokenExpiredAt: Date.now() + 60 * 60 * 1000, // 1 jam
    });

    return res.json({
      message: "Token reset dibuat",
      token,
    });
  },
  async resetPassword(req, res) {
    const { token, password } = req.body;

    const user = await User.findOne({
      resetToken: token,
    });

    if (!user) return res.badRequest({ message: "Token tidak valid" });

    if (Date.now() > user.resetTokenExpiredAt)
      return res.badRequest({ message: "Token expired" });

    const hash = await bcrypt.hash(password, 10);

    await User.updateOne({ id: user.id }).set({
      password: hash,
      resetToken: null,
      resetTokenExpiredAt: null,
    });

    return res.json({ message: "Password berhasil direset" });
  },
};
