// ============================================================
// Loan Application Form (Multi-Step)
// ============================================================

let currentStep = 1;
const TOTAL_STEPS = 3;

function initLoanForm() {
  const user = getUser();
  if (user) {
    // Pre-fill personal info
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el && val) el.value = val;
    };
    setVal("loan-firstname", user.firstName);
    setVal("loan-lastname", user.lastName);
    setVal("loan-email", user.email);
  }
  currentStep = 1;
  updateFormStep();
}

function updateFormStep() {
  document.querySelectorAll(".form-step").forEach((s, i) => {
    s.classList.toggle("active", i + 1 === currentStep);
  });

  document.querySelectorAll(".progress-step").forEach((s, i) => {
    s.classList.remove("active", "done");
    if (i + 1 < currentStep) s.classList.add("done");
    if (i + 1 === currentStep) s.classList.add("active");
  });

  document.querySelectorAll(".step-line").forEach((l, i) => {
    l.classList.toggle("done", i + 1 < currentStep);
  });

  document
    .getElementById("loan-prev-btn")
    .classList.toggle("hidden", currentStep === 1);
  document
    .getElementById("loan-next-btn")
    .classList.toggle("hidden", currentStep === TOTAL_STEPS);
  document
    .getElementById("loan-submit-btn")
    .classList.toggle("hidden", currentStep !== TOTAL_STEPS);
}

function loanStepNext() {
  if (!validateStep(currentStep)) return;
  if (currentStep < TOTAL_STEPS) {
    currentStep++;
    updateFormStep();
    document
      .querySelector(".form-card")
      .scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function loanStepPrev() {
  if (currentStep > 1) {
    currentStep--;
    updateFormStep();
  }
}

function validateStep(step) {
  const stepEl = document.querySelectorAll(".form-step")[step - 1];
  const required = stepEl.querySelectorAll("[required]");
  let valid = true;

  required.forEach((field) => {
    field.style.borderColor = "";
    if (!field.value.trim()) {
      field.style.borderColor = "var(--danger)";
      field.focus();
      if (valid) showToast("Please fill in all required fields.", "error");
      valid = false;
    }
  });

  return valid;
}

async function submitLoanForm(e) {
  e.preventDefault();
  if (!validateStep(3)) return;

  const btn = document.getElementById("loan-submit-btn");
  btn.disabled = true;
  btn.innerHTML = '<span class="loader"></span> Submitting...';

  const getValue = (id) => {
    const el = document.getElementById(id);
    return el ? el.value : "";
  };

  const payload = {
    // Personal
    firstName: getValue("loan-firstname"),
    lastName: getValue("loan-lastname"),
    email: getValue("loan-email"),
    phone: getValue("loan-phone"),
    dateOfBirth: getValue("loan-dob"),
    nationalId: getValue("loan-national-id"),
    address: getValue("loan-address"),
    city: getValue("loan-city"),
    state: getValue("loan-state"),

    // Employment
    employmentStatus: getValue("loan-employment-status"),
    employerName: getValue("loan-employer"),
    jobTitle: getValue("loan-job-title"),
    monthlyIncome: Number(getValue("loan-income")),
    employmentYears: Number(getValue("loan-emp-years")),

    // Loan
    loanAmount: Number(getValue("loan-amount")),
    loanPurpose: getValue("loan-purpose"),
    loanDuration: Number(getValue("loan-duration")),
    collateral: getValue("loan-collateral"),
    additionalNotes: getValue("loan-notes"),
  };

  try {
    await api.post("/loans", payload);
    showToast(
      "Application submitted successfully! We will review it shortly.",
      "success",
    );
    document.getElementById("loan-application-form").reset();
    navigate("my-loans");
  } catch (err) {
    showToast(err.message, "error");
  } finally {
    btn.disabled = false;
    btn.innerHTML = "Submit Application";
    currentStep = 1;
    updateFormStep();
  }
}

// ============================================================
// My Loans Page
// ============================================================
async function loadMyLoans() {
  const container = document.getElementById("my-loans-list");
  container.innerHTML = `<div class="empty-state"><div class="loader" style="margin:0 auto"></div></div>`;

  try {
    const data = await api.get("/loans/my");
    renderMyLoans(data.loans);
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div><h4>Error loading applications</h4><p>${err.message}</p></div>`;
  }
}

function renderMyLoans(loans) {
  const container = document.getElementById("my-loans-list");
  if (!loans.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📋</div>
        <h4>No applications yet</h4>
        <p>You haven't submitted any loan applications yet.</p>
        <button class="btn btn-primary mt-4" onclick="navigate('apply')">Apply Now</button>
      </div>`;
    return;
  }

  container.innerHTML = loans
    .map(
      (loan) => `
    <div class="loan-card" onclick="viewMyLoanDetail('${loan._id}')">
      <div class="loan-card-info">
        <h4>${purposeLabel(loan.loanPurpose)} Loan — ${formatCurrency(loan.loanAmount)}</h4>
        <div class="loan-card-meta">
          <span class="loan-meta-item">🗓️ ${formatDate(loan.createdAt)}</span>
          <span class="loan-meta-item">⏱️ ${loan.loanDuration} months</span>
          <span class="loan-meta-item">💰 Monthly income: ${formatCurrency(loan.monthlyIncome)}</span>
        </div>
      </div>
      <div>
        <span class="badge badge-${loan.status}">${loan.status}</span>
      </div>
    </div>
  `,
    )
    .join("");
}

async function viewMyLoanDetail(id) {
  try {
    const data = await api.get(`/loans/my/${id}`);
    showLoanDetailModal(data.loan, false);
  } catch (err) {
    showToast(err.message, "error");
  }
}
