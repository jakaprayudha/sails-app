module.exports = {
  friendlyName: "Send password recovery email",

  description:
    "Send a password recovery notification to the user with the specified email address.",

  inputs: {
    emailAddress: {
      description:
        "The email address of the alleged user who wants to recover their password.",
      example: "rydahl@example.com",
      type: "string",
      required: true,
    },
  },

  exits: {
    success: {
      description:
        "The email address might have matched a user in the database.  (If so, a recovery email was sent.)",
    },
  },

  fn: async function ({ emailAddress }) {
    // Find the record for this user.
    // (Even if no such user exists, pretend it worked to discourage sniffing.)
    var userRecord = await User.findOne({
      email: emailAddress.toLowerCase(),
    });

    if (!userRecord) {
      return;
    }

    // Generate token
    var token = await sails.helpers.strings.random("url-friendly");

    // Store the token on the user record
    await User.updateOne({ id: userRecord.id }).set({
      resetToken: token,
      resetTokenExpiredAt:
        Date.now() + sails.config.custom.passwordResetTokenTTL,
    });

    // Send recovery email
    await sails.helpers.sendTemplateEmail.with({
      to: emailAddress,
      subject: "Password reset instructions",
      template: "email-reset-password",
      templateData: {
        fullName: userRecord.name, // <-- karena di model kamu pakai "name"
        token: token,
      },
    });
  },
};
