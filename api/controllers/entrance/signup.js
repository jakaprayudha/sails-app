module.exports = {
  friendlyName: "Signup",

  description: "Register new user",

  inputs: {
    name: {
      type: "string",
      required: true,
    },

    emailAddress: {
      type: "string",
      required: true,
    },

    password: {
      type: "string",
      required: true,
    },
  },

  exits: {
    success: {
      description: "New user created.",
    },

    emailAlreadyInUse: {
      responseType: "badRequest",
    },
  },

  fn: async function ({ name, emailAddress, password }) {
    // cek email sudah ada atau belum
    const existingUser = await User.findOne({
      email: emailAddress.toLowerCase(),
    });

    if (existingUser) {
      throw "emailAlreadyInUse";
    }

    // hash password (pakai helper bawaan Sails)
    const hashedPassword = await sails.helpers.passwords.hashPassword(password);

    const newUser = await User.create({
      name,
      email: emailAddress.toLowerCase(),
      password: hashedPassword,
    }).fetch();

    // langsung login setelah register
    this.req.session.userId = newUser.id;
  },
};
