const STORAGE_KEY = 'rkhealth_state_v1';
const PASSCODE = 'rkhealth';

const defaultState = {
  appointments: [
    {
      id: 1,
      patientName: 'Aisha Khan',
      doctorName: 'Dr. Nair',
      date: '2026-07-15',
      time: '10:30',
      title: 'Cardiology checkup',
      notes: 'Review blood pressure and medication adjustment.',
      status: 'scheduled',
      createdAt: '2026-07-10'
    }
  ],
  medications: [
    {
      id: 1,
      medicineName: 'Metformin',
      dosage: '500mg',
      timing: 'After breakfast',
      phoneNumber: '+919999999999',
      notes: 'Take with water',
      status: 'pending'
    }
  ],
  summaries: [],
  lastUpdated: new Date().toISOString()
};

let state = loadState();

const elements = {
  lockScreen: document.getElementById('lockScreen'),
  appShell: document.getElementById('appShell'),
  passcodeInput: document.getElementById('passcodeInput'),
  unlockBtn: document.getElementById('unlockBtn'),
  logoutBtn: document.getElementById('logoutBtn'),
  appointmentForm: document.getElementById('appointmentForm'),
  medicationForm: document.getElementById('medicationForm'),
  appointmentList: document.getElementById('appointmentList'),
  medicationList: document.getElementById('medicationList'),
  appointmentFilter: document.getElementById('appointmentFilter'),
  medicationFilter: document.getElementById('medicationFilter'),
  appointmentCount: document.getElementById('appointmentCount'),
  medicationCount: document.getElementById('medicationCount'),
  summaryCount: document.getElementById('summaryCount'),
  complianceCount: document.getElementById('complianceCount'),
  summarizeBtn: document.getElementById('summarizeBtn'),
  summaryOutput: document.getElementById('summaryOutput'),
  reportOutput: document.getElementById('reportOutput'),
  printReportBtn: document.getElementById('printReportBtn'),
  syncBtn: document.getElementById('syncBtn'),
  backendUrl: document.getElementById('backendUrl'),
  toast: document.getElementById('toast')
};

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : defaultState;
  } catch {
    return defaultState;
  }
}

function saveState() {
  state.lastUpdated = new Date().toISOString();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function toast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => elements.toast.classList.remove('show'), 2500);
}

function unlockDashboard() {
  const entered = elements.passcodeInput.value.trim().toLowerCase();
  if (entered === PASSCODE) {
    elements.lockScreen.classList.add('hidden');
    elements.appShell.classList.remove('hidden');
    toast('Dashboard unlocked');
  } else {
    toast('Incorrect passcode');
  }
}

function lockDashboard() {
  elements.lockScreen.classList.remove('hidden');
  elements.appShell.classList.add('hidden');
  elements.passcodeInput.value = '';
  toast('Dashboard locked');
}

function renderStats() {
  elements.appointmentCount.textContent = state.appointments.length;
  elements.medicationCount.textContent = state.medications.length;
  elements.summaryCount.textContent = state.summaries.length;
  const completed = state.medications.filter((item) => item.status === 'done').length;
  const percent = state.medications.length ? Math.round((completed / state.medications.length) * 100) : 0;
  elements.complianceCount.textContent = `${percent}%`;
}

function renderAppointments() {
  const filter = elements.appointmentFilter.value;
  const filtered = state.appointments.filter((item) => {
    if (filter === 'all') return true;
    return item.status === filter;
  });

  if (!filtered.length) {
    elements.appointmentList.innerHTML = '<div class="list-item"><strong>No appointments found.</strong></div>';
    return;
  }

  elements.appointmentList.innerHTML = filtered.map((item) => `
    <div class="list-item">
      <div>
        <strong>${item.title}</strong>
        <p>${item.patientName} • ${item.doctorName}</p>
        <p>${item.date} at ${item.time}</p>
        <p>${item.notes || 'No notes added.'}</p>
      </div>
      <div>
        <span class="badge ${item.status === 'completed' ? 'ok' : 'warn'}">${item.status}</span>
        <div style="margin-top: 0.6rem;">
          <button class="btn btn-secondary" data-action="calendar" data-id="${item.id}">Add to Calendar</button>
          <button class="btn btn-outline" data-action="complete" data-id="${item.id}">Mark done</button>
        </div>
      </div>
    </div>
  `).join('');
}

function renderMedications() {
  const filter = elements.medicationFilter.value;
  const filtered = state.medications.filter((item) => {
    if (filter === 'all') return true;
    return item.status === filter;
  });

  if (!filtered.length) {
    elements.medicationList.innerHTML = '<div class="list-item"><strong>No medication reminders.</strong></div>';
    return;
  }

  elements.medicationList.innerHTML = filtered.map((item) => `
    <div class="list-item">
      <div>
        <strong>${item.medicineName}</strong>
        <p>${item.dosage} • ${item.timing}</p>
        <p>${item.notes || 'No notes added.'}</p>
      </div>
      <div>
        <span class="badge ${item.status === 'done' ? 'ok' : 'warn'}">${item.status}</span>
        <div style="margin-top: 0.6rem;">
          <button class="btn btn-secondary" data-action="remind" data-id="${item.id}">Send reminder</button>
          <button class="btn btn-outline" data-action="meddone" data-id="${item.id}">Mark done</button>
        </div>
      </div>
    </div>
  `).join('');
}

function renderSummary() {
  if (!state.summaries.length) {
    elements.summaryOutput.innerHTML = '<p>No summary generated yet.</p>';
    return;
  }
  const latest = state.summaries[state.summaries.length - 1];
  elements.summaryOutput.innerHTML = `<div><strong>${latest.title}</strong><p>${latest.content}</p></div>`;
}

function renderReport() {
  const appointmentText = state.appointments.map((item) => `• ${item.date} ${item.time} - ${item.title} with ${item.doctorName}`).join('<br>');
  const medicationText = state.medications.map((item) => `• ${item.medicineName} (${item.dosage}) - ${item.timing} - ${item.status}`).join('<br>');
  const summaryText = state.summaries.map((item) => `• ${item.title}: ${item.content}`).join('<br>');

  elements.reportOutput.innerHTML = `
    <h3>RK Health Report</h3>
    <p><strong>Generated:</strong> ${new Date(state.lastUpdated).toLocaleString()}</p>
    <h4>Appointments</h4>
    <p>${appointmentText || 'No appointments yet.'}</p>
    <h4>Medications</h4>
    <p>${medicationText || 'No medication reminders yet.'}</p>
    <h4>AI Summaries</h4>
    <p>${summaryText || 'No summaries yet.'}</p>
  `;
}

function handleAppointmentSubmit(event) {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.target).entries());
  const appointment = {
    id: Date.now(),
    patientName: data.patientName,
    doctorName: data.doctorName,
    date: data.date,
    time: data.time,
    title: data.title,
    notes: data.notes,
    status: 'scheduled',
    createdAt: new Date().toISOString()
  };
  state.appointments.unshift(appointment);
  saveState();
  renderAll();
  toast('Appointment added');
  event.target.reset();
}

function handleMedicationSubmit(event) {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.target).entries());
  const medication = {
    id: Date.now(),
    medicineName: data.medicineName,
    dosage: data.dosage,
    timing: data.timing,
    phoneNumber: data.phoneNumber,
    notes: data.notes,
    status: 'pending'
  };
  state.medications.unshift(medication);
  saveState();
  renderAll();
  toast('Medication reminder added');
  event.target.reset();
}

function generateSummary() {
  const latestAppointment = state.appointments[0];
  if (!latestAppointment) {
    toast('Add an appointment first');
    return;
  }
  const summary = {
    id: Date.now(),
    title: `Visit summary for ${latestAppointment.patientName}`,
    content: `Patient ${latestAppointment.patientName} met ${latestAppointment.doctorName} on ${latestAppointment.date} at ${latestAppointment.time} for ${latestAppointment.title}. The visit notes mention: ${latestAppointment.notes || 'General review'}. Follow-up advice: keep taking prescribed medication, attend the next appointment, and continue monitoring symptoms.`
  };
  state.summaries.push(summary);
  saveState();
  renderAll();
  toast('AI summary generated');
}

function handleListActions(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  const id = Number(button.dataset.id);

  if (action === 'calendar') {
    const appointment = state.appointments.find((item) => item.id === id);
    if (!appointment) return;
    const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(appointment.title)}&details=${encodeURIComponent(appointment.notes || 'Appointment')}&dates=${encodeURIComponent(appointment.date.replace(/-/g, '') + 'T' + appointment.time.replace(/:/g, '') + '00' )}/${encodeURIComponent(appointment.date.replace(/-/g, '') + 'T' + appointment.time.replace(/:/g, '') + '00')}`;
    window.open(calendarUrl, '_blank');
    toast('Google Calendar link opened');
  }

  if (action === 'complete') {
    state.appointments = state.appointments.map((item) => item.id === id ? { ...item, status: 'completed' } : item);
    saveState();
    renderAll();
    toast('Appointment marked completed');
  }

  if (action === 'remind') {
    const medication = state.medications.find((item) => item.id === id);
    if (medication?.phoneNumber) {
      toast(`SMS reminder prepared for ${medication.phoneNumber}`);
    } else {
      toast('Reminder queued for the dashboard');
    }
  }

  if (action === 'meddone') {
    state.medications = state.medications.map((item) => item.id === id ? { ...item, status: 'done' } : item);
    saveState();
    renderAll();
    toast('Medication marked done');
  }
}

async function syncToCloud() {
  const url = elements.backendUrl.value.trim();
  if (!url) {
    toast('Enter a Google Apps Script URL to sync');
    return;
  }
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save', data: state })
    });
    if (response.ok) {
      toast('Synced with Google Apps Script');
    } else {
      toast('Cloud sync failed');
    }
  } catch (error) {
    toast('Cloud sync failed');
  }
}

function renderAll() {
  renderStats();
  renderAppointments();
  renderMedications();
  renderSummary();
  renderReport();
}

function initEvents() {
  elements.unlockBtn.addEventListener('click', unlockDashboard);
  elements.logoutBtn.addEventListener('click', lockDashboard);
  elements.passcodeInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') unlockDashboard();
  });
  elements.appointmentForm.addEventListener('submit', handleAppointmentSubmit);
  elements.medicationForm.addEventListener('submit', handleMedicationSubmit);
  elements.appointmentFilter.addEventListener('change', renderAppointments);
  elements.medicationFilter.addEventListener('change', renderMedications);
  elements.summarizeBtn.addEventListener('click', generateSummary);
  elements.printReportBtn.addEventListener('click', () => window.print());
  elements.syncBtn.addEventListener('click', syncToCloud);
  document.addEventListener('click', handleListActions);
}

initEvents();
renderAll();
