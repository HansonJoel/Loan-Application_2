// ============================================================
// Authentication
// ============================================================

function initAuth() {
  // Login form
  document
    .getElementById("login-form")
    .addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = e.target.querySelector("[type=submit]");
      const email = document.getElementById("login-email").value;
      const password = document.getElementById("login-password").value;

      btn.disabled = true;
      btn.innerHTML = '<span class="loader"></span> Signing In...';

      try {
        const data = await api.post("/auth/login", { email, password });
        saveAuth(data.token, data.user);
        renderNavbar();
        showToast(`Welcome back, ${data.user.firstName}!`, "success");
        e.target.reset();

        if (data.user.role === "admin") {
          navigate("admin");
        } else {
          navigate("apply");
        }
      } catch (err) {
        showToast(err.message, "error");
      } finally {
        btn.disabled = false;
        btn.innerHTML = "Sign In";
      }
    });

  // Register form
  document
    .getElementById("register-form")
    .addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = e.target.querySelector("[type=submit]");

      const password = document.getElementById("reg-password").value;
      const password2 = document.getElementById("reg-password2").value;

      if (password !== password2) {
        showToast("Passwords do not match.", "error");
        return;
      }

      const roleEl = document.querySelector('input[name="role"]:checked');
      const role = roleEl ? roleEl.value : "user";

      const payload = {
        firstName: document.getElementById("reg-firstname").value,
        lastName: document.getElementById("reg-lastname").value,
        email: document.getElementById("reg-email").value,
        phone: document.getElementById("reg-phone").value,
        password,
        role,
      };

      if (role === "admin") {
        payload.adminCode = document.getElementById("reg-admin-code").value;
      }

      btn.disabled = true;
      btn.innerHTML = '<span class="loader"></span> Creating Account...';

      try {
        const data = await api.post("/auth/register", payload);
        saveAuth(data.token, data.user);
        renderNavbar();
        showToast("Account created successfully!", "success");
        e.target.reset();

        if (data.user.role === "admin") {
          navigate("admin");
        } else {
          navigate("apply");
        }
      } catch (err) {
        showToast(err.message, "error");
      } finally {
        btn.disabled = false;
        btn.innerHTML = "Create Account";
      }
    });

  // Toggle admin code field
  document.querySelectorAll('input[name="role"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      const adminCodeGroup = document.getElementById("admin-code-group");
      adminCodeGroup.classList.toggle("hidden", radio.value !== "admin");
    });
  });
}
