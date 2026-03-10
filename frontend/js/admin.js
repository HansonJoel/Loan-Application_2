// ============================================================
// Admin Dashboard
// ============================================================

let adminFilter = { status: "all", startDate: "", endDate: "" };
let allLoans = [];
let currentLoanId = null;

async function loadAdminDashboard() {
  loadAdminLoans();
}

async function loadAdminLoans() {
  const tbody = document.getElementById("admin-loans-tbody");
  if (tbody)
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--text-muted)"><span class="loader" style="border-color:rgba(0,0,0,0.1);border-top-color:var(--gold)"></span></td></tr>`;

  try {
    const params = new URLSearchParams();
    if (adminFilter.status && adminFilter.status !== "all")
      params.set("status", adminFilter.status);
    if (adminFilter.startDate) params.set("startDate", adminFilter.startDate);
    if (adminFilter.endDate) params.set("endDate", adminFilter.endDate);

    const data = await api.get(`/loans?${params}`);
    allLoans = data.loans;
    renderAdminStats(data.stats, data.count);
    renderAdminTable(data.loans);
  } catch (err) {
    if (tbody)
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--danger)">${err.message}</td></tr>`;
    showToast(err.message, "error");
  }
}

function renderAdminStats(stats, total) {
  const map = { pending: 0, approved: 0, rejected: 0, totalAmount: 0 };
  stats.forEach((s) => {
    map[s._id] = s.count;
    map.totalAmount += s.totalAmount || 0;
  });

  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  set("stat-total", total);
  set("stat-pending", map.pending);
  set("stat-approved", map.approved);
  set("stat-rejected", map.rejected);
}

function renderAdminTable(loans) {
  const tbody = document.getElementById("admin-loans-tbody");
  const countEl = document.getElementById("admin-loans-count");
  if (countEl)
    countEl.textContent = `${loans.length} application${loans.length !== 1 ? "s" : ""}`;

  if (!loans.length) {
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">🔍</div><h4>No applications found</h4><p>Try adjusting your filters.</p></div></td></tr>`;
    return;
  }

  tbody.innerHTML = loans
    .map((loan) => {
      const name = loan.user
        ? `${loan.user.firstName} ${loan.user.lastName}`
        : `${loan.firstName} ${loan.lastName}`;
      const email = loan.user ? loan.user.email : loan.email;
      const initials = name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

      return `
      <tr onclick="viewAdminLoanDetail('${loan._id}')">
        <td>
          <div class="applicant-cell">
            <div class="applicant-avatar">${initials}</div>
            <div>
              <div class="applicant-name">${name}</div>
              <div class="applicant-email">${email}</div>
            </div>
          </div>
        </td>
        <td class="amount-cell">${formatCurrency(loan.loanAmount)}</td>
        <td>${purposeLabel(loan.loanPurpose)}</td>
        <td>${loan.loanDuration} mo.</td>
        <td>${formatDate(loan.createdAt)}</td>
        <td><span class="badge badge-${loan.status}">${loan.status}</span></td>
        <td onclick="event.stopPropagation()">
          <div style="display:flex;gap:6px">
            ${loan.status !== "approved" ? `<button class="btn btn-success btn-sm" onclick="updateStatus('${loan._id}', 'approved')">Approve</button>` : ""}
            ${loan.status !== "rejected" ? `<button class="btn btn-danger btn-sm" onclick="updateStatus('${loan._id}', 'rejected')">Reject</button>` : ""}
            ${loan.status !== "pending" ? `<button class="btn btn-ghost btn-sm" onclick="updateStatus('${loan._id}', 'pending')">Pend</button>` : ""}
          </div>
        </td>
      </tr>
    `;
    })
    .join("");
}

function filterByStatus(status, el) {
  adminFilter.status = status;
  document
    .querySelectorAll(".status-tab")
    .forEach((t) =>
      t.classList.remove("active", "all", "pending", "approved", "rejected"),
    );
  el.classList.add("active", status);
  loadAdminLoans();
}

function applyDateFilter() {
  adminFilter.startDate = document.getElementById("filter-start").value;
  adminFilter.endDate = document.getElementById("filter-end").value;
  loadAdminLoans();
}

function clearDateFilter() {
  document.getElementById("filter-start").value = "";
  document.getElementById("filter-end").value = "";
  adminFilter.startDate = "";
  adminFilter.endDate = "";
  loadAdminLoans();
}

// ============================================================
// Loan Detail Modal
// ============================================================
async function viewAdminLoanDetail(id) {
  try {
    const data = await api.get(`/loans/${id}`);
    currentLoanId = id;
    showLoanDetailModal(data.loan, true);
  } catch (err) {
    showToast(err.message, "error");
  }
}

function showLoanDetailModal(loan, isAdmin) {
  const modal = document.getElementById("loan-detail-modal");
  const body = document.getElementById("modal-loan-body");
  const footer = document.getElementById("modal-loan-footer");

  const name = `${loan.firstName} ${loan.lastName}`;

  body.innerHTML = `
    <div class="detail-section">
      <h4>Personal Information</h4>
      <div class="detail-grid">
        <div class="detail-item"><label>Full Name</label><div class="value">${name}</div></div>
        <div class="detail-item"><label>Email</label><div class="value">${loan.email}</div></div>
        <div class="detail-item"><label>Phone</label><div class="value">${loan.phone}</div></div>
        <div class="detail-item"><label>Date of Birth</label><div class="value">${loan.dateOfBirth}</div></div>
        <div class="detail-item"><label>National ID</label><div class="value">${loan.nationalId}</div></div>
        <div class="detail-item"><label>Location</label><div class="value">${loan.city}, ${loan.state}</div></div>
        <div class="detail-item" style="grid-column:span 2"><label>Address</label><div class="value">${loan.address}</div></div>
      </div>
    </div>

    <div class="detail-section">
      <h4>Employment Details</h4>
      <div class="detail-grid">
        <div class="detail-item"><label>Employment Status</label><div class="value">${employmentLabel(loan.employmentStatus)}</div></div>
        <div class="detail-item"><label>Monthly Income</label><div class="value">${formatCurrency(loan.monthlyIncome)}</div></div>
        ${loan.employerName ? `<div class="detail-item"><label>Employer</label><div class="value">${loan.employerName}</div></div>` : ""}
        ${loan.jobTitle ? `<div class="detail-item"><label>Job Title</label><div class="value">${loan.jobTitle}</div></div>` : ""}
        ${loan.employmentYears ? `<div class="detail-item"><label>Years Employed</label><div class="value">${loan.employmentYears} years</div></div>` : ""}
      </div>
    </div>

    <div class="detail-section">
      <h4>Loan Request</h4>
      <div class="detail-grid">
        <div class="detail-item"><label>Amount Requested</label><div class="value" style="font-size:1.1rem;font-weight:700;color:var(--navy)">${formatCurrency(loan.loanAmount)}</div></div>
        <div class="detail-item"><label>Purpose</label><div class="value">${purposeLabel(loan.loanPurpose)}</div></div>
        <div class="detail-item"><label>Duration</label><div class="value">${loan.loanDuration} months</div></div>
        <div class="detail-item"><label>Applied On</label><div class="value">${formatDate(loan.createdAt)}</div></div>
        ${loan.collateral ? `<div class="detail-item"><label>Collateral</label><div class="value">${loan.collateral}</div></div>` : ""}
      </div>
      ${loan.additionalNotes ? `<div style="margin-top:14px"><label>Additional Notes</label><div class="value" style="margin-top:4px;padding:12px;background:#faf9f6;border-radius:8px;font-size:0.88rem">${loan.additionalNotes}</div></div>` : ""}
    </div>

    <div class="detail-section">
      <h4>Application Status</h4>
      <div class="detail-grid">
        <div class="detail-item"><label>Current Status</label><div class="value"><span class="badge badge-${loan.status}">${loan.status}</span></div></div>
        ${loan.reviewedAt ? `<div class="detail-item"><label>Reviewed On</label><div class="value">${formatDate(loan.reviewedAt)}</div></div>` : ""}
        ${loan.adminNote ? `<div class="detail-item" style="grid-column:span 2"><label>Admin Note</label><div class="value" style="padding:10px;background:#faf9f6;border-radius:8px">${loan.adminNote}</div></div>` : ""}
      </div>
    </div>

    ${
      isAdmin
        ? `
      <div class="detail-section">
        <h4>Admin Action</h4>
        <div class="form-group">
          <label>Note / Reason (optional)</label>
          <textarea id="modal-admin-note" placeholder="Add a note or reason for your decision..." rows="3">${loan.adminNote || ""}</textarea>
        </div>
      </div>
    `
        : ""
    }
  `;

  if (isAdmin) {
    footer.innerHTML = `
      <button class="btn btn-ghost" onclick="closeModal('loan-detail-modal')">Cancel</button>
      <button class="btn btn-danger" onclick="updateStatusFromModal('rejected')">Reject</button>
      <button class="btn" style="background:rgba(243,156,18,0.12);color:var(--warning);border:1px solid rgba(243,156,18,0.25)" onclick="updateStatusFromModal('pending')">Set Pending</button>
      <button class="btn btn-success" onclick="updateStatusFromModal('approved')">Approve</button>
    `;
  } else {
    footer.innerHTML = `<button class="btn btn-primary" onclick="closeModal('loan-detail-modal')">Close</button>`;
  }

  document.getElementById("modal-loan-title").textContent =
    `Loan Application — ${name}`;
  openModal("loan-detail-modal");
}

async function updateStatusFromModal(status) {
  const note = document.getElementById("modal-admin-note")?.value || "";
  await updateStatus(currentLoanId, status, note);
  closeModal("loan-detail-modal");
}

async function updateStatus(id, status, adminNote = "") {
  try {
    await api.patch(`/loans/${id}/status`, { status, adminNote });
    showToast(`Application ${status} successfully.`, "success");
    loadAdminLoans();
  } catch (err) {
    showToast(err.message, "error");
  }
}

// ============================================================
// Modal helpers
// ============================================================
function openModal(id) {
  document.getElementById(id).classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeModal(id) {
  document.getElementById(id).classList.remove("open");
  document.body.style.overflow = "";
}
