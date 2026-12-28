const API = "/api";
let token = localStorage.getItem("carepoint_token");
let currentUser = JSON.parse(localStorage.getItem("carepoint_user") || "null");
let editingId = null;
let activeType = null;
const $ = id => document.getElementById(id);
const headers = () => ({ "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) });

async function api(path, options = {}) {
  const res = await fetch(API + path, { ...options, headers: { ...headers(), ...(options.headers || {}) } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}
function toast(message) {
  $("toast").textContent = message; $("toast").classList.add("show");
  setTimeout(() => $("toast").classList.remove("show"), 2600);
}
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}
function showApp() {
  $("loginScreen").classList.add("hidden"); $("appShell").classList.remove("hidden");
  const name = currentUser?.name || "Administrator";
  $("userName").textContent = name; $("welcomeName").textContent = name.split(" ")[0];
  $("todayDate").textContent = new Date().toLocaleDateString("en-US", { weekday:"short", month:"short", day:"numeric", year:"numeric" });
  loadOverview();
}
function showLogin() { $("appShell").classList.add("hidden"); $("loginScreen").classList.remove("hidden"); }
$("loginForm").addEventListener("submit", async e => {
  e.preventDefault(); $("loginError").textContent = "";
  try {
    const data = await api("/auth/login", { method:"POST", body:JSON.stringify({ email:$("email").value, password:$("password").value }) });
    token = data.token; currentUser = data.user;
    localStorage.setItem("carepoint_token", token); localStorage.setItem("carepoint_user", JSON.stringify(currentUser));
    showApp();
  } catch(err) { $("loginError").textContent = err.message; }
});
$("logoutBtn").addEventListener("click", () => {
  token = null; currentUser = null; localStorage.removeItem("carepoint_token"); localStorage.removeItem("carepoint_user"); showLogin();
});
document.querySelectorAll(".nav-link").forEach(btn => btn.addEventListener("click", () => navigate(btn.dataset.page)));
document.querySelectorAll("[data-go]").forEach(btn => btn.addEventListener("click", () => navigate(btn.dataset.go)));
function navigate(page) {
  document.querySelectorAll(".page").forEach(p => p.classList.add("hidden"));
  $(page + "Page").classList.remove("hidden");
  document.querySelectorAll(".nav-link").forEach(b => b.classList.toggle("active", b.dataset.page === page));
  $("pageTitle").textContent = page.charAt(0).toUpperCase() + page.slice(1);
  $("sidebar").classList.remove("open");
  if (page === "overview") loadOverview();
  if (page === "patients") loadPatients();
  if (page === "doctors") loadDoctors();
  if (page === "appointments") loadAppointments();
  if (page === "billing") loadBills();
  if (page === "departments") loadDepartments();
}
$("menuBtn").addEventListener("click", () => $("sidebar").classList.toggle("open"));

async function loadOverview() {
  try {
    const [patients, doctors, appointments, bills] = await Promise.all([
      api("/patients"), api("/doctors"), api("/appointments"), api("/billing")
    ]);
    $("statPatients").textContent = patients.length;
    $("statDoctors").textContent = doctors.length;
    $("statAppointments").textContent = appointments.length;
    const revenue = bills.filter(b => b.paymentStatus === "Paid").reduce((sum,b) => sum + Number(b.amount), 0);
    $("statRevenue").textContent = "৳" + revenue.toLocaleString("en-BD");
    $("recentAppointments").innerHTML = appointments.slice(0,5).map(a => `<tr><td><strong>${escapeHtml(a.patient?.name || "—")}</strong></td><td>${escapeHtml(a.doctor?.name || "—")}</td><td>${formatDate(a.date)}</td><td>${escapeHtml(a.time)}</td><td>${statusPill(a.status)}</td></tr>`).join("") || `<tr><td colspan="5" class="empty">No appointments yet.</td></tr>`;
  } catch(e) { toast(e.message); }
}
function formatDate(d) { return d ? new Date(d).toLocaleDateString() : "—"; }
function statusPill(s) { return `<span class="pill ${escapeHtml(s)}">${escapeHtml(s)}</span>`; }
function actionButtons(id, type) {
  return `<button class="action-btn" onclick="editRecord('${type}','${id}')">Edit</button><button class="action-btn danger" onclick="deleteRecord('${type}','${id}')">Delete</button>`;
}
async function loadPatients(query = "") {
  try {
    const list = await api("/patients" + (query ? "?q=" + encodeURIComponent(query) : ""));
    $("patientsTable").innerHTML = list.map(p => `<tr><td>${escapeHtml(p.patientId)}</td><td><strong>${escapeHtml(p.name)}</strong></td><td>${p.age} / ${escapeHtml(p.gender)}</td><td>${escapeHtml(p.phone)}</td><td>${escapeHtml(p.bloodGroup || "—")}</td><td>${actionButtons(p._id,"patient")}</td></tr>`).join("") || `<tr><td colspan="6" class="empty">No patient records found.</td></tr>`;
  } catch(e) { toast(e.message); }
}
$("patientSearch").addEventListener("input", e => loadPatients(e.target.value));
async function loadDoctors() {
  try {
    const list = await api("/doctors");
    $("doctorsTable").innerHTML = list.map(d => `<tr><td><strong>${escapeHtml(d.name)}</strong></td><td>${escapeHtml(d.specialty)}</td><td>${escapeHtml(d.department || "—")}</td><td>${escapeHtml(d.phone)}</td><td>${statusPill(d.availability)}</td><td>${actionButtons(d._id,"doctor")}</td></tr>`).join("") || `<tr><td colspan="6" class="empty">No doctors added yet.</td></tr>`;
  } catch(e) { toast(e.message); }
}
async function loadAppointments() {
  try {
    const list = await api("/appointments");
    $("appointmentsTable").innerHTML = list.map(a => `<tr><td><strong>${escapeHtml(a.patient?.name || "—")}</strong></td><td>${escapeHtml(a.doctor?.name || "—")}</td><td>${formatDate(a.date)}</td><td>${escapeHtml(a.time)}</td><td>${escapeHtml(a.reason || "—")}</td><td><select class="status-select" onchange="updateAppointmentStatus('${a._id}',this.value)"><option ${a.status==="Scheduled"?"selected":""}>Scheduled</option><option ${a.status==="Completed"?"selected":""}>Completed</option><option ${a.status==="Cancelled"?"selected":""}>Cancelled</option></select></td><td><button class="action-btn danger" onclick="deleteRecord('appointment','${a._id}')">Delete</button></td></tr>`).join("") || `<tr><td colspan="7" class="empty">No appointments yet.</td></tr>`;
  } catch(e) { toast(e.message); }
}
async function updateAppointmentStatus(id, status) {
  try { await api(`/appointments/${id}/status`, { method:"PATCH", body:JSON.stringify({status}) }); toast("Appointment updated"); } catch(e) { toast(e.message); }
}
async function loadBills() {
  try {
    const list = await api("/billing");
    $("billingTable").innerHTML = list.map(b => `<tr><td><strong>${escapeHtml(b.patient?.name || "—")}</strong></td><td>${escapeHtml(b.description)}</td><td>৳${Number(b.amount).toLocaleString("en-BD")}</td><td>${statusPill(b.paymentStatus)}</td><td>${formatDate(b.createdAt)}</td><td><button class="action-btn" onclick="toggleBill('${b._id}','${b.paymentStatus}')">${b.paymentStatus==="Paid"?"Mark unpaid":"Mark paid"}</button><button class="action-btn danger" onclick="deleteRecord('bill','${b._id}')">Delete</button></td></tr>`).join("") || `<tr><td colspan="6" class="empty">No bills created yet.</td></tr>`;
  } catch(e) { toast(e.message); }
}
async function toggleBill(id, status) {
  try { await api(`/billing/${id}/payment`, { method:"PATCH", body:JSON.stringify({paymentStatus:status==="Paid"?"Unpaid":"Paid"}) }); loadBills(); toast("Payment status updated"); } catch(e) { toast(e.message); }
}
async function loadDepartments() {
  try {
    const list = await api("/departments");
    $("departmentGrid").innerHTML = list.map(d => `<article class="department-card"><h3>✚ ${escapeHtml(d.name)}</h3><p>${escapeHtml(d.description || "No description added.")}</p><small class="muted">Department head: ${escapeHtml(d.headDoctor || "Not assigned")}</small><br>${actionButtons(d._id,"department")}</article>`).join("") || `<div class="panel muted">No departments created yet.</div>`;
  } catch(e) { toast(e.message); }
}
const fields = {
  patient: [
    ["name","Full name","text",true],["age","Age","number",true],["gender","Gender","select",true,["Male","Female","Other"]],
    ["phone","Phone number","tel",true],["email","Email","email"],["bloodGroup","Blood group","select",false,["A+","A-","B+","B-","AB+","AB-","O+","O-"]],
    ["address","Address","text"],["medicalNote","Medical note","textarea"]
  ],
  doctor: [
    ["name","Doctor name","text",true],["specialty","Specialty","text",true],["phone","Phone number","tel",true],
    ["email","Email","email"],["department","Department","text"],["availability","Availability","select",false,["Available","Unavailable","On leave"]]
  ],
  appointment: [
    ["patient","Patient","select",true,"patients"],["doctor","Doctor","select",true,"doctors"],["date","Appointment date","date",true],
    ["time","Appointment time","time",true],["reason","Reason","text"],["status","Status","select",false,["Scheduled","Completed","Cancelled"]]
  ],
  bill: [["patient","Patient","select",true,"patients"],["description","Description","text",true],["amount","Amount (BDT)","number",true],["paymentStatus","Payment status","select",false,["Unpaid","Paid","Partial"]]],
  department: [["name","Department name","text",true],["description","Description","textarea"],["headDoctor","Department head","text"]]
};
const endpoints = { patient:"patients", doctor:"doctors", appointment:"appointments", bill:"billing", department:"departments" };
function fieldMarkup(f) {
  const [name,label,type,required,options] = f;
  let control = "";
  if (type === "select") {
    const opts = Array.isArray(options) ? options : [];
    control = `<select name="${name}" ${required?"required":""}><option value="">Select ${label.toLowerCase()}</option>${opts.map(o => `<option value="${o}">${o}</option>`).join("")}</select>`;
  } else if (type === "textarea") control = `<textarea name="${name}" rows="3"></textarea>`;
  else control = `<input name="${name}" type="${type}" ${required?"required":""} ${type==="number"?'min="0"':""}/>`;
  return `<div class="field ${type==="textarea"?"full-field":""}"><label>${label}${required?" *":""}</label>${control}</div>`;
}
async function openForm(type, record = null) {
  activeType = type; editingId = record?._id || null;
  $("dialogTitle").textContent = (record ? "Edit " : "Add ") + type;
  $("formError").textContent = "";
  const spec = fields[type];
  $("formFields").innerHTML = spec.map(fieldMarkup).join("");
  if (type === "appointment" || type === "bill") {
    const collection = type === "appointment" ? "patients" : "patients";
    const patients = await api("/patients");
    const patientSelect = $("formFields").querySelector('[name="patient"]');
    patientSelect.innerHTML = `<option value="">Select patient</option>` + patients.map(p => `<option value="${p._id}">${escapeHtml(p.name)} (${escapeHtml(p.patientId)})</option>`).join("");
    if (type === "appointment") {
      const doctors = await api("/doctors");
      const doctorSelect = $("formFields").querySelector('[name="doctor"]');
      doctorSelect.innerHTML = `<option value="">Select doctor</option>` + doctors.map(d => `<option value="${d._id}">${escapeHtml(d.name)} — ${escapeHtml(d.specialty)}</option>`).join("");
    }
  }
  if (record) spec.forEach(([name]) => {
    const el = $("formFields").querySelector(`[name="${name}"]`);
    if (el && record[name] != null) el.value = name === "date" ? new Date(record[name]).toISOString().slice(0,10) : record[name];
  });
  if (type === "appointment" && record) {
    $("formFields").querySelector('[name="patient"]').value = record.patient?._id || record.patient || "";
    $("formFields").querySelector('[name="doctor"]').value = record.doctor?._id || record.doctor || "";
  }
  if (type === "bill" && record) $("formFields").querySelector('[name="patient"]').value = record.patient?._id || record.patient || "";
  $("recordDialog").showModal();
}
async function saveRecord(e) {
  e.preventDefault(); $("formError").textContent = "";
  const payload = Object.fromEntries(new FormData($("recordForm")).entries());
  if (payload.age) payload.age = Number(payload.age);
  if (payload.amount) payload.amount = Number(payload.amount);
  try {
    const path = `/${endpoints[activeType]}${editingId ? "/" + editingId : ""}`;
    await api(path, { method:editingId ? "PUT" : "POST", body:JSON.stringify(payload) });
    $("recordDialog").close(); toast(editingId ? "Record updated" : "Record created");
    const loaders = {patient:loadPatients,doctor:loadDoctors,appointment:loadAppointments,bill:loadBills,department:loadDepartments};
    await loaders[activeType](); loadOverview();
  } catch(err) { $("formError").textContent = err.message; }
}
$("recordForm").addEventListener("submit", saveRecord);
$("closeDialog").addEventListener("click", () => $("recordDialog").close());
$("cancelDialog").addEventListener("click", () => $("recordDialog").close());
$("addPatientBtn").addEventListener("click", () => openForm("patient"));
$("addDoctorBtn").addEventListener("click", () => openForm("doctor"));
$("addAppointmentBtn").addEventListener("click", () => openForm("appointment"));
$("addBillBtn").addEventListener("click", () => openForm("bill"));
$("addDepartmentBtn").addEventListener("click", () => openForm("department"));
window.editRecord = async (type,id) => {
  try {
    const list = await api("/" + endpoints[type]);
    const record = list.find(x => x._id === id);
    if (record) await openForm(type, record);
  } catch(e) { toast(e.message); }
};
window.deleteRecord = async (type,id) => {
  if (!confirm("Are you sure you want to delete this record?")) return;
  try {
    await api(`/${endpoints[type]}/${id}`, { method:"DELETE" });
    toast("Record deleted");
    const loaders = {patient:loadPatients,doctor:loadDoctors,appointment:loadAppointments,bill:loadBills,department:loadDepartments};
    await loaders[type](); loadOverview();
  } catch(e) { toast(e.message); }
};
if (token && currentUser) showApp(); else showLogin();
