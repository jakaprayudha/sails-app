parasails.registerPage("welcome", {
  data: {
    modal: null,
    pageLoadedAt: Date.now(),

    users: [],

    form: {
      id: null,
      name: "",
      email: "",
      password: "",
    },
  },

  mounted: async function () {
    await this.loadUsers();
  },

  methods: {
    async loadUsers() {
      const res = await fetch("/users");
      this.users = await res.json();
    },

    resetForm() {
      this.form = {
        id: null,
        name: "",
        email: "",
        password: "",
      };
    },

    editUser(u) {
      this.form.id = u.id;
      this.form.name = u.name;
      this.form.email = u.email;
      this.form.password = "";
    },

    async saveUser() {
      // CREATE
      if (!this.form.id) {
        await fetch("/api/v1/entrance/signup", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "X-CSRF-Token": window.SAILS_LOCALS._csrf,
          },
          body: JSON.stringify({
            name: this.form.name,
            emailAddress: this.form.email,
            password: this.form.password,
          }),
        });
      } else {
        // UPDATE
        await fetch("/users/" + this.form.id, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "X-CSRF-Token": window.SAILS_LOCALS._csrf,
          },
          body: JSON.stringify({
            name: this.form.name,
            email: this.form.email,
          }),
        });
      }

      this.resetForm();
      await this.loadUsers();
    },

    async deleteUser(id) {
      if (!confirm("Delete this user?")) return;

      await fetch("/users/" + id, {
        method: "DELETE",
        headers: {
          "X-CSRF-Token": window.SAILS_LOCALS._csrf,
        },
      });
      await this.loadUsers();
    },

    clickOpenExampleModalButton() {
      this.modal = "example";
    },

    closeExampleModal() {
      this.modal = null;
    },
  },
});
