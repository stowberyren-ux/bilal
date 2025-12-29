// Global Variables
let hilalData = [];
let currentEditId = null;

// DOM Elements
const tableBody = document.getElementById("tableBody");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const addDataBtn = document.getElementById("addDataBtn");
const dataModal = document.getElementById("dataModal");
const closeModalBtns = document.querySelectorAll(".modal-close");
const hilalForm = document.getElementById("hilalForm");
const calculateBtn = document.getElementById("calculateBtn");
const resultBox = document.getElementById("resultBox");
const positiveCount = document.getElementById("positiveCount");
const negativeCount = document.getElementById("negativeCount");
const calculateCount = document.getElementById("calculateCount");
const totalCount = document.getElementById("totalCount");

// Initialize Application
function initApp() {
  // Load initial data with calculated status
  hilalData = initialHilalData.map((item) => ({
    ...item,
    status: calculateStatus(item.elongasi, item.depresi),
  }));

  // Render table
  renderTable();

  // Update statistics
  updateStatistics();

  // Setup event listeners
  setupEventListeners();
}

// Render Table
function renderTable(filteredData = null) {
  const dataToRender = filteredData || hilalData;

  tableBody.innerHTML = "";

  if (dataToRender.length === 0) {
    tableBody.innerHTML = `
            <tr>
                <td colspan="11" style="text-align: center; padding: 40px; color: var(--gray);">
                    <i class="fas fa-search" style="font-size: 48px; margin-bottom: 16px; opacity: 0.5;"></i>
                    <p>Tidak ada data yang ditemukan</p>
                </td>
            </tr>
        `;
    return;
  }

  dataToRender.forEach((item, index) => {
    const row = document.createElement("tr");

    row.innerHTML = `
            <td>${index + 1}</td>
            <td>${item.awalBulan}</td>
            <td>${item.tahun}</td>
            <td>${formatDate(item.tanggalPengamatan)}</td>
            <td>${
              item.jamTerlihat ? item.jamTerlihat.substring(0, 5) : "-"
            }</td>
            <td>${item.lokasi}</td>
            <td>${formatNumber(item.tinggiHilal)}</td>
            <td>${formatNumber(item.elongasi)}</td>
            <td>${formatNumber(item.depresi)}</td>
            <td>
                <span class="status-badge status-${item.status.status}">
                    <i class="fas ${item.status.icon}"></i> ${item.status.text}
                </span>
            </td>
            <td>
                <div class="actions">
                    <button class="btn-action btn-edit" onclick="editData(${
                      item.id
                    })">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-action btn-delete" onclick="deleteData(${
                      item.id
                    })">
                        <i class="fas fa-trash"></i> Hapus
                    </button>
                </div>
            </td>
        `;

    tableBody.appendChild(row);
  });
}

// Update Statistics
function updateStatistics() {
  const positive = hilalData.filter(
    (item) => item.status.status === "positive"
  ).length;
  const negative = hilalData.filter(
    (item) => item.status.status === "negative"
  ).length;
  const calculate = hilalData.filter(
    (item) => item.status.status === "calculate"
  ).length;
  const total = hilalData.length;

  positiveCount.textContent = positive;
  negativeCount.textContent = negative;
  calculateCount.textContent = calculate;
  totalCount.textContent = total;
}

// Filter Data
function filterData() {
  const searchTerm = searchInput.value.toLowerCase();
  const statusValue = statusFilter.value;

  let filtered = hilalData;

  // Filter by search term
  if (searchTerm) {
    filtered = filtered.filter(
      (item) =>
        item.lokasi.toLowerCase().includes(searchTerm) ||
        item.awalBulan.toLowerCase().includes(searchTerm)
    );
  }

  // Filter by status
  if (statusValue !== "all") {
    filtered = filtered.filter((item) => item.status.status === statusValue);
  }

  renderTable(filtered);
}

// Add New Data
function addNewData() {
  currentEditId = null;
  clearForm();
  dataModal.classList.add("active");
}

// Edit Data
function editData(id) {
  const item = hilalData.find((item) => item.id === id);
  if (!item) return;

  currentEditId = id;

  // Fill form
  document.getElementById("awalBulan").value = item.awalBulan;
  document.getElementById("tahun").value = item.tahun;
  document.getElementById("tanggal").value = item.tanggalPengamatan;
  document.getElementById("jam").value = item.jamTerlihat || "";
  document.getElementById("lokasi").value = item.lokasi;
  document.getElementById("tinggi").value = item.tinggiHilal;
  document.getElementById("elongasi").value = item.elongasi;
  document.getElementById("depresi").value = item.depresi;
  document.getElementById("lt").value = item.lt;
  document.getElementById("bt").value = item.bt;

  dataModal.classList.add("active");
}

// Delete Data
function deleteData(id) {
  if (confirm("Apakah Anda yakin ingin menghapus data ini?")) {
    hilalData = hilalData.filter((item) => item.id !== id);
    renderTable();
    updateStatistics();
    showNotification("Data berhasil dihapus!", "success");
  }
}

// Save Data
function saveData(e) {
  e.preventDefault();

  const formData = {
    awalBulan: document.getElementById("awalBulan").value.trim(),
    tahun: parseInt(document.getElementById("tahun").value),
    tanggalPengamatan: document.getElementById("tanggal").value,
    jamTerlihat: document.getElementById("jam").value || null,
    lokasi: document.getElementById("lokasi").value.trim(),
    tinggiHilal: parseFloat(document.getElementById("tinggi").value),
    elongasi: parseFloat(document.getElementById("elongasi").value),
    depresi: parseFloat(document.getElementById("depresi").value),
    lt: parseFloat(document.getElementById("lt").value),
    bt: parseFloat(document.getElementById("bt").value),
  };

  // Validation
  if (
    !formData.awalBulan ||
    !formData.tanggalPengamatan ||
    !formData.lokasi ||
    isNaN(formData.tinggiHilal) ||
    isNaN(formData.elongasi) ||
    isNaN(formData.depresi)
  ) {
    showNotification("Harap isi semua field yang diperlukan!", "error");
    return;
  }

  if (currentEditId) {
    // Update existing data
    const index = hilalData.findIndex((item) => item.id === currentEditId);
    if (index !== -1) {
      hilalData[index] = {
        ...hilalData[index],
        ...formData,
        status: calculateStatus(formData.elongasi, formData.depresi),
      };
      showNotification("Data berhasil diperbarui!", "success");
    }
  } else {
    // Add new data
    const newId =
      hilalData.length > 0
        ? Math.max(...hilalData.map((item) => item.id)) + 1
        : 1;
    const newData = {
      id: newId,
      ...formData,
      status: calculateStatus(formData.elongasi, formData.depresi),
    };
    hilalData.push(newData);
    showNotification("Data berhasil ditambahkan!", "success");
  }

  // Close modal and refresh
  dataModal.classList.remove("active");
  renderTable();
  updateStatistics();
}

// Clear Form
function clearForm() {
  document.getElementById("awalBulan").value = "";
  document.getElementById("tahun").value = "";
  document.getElementById("tanggal").value = "";
  document.getElementById("jam").value = "";
  document.getElementById("lokasi").value = "";
  document.getElementById("tinggi").value = "";
  document.getElementById("elongasi").value = "";
  document.getElementById("depresi").value = "";
  document.getElementById("lt").value = "";
  document.getElementById("bt").value = "";
}

// Calculate Status
function calculateStatusFromInputs() {
  const elongasi = parseFloat(document.getElementById("elongasiInput").value);
  const depresi = parseFloat(document.getElementById("depresiInput").value);

  if (isNaN(elongasi) || isNaN(depresi)) {
    showNotification("Harap masukkan nilai elongasi dan depresi!", "error");
    return;
  }

  const result = calculateStatus(elongasi, depresi);

  let resultHTML = "";

  switch (result.status) {
    case "positive":
      resultHTML = `
                <div class="result-content">
                    <i class="fas ${
                      result.icon
                    } result-positive" style="font-size: 48px;"></i>
                    <h3 class="result-positive">HILAL TERLIHAT (POSITIF)</h3>
                    <p>${result.description}</p>
                    <div class="result-details">
                        <p><strong>Elongasi:</strong> ${formatNumber(
                          elongasi
                        )}°</p>
                        <p><strong>Depresi:</strong> ${formatNumber(
                          depresi
                        )}°</p>
                    </div>
                </div>
            `;
      break;
    case "negative":
      resultHTML = `
                <div class="result-content">
                    <i class="fas ${
                      result.icon
                    } result-negative" style="font-size: 48px;"></i>
                    <h3 class="result-negative">HILAL TIDAK TERLIHAT (NEGATIF)</h3>
                    <p>${result.description}</p>
                    <div class="result-details">
                        <p><strong>Elongasi:</strong> ${formatNumber(
                          elongasi
                        )}°</p>
                        <p><strong>Depresi:</strong> ${formatNumber(
                          depresi
                        )}°</p>
                    </div>
                </div>
            `;
      break;
    case "calculate":
      resultHTML = `
                <div class="result-content">
                    <i class="fas ${
                      result.icon
                    } result-calculate" style="font-size: 48px;"></i>
                    <h3 class="result-calculate">PERLU PERHITUNGAN LANJUTAN</h3>
                    <p>${result.description}</p>
                    <div class="result-details">
                        <p><strong>Elongasi:</strong> ${formatNumber(
                          elongasi
                        )}°</p>
                        <p><strong>Depresi:</strong> ${formatNumber(
                          depresi
                        )}°</p>
                        <p class="calculate-note">
                            <i class="fas fa-info-circle"></i> Kondisi ini memerlukan perhitungan jarak pandang yang sesuai
                        </p>
                    </div>
                </div>
            `;
      break;
  }

  resultBox.innerHTML = resultHTML;
}

// Show Notification
function showNotification(message, type) {
  // Remove existing notification
  const existingNotification = document.querySelector(".notification");
  if (existingNotification) {
    existingNotification.remove();
  }

  // Create new notification
  const notification = document.createElement("div");
  notification.className = `notification notification-${type}`;
  notification.innerHTML = `
        <i class="fas ${
          type === "success" ? "fa-check-circle" : "fa-exclamation-circle"
        }"></i>
        <span>${message}</span>
    `;

  // Add styles
  notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        background: ${type === "success" ? "var(--success)" : "var(--danger)"};
        color: white;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 12px;
        box-shadow: var(--shadow);
        z-index: 1001;
        animation: slideIn 0.3s ease;
    `;

  document.body.appendChild(notification);

  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.animation = "slideOut 0.3s ease";
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Add CSS for notification animations
const style = document.createElement("style");
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Setup Event Listeners
function setupEventListeners() {
  // Search and filter
  searchInput.addEventListener("input", filterData);
  statusFilter.addEventListener("change", filterData);

  // Modal
  addDataBtn.addEventListener("click", addNewData);
  closeModalBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      dataModal.classList.remove("active");
    });
  });

  // Close modal when clicking outside
  dataModal.addEventListener("click", (e) => {
    if (e.target === dataModal) {
      dataModal.classList.remove("active");
    }
  });

  // Form submission
  hilalForm.addEventListener("submit", saveData);

  // Calculator
  calculateBtn.addEventListener("click", calculateStatusFromInputs);

  // Allow Enter key in calculator
  document.getElementById("elongasiInput").addEventListener("keypress", (e) => {
    if (e.key === "Enter") calculateStatusFromInputs();
  });

  document.getElementById("depresiInput").addEventListener("keypress", (e) => {
    if (e.key === "Enter") calculateStatusFromInputs();
  });
}

// Initialize the application when DOM is loaded
document.addEventListener("DOMContentLoaded", initApp);

// Make functions available globally for onclick attributes
window.editData = editData;
window.deleteData = deleteData;