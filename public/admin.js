const ADMIN_TOKEN_KEY = "vbdf_admin_token";

const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");
const adminLoginForm = document.getElementById("adminLoginForm");
const loginFeedback = document.getElementById("loginFeedback");
const dashboardFeedback = document.getElementById("dashboardFeedback");
const contactCount = document.getElementById("contactCount");
const newsletterCount = document.getElementById("newsletterCount");
const contactsTableBody = document.getElementById("contactsTableBody");
const newsletterTableBody = document.getElementById("newsletterTableBody");
const logoutBtn = document.getElementById("logoutBtn");
const tabButtons = document.querySelectorAll(".tab-btn");
const contactsPanel = document.getElementById("contactsPanel");
const newsletterPanel = document.getElementById("newsletterPanel");

function setFeedback(element, message, type) {
  if (!element) return;
  element.textContent = message;
  element.className = "form-feedback";
  if (type) {
    element.classList.add(type);
  }
}

function getToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY) || "";
}

function setToken(token) {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
}

function clearToken() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
}

function toggleDashboard(isAuthenticated) {
  loginSection.classList.toggle("hidden", isAuthenticated);
  dashboardSection.classList.toggle("hidden", !isAuthenticated);
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

function renderContacts(items) {
  contactsTableBody.innerHTML = "";

  if (!items.length) {
    contactsTableBody.innerHTML =
      '<tr class="empty-row"><td colspan="6">No contact requests yet.</td></tr>';
    return;
  }

  items.forEach((item) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${item.name}</td>
      <td>${item.email}</td>
      <td>${item.organization || "—"}</td>
      <td>${item.subject || "—"}</td>
      <td>${item.message}</td>
      <td>${formatDate(item.createdAt)}</td>
    `;
    contactsTableBody.appendChild(row);
  });
}

function renderNewsletter(items) {
  newsletterTableBody.innerHTML = "";

  if (!items.length) {
    newsletterTableBody.innerHTML =
      '<tr class="empty-row"><td colspan="2">No newsletter subscribers yet.</td></tr>';
    return;
  }

  items.forEach((item) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${item.email}</td>
      <td>${formatDate(item.createdAt)}</td>
    `;
    newsletterTableBody.appendChild(row);
  });
}

async function fetchAdminData() {
  const token = getToken();

  if (!token) {
    toggleDashboard(false);
    return;
  }

  try {
    const [contactsResponse, newsletterResponse] = await Promise.all([
      fetch("/api/admin/contacts", {
        headers: { Authorization: `Bearer ${token}` },
      }),
      fetch("/api/admin/newsletter", {
        headers: { Authorization: `Bearer ${token}` },
      }),
    ]);

    const contactsResult = await contactsResponse.json();
    const newsletterResult = await newsletterResponse.json();

    if (!contactsResponse.ok) {
      throw new Error(contactsResult.message || "Unable to load contact data.");
    }

    if (!newsletterResponse.ok) {
      throw new Error(
        newsletterResult.message || "Unable to load newsletter data.",
      );
    }

    contactCount.textContent = String(contactsResult.total || 0);
    newsletterCount.textContent = String(newsletterResult.total || 0);
    renderContacts(contactsResult.items || []);
    renderNewsletter(newsletterResult.items || []);
    setFeedback(dashboardFeedback, "", "");
    toggleDashboard(true);
  } catch (error) {
    clearToken();
    toggleDashboard(false);
    setFeedback(
      loginFeedback,
      error.message || "Session expired. Please log in again.",
      "error",
    );
  }
}

if (adminLoginForm) {
  adminLoginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const payload = Object.fromEntries(new FormData(adminLoginForm).entries());
    setFeedback(loginFeedback, "", "");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Login failed.");
      }

      setToken(result.token);
      adminLoginForm.reset();
      await fetchAdminData();
    } catch (error) {
      setFeedback(
        loginFeedback,
        error.message || "Unable to log in right now.",
        "error",
      );
    }
  });
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    clearToken();
    toggleDashboard(false);
  });
}

tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    tabButtons.forEach((tab) => tab.classList.remove("active"));
    button.classList.add("active");

    const tab = button.dataset.tab;
    const showContacts = tab === "contacts";
    contactsPanel.classList.toggle("hidden", !showContacts);
    newsletterPanel.classList.toggle("hidden", showContacts);
  });
});

fetchAdminData();
