// ============================================================
// API Configuration & Helpers
// ============================================================

const API_BASE = "/api";

// ---- HTTP helpers ----
async function apiRequest(method, endpoint, data = null) {
  const options = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  const token = getToken();
  if (token) options.headers["Authorization"] = `Bearer ${token}`;
  if (data) options.body = JSON.stringify(data);

  const res = await fetch(`${API_BASE}${endpoint}`, options);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || "An error occurred");
  return json;
}

const api = {
  get: (url) => apiRequest("GET", url),
  post: (url, data) => apiRequest("POST", url, data),
  patch: (url, data) => apiRequest("PATCH", url, data),
  delete: (url) => apiRequest("DELETE", url),
};

// ---- Auth token ----
function getToken() {
  return localStorage.getItem("loanapp_token");
}
function getUser() {
  const u = localStorage.getItem("loanapp_user");
  return u ? JSON.parse(u) : null;
}
function saveAuth(token, user) {
  localStorage.setItem("loanapp_token", token);
  localStorage.setItem("loanapp_user", JSON.stringify(user));
}
function clearAuth() {
  localStorage.removeItem("loanapp_token");
  localStorage.removeItem("loanapp_user");
}
function isLoggedIn() {
  return !!getToken();
}
function isAdmin() {
  const u = getUser();
  return u && u.role === "admin";
}

// ============================================================
// Page Router
// ============================================================
function showPage(pageId) {
  document
    .querySelectorAll(".page")
    .forEach((p) => p.classList.remove("active"));
  const page = document.getElementById(`page-${pageId}`);
  if (page) {
    page.classList.add("active");
    window.scrollTo(0, 0);
  }
}

function navigate(pageId) {
  if (!isLoggedIn()) {
    if (["apply", "my-loans", "admin"].includes(pageId)) {
      showPage("login");
      showToast("Please log in to continue.", "warning");
      return;
    }
  }
  if (pageId === "admin" && !isAdmin()) {
    showToast("Admin access only.", "error");
    showPage("my-loans");
    return;
  }
  showPage(pageId);
  if (pageId === "my-loans") loadMyLoans();
  if (pageId === "admin") loadAdminDashboard();
  if (pageId === "apply") initLoanForm();
}

// ============================================================
// Toast Notifications
// ============================================================
function showToast(message, type = "info", duration = 3500) {
  const icons = { success: "✅", error: "❌", warning: "⚠️", info: "💬" };
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || "💬"}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(20px)";
    toast.style.transition = "all 0.3s";
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ============================================================
// Navbar
// ============================================================
function renderNavbar() {
  const navActionsEl = document.getElementById("nav-actions");
  const user = getUser();
  if (!navActionsEl) return;

  if (isLoggedIn() && user) {
    const initials = (user.firstName[0] + user.lastName[0]).toUpperCase();
    navActionsEl.innerHTML = `
      <div class="nav-user">
        <div class="nav-avatar">${initials}</div>
        <span>Hello, ${user.firstName}</span>
      </div>
      ${!isAdmin() ? `<button class="btn btn-primary btn-sm" onclick="navigate('apply')">Apply for Loan</button>` : ""}
      ${!isAdmin() ? `<button class="btn btn-ghost btn-sm" onclick="navigate('my-loans')">My Applications</button>` : ""}
      ${isAdmin() ? `<button class="btn btn-ghost btn-sm" onclick="navigate('admin')">Dashboard</button>` : ""}
      <button class="btn btn-ghost btn-sm" onclick="logout()">Sign Out</button>
    `;
  } else {
    navActionsEl.innerHTML = `
      <button class="btn btn-ghost btn-sm" onclick="showPage('login')">Sign In</button>
      <button class="btn btn-primary btn-sm" onclick="showPage('register')">Get Started</button>
    `;
  }
}

function logout() {
  clearAuth();
  renderNavbar();
  showPage("home");
  showToast("Signed out successfully.", "success");
}

// ============================================================
// Format helpers
// ============================================================
function formatCurrency(n) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(n);
}

function formatDate(d) {
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function purposeLabel(p) {
  const map = {
    personal: "Personal",
    business: "Business",
    education: "Education",
    medical: "Medical",
    home_improvement: "Home Improvement",
    debt_consolidation: "Debt Consolidation",
    other: "Other",
  };
  return map[p] || p;
}

function employmentLabel(e) {
  const map = {
    employed: "Employed",
    "self-employed": "Self-Employed",
    unemployed: "Unemployed",
    retired: "Retired",
    student: "Student",
  };
  return map[e] || e;
}
