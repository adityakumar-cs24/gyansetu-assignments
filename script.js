// script.js
// Employee Management System — application logic
// Sections:
//   1. Database layer (wraps localStorage so the rest of the app
//      never touches storage directly — swap this out for a real
//      backend/API later without changing anything below it)
//   2. State + DOM references
//   3. Rendering
//   4. Form handling (Create + Update)
//   5. Table actions (Edit + Delete)
//   6. Search & filter
//   7. Init

/* ------------------------------------------------------------------ */
/* 1. DATABASE LAYER                                                   */
/* ------------------------------------------------------------------ */
const db = {
  STORAGE_KEY: "ems_employees",

  getAll() {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {
        console.error("Corrupt data in storage, resetting.", e);
      }
    }
    // First run: seed from data/employees.js, then persist it
    const seed = typeof employeeSeedData !== "undefined" ? employeeSeedData : [];
    this.saveAll(seed);
    return seed;
  },

  saveAll(employees) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(employees));
  },

  add(employee) {
    const employees = this.getAll();
    const nextId = employees.length
      ? Math.max(...employees.map((e) => e.id)) + 1
      : 1;
    const newEmployee = { ...employee, id: nextId };
    employees.push(newEmployee);
    this.saveAll(employees);
    return newEmployee;
  },

  update(id, updatedFields) {
    const employees = this.getAll();
    const index = employees.findIndex((e) => e.id === id);
    if (index === -1) return null;
    employees[index] = { ...employees[index], ...updatedFields };
    this.saveAll(employees);
    return employees[index];
  },

  remove(id) {
    const employees = this.getAll().filter((e) => e.id !== id);
    this.saveAll(employees);
  }
};

/* ------------------------------------------------------------------ */
/* 2. STATE + DOM REFERENCES                                          */
/* ------------------------------------------------------------------ */
let editingId = null; // null = "add" mode, otherwise the id being edited

const form = document.getElementById("employee-form");
const idInput = document.getElementById("employee-id");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const departmentInput = document.getElementById("department");
const positionInput = document.getElementById("position");
const salaryInput = document.getElementById("salary");
const submitBtn = document.getElementById("submit-btn");

const tableBody = document.getElementById("employee-table-body");
const emptyState = document.getElementById("empty-state");
const resultCount = document.getElementById("result-count");

const searchNameInput = document.getElementById("search-name");
const filterDepartmentSelect = document.getElementById("filter-department");
const clearFiltersBtn = document.getElementById("clear-filters");

/* ------------------------------------------------------------------ */
/* 3. RENDERING                                                        */
/* ------------------------------------------------------------------ */
function formatSalary(amount) {
  return Number(amount).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  });
}

function renderTable() {
  const employees = db.getAll();
  const nameQuery = searchNameInput.value.trim().toLowerCase();
  const deptQuery = filterDepartmentSelect.value;

  const filtered = employees.filter((emp) => {
    const matchesName = emp.name.toLowerCase().includes(nameQuery);
    const matchesDept = deptQuery === "" || emp.department === deptQuery;
    return matchesName && matchesDept;
  });

  tableBody.innerHTML = "";

  filtered.forEach((emp) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${emp.id}</td>
      <td>${escapeHtml(emp.name)}</td>
      <td>${escapeHtml(emp.email)}</td>
      <td>${escapeHtml(emp.department)}</td>
      <td>${escapeHtml(emp.position)}</td>
      <td>${formatSalary(emp.salary)}</td>
      <td class="actions-cell">
        <button class="btn btn-small btn-edit" data-action="edit" data-id="${emp.id}">Edit</button>
        <button class="btn btn-small btn-delete" data-action="delete" data-id="${emp.id}">Delete</button>
      </td>
    `;
    tableBody.appendChild(row);
  });

  emptyState.hidden = filtered.length !== 0;
  resultCount.textContent = filtered.length;

  populateDepartmentFilter(employees);
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// Builds the "Filter by department" dropdown from whatever departments
// actually exist in the data, instead of a hardcoded list.
function populateDepartmentFilter(employees) {
  const currentValue = filterDepartmentSelect.value;
  const departments = [...new Set(employees.map((e) => e.department))].sort();

  filterDepartmentSelect.innerHTML = `<option value="">All departments</option>`;
  departments.forEach((dept) => {
    const option = document.createElement("option");
    option.value = dept;
    option.textContent = dept;
    filterDepartmentSelect.appendChild(option);
  });

  if (departments.includes(currentValue)) {
    filterDepartmentSelect.value = currentValue;
  }
}

/* ------------------------------------------------------------------ */
/* 4. FORM HANDLING (Create + Update)                                  */
/* ------------------------------------------------------------------ */
function getFieldError(input) {
  if (input.validity.valueMissing) return "This field is required.";
  if (input.validity.typeMismatch && input.type === "email") return "Enter a valid email address.";
  if (input.validity.tooShort) return `Minimum ${input.minLength} characters.`;
  if (input.validity.rangeUnderflow) return "Value must be greater than 0.";
  return "";
}

function validateForm() {
  let isValid = true;
  [nameInput, emailInput, departmentInput, positionInput, salaryInput].forEach((input) => {
    input.dataset.touched = "true";
    const errorEl = form.querySelector(`.error-msg[data-for="${input.id}"]`);
    const message = getFieldError(input);
    errorEl.textContent = message;
    if (message) isValid = false;
  });
  return isValid;
}

function resetFormState() {
  editingId = null;
  idInput.value = "";
  submitBtn.textContent = "Add Employee";
  form.querySelectorAll(".error-msg").forEach((el) => (el.textContent = ""));
  form.querySelectorAll("[data-touched]").forEach((el) => el.removeAttribute("data-touched"));
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  if (!validateForm()) return;

  const employeeData = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    department: departmentInput.value,
    position: positionInput.value.trim(),
    salary: parseFloat(salaryInput.value)
  };

  if (editingId === null) {
    db.add(employeeData);
  } else {
    db.update(editingId, employeeData);
  }

  form.reset();
  resetFormState();
  renderTable();
});

form.addEventListener("reset", () => {
  resetFormState();
});

/* ------------------------------------------------------------------ */
/* 5. TABLE ACTIONS (Edit + Delete)                                    */
/* ------------------------------------------------------------------ */
tableBody.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;

  const id = Number(btn.dataset.id);

  if (btn.dataset.action === "delete") {
    const confirmed = confirm("Delete this employee record? This cannot be undone.");
    if (confirmed) {
      db.remove(id);
      renderTable();
    }
  }

  if (btn.dataset.action === "edit") {
    const employee = db.getAll().find((emp) => emp.id === id);
    if (!employee) return;

    editingId = id;
    idInput.value = employee.id;
    nameInput.value = employee.name;
    emailInput.value = employee.email;
    departmentInput.value = employee.department;
    positionInput.value = employee.position;
    salaryInput.value = employee.salary;

    submitBtn.textContent = "Update Employee";
    document.getElementById("register").scrollIntoView({ behavior: "smooth" });
  }
});

/* ------------------------------------------------------------------ */
/* 6. SEARCH & FILTER                                                  */
/* ------------------------------------------------------------------ */
searchNameInput.addEventListener("input", renderTable);
filterDepartmentSelect.addEventListener("change", renderTable);

clearFiltersBtn.addEventListener("click", () => {
  searchNameInput.value = "";
  filterDepartmentSelect.value = "";
  renderTable();
});

/* ------------------------------------------------------------------ */
/* 7. INIT                                                             */
/* ------------------------------------------------------------------ */
document.getElementById("year").textContent = new Date().getFullYear();
renderTable();