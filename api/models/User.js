/**
 * User.js
 *
 * A user who can log in to this application.
 */

module.exports = {
  attributes: {
    name: {
      type: "string",
      required: true,
    },

    email: {
      type: "string",
      required: true,
      unique: true,
      isEmail: true,
    },

    password: {
      type: "string",
      required: true,
    },

    resetToken: {
      type: "string",
      allowNull: true,
    },

    resetTokenExpiredAt: {
      type: "number",
      allowNull: true,
    },
  },
};
