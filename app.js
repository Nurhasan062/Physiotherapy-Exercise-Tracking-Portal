function getElementBySelector(selector) {
  return document.querySelector(selector);
}

function field(element, name) {
  return element.querySelector('[data-field="' + name + '"]');
}

function makeView(templateId) {
  return document.getElementById(templateId).content.cloneNode(true);
}

var exercises = [];
var exerciseElements = document.querySelectorAll("#exercise-data div");
var patients = [];
var patientElements = document.querySelectorAll("#patient-data div");
var weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
var today = new Date();
var todayKey =
  today.getFullYear() +
  "-" +
  String(today.getMonth() + 1).padStart(2, "0") +
  "-" +
  String(today.getDate()).padStart(2, "0");
var savedData = {};
var savedText = localStorage.getItem("physioPortal");
var plans;
var notes;
var reminders;
var role = "patient";
var patientName = "Aayan Mahajan";
var content = getElementBySelector("#page-content");
var i;

for (i = 0; i < exerciseElements.length; i++) {
  exercises.push({
    name: exerciseElements[i].dataset.name,
    instructions: exerciseElements[i].dataset.instructions,
    minutes: exerciseElements[i].dataset.minutes,
  });
}

for (i = 0; i < patientElements.length; i++) {
  patients.push({
    name: patientElements[i].dataset.name,
    focus: patientElements[i].dataset.focus,
  });
}

if (savedText) {
  try {
    savedData = JSON.parse(savedText);
  } catch (error) {
    savedData = {};
  }
}

plans = savedData.plans || {};
notes = savedData.notes || [];
reminders = savedData.reminders !== false;

var planNames = Object.keys(plans);

for (i = 0; i < planNames.length; i++) {
  var oldPlan = plans[planNames[i]];
  var j;

  for (j = 0; j < oldPlan.length; j++) {
    if (!Array.isArray(oldPlan[j].days)) {
      oldPlan[j].days = [0, 1, 2, 3, 4, 5, 6];
    }

    if (!Array.isArray(oldPlan[j].completedDates)) {
      oldPlan[j].completedDates = oldPlan[j].done ? [todayKey] : [];
    }

    delete oldPlan[j].done;
  }
}

function saveData() {
  localStorage.setItem(
    "physioPortal",
    JSON.stringify({
      plans: plans,
      notes: notes,
      reminders: reminders,
    }),
  );
}

function showToast(message) {
  var toast = getElementBySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(function () {
    toast.classList.remove("show");
  }, 2000);
}

function scheduleName(days) {
  var name = "";
  var j;

  if (days.length === 7) return "Every day";
  if (days.length === 5) return "Weekdays";
  if (days.length === 2 && days[0] === 0 && days[1] === 6) return "Weekends";

  for (j = 0; j < days.length; j++) {
    if (name !== "") name += ", ";
    name += weekdays[days[j]];
  }

  return name;
}

function isComplete(assignment) {
  var j;

  for (j = 0; j < assignment.completedDates.length; j++) {
    if (assignment.completedDates[j] === todayKey) return true;
  }

  return false;
}

function isScheduled(assignment) {
  var j;

  for (j = 0; j < assignment.days.length; j++) {
    if (assignment.days[j] === today.getDay()) return true;
  }

  return false;
}

function getProgress(plan) {
  var progress = { scheduled: 0, completed: 0, percent: 0 };
  var j;

  for (j = 0; j < plan.length; j++) {
    if (isScheduled(plan[j])) {
      progress.scheduled++;
      if (isComplete(plan[j])) progress.completed++;
    }
  }

  if (progress.scheduled > 0) {
    progress.percent = Math.round(
      (progress.completed / progress.scheduled) * 100,
    );
  }

  return progress;
}

function addExercise(parent, assignment, index, showButton) {
  var card = makeView("exercise-card");
  var item = exercises[assignment.exercise];
  var button = card.querySelector('[data-action="complete"]');
  var status = field(card, "status");

  if (!item) return;

  field(card, "name").textContent = item.name;
  field(card, "instructions").textContent = item.instructions;
  field(card, "minutes").textContent = item.minutes;
  field(card, "schedule").textContent = scheduleName(assignment.days);

  if (showButton) {
    button.dataset.exercise = index;
    button.disabled = isComplete(assignment) || !isScheduled(assignment);
    button.textContent = isComplete(assignment)
      ? "Completed"
      : isScheduled(assignment)
        ? "Mark complete"
        : "Not today";
    status.hidden = true;
  } else {
    button.hidden = true;
    status.hidden = false;
    status.textContent = isComplete(assignment)
      ? "Completed today"
      : isScheduled(assignment)
        ? "Due today"
        : "Not scheduled";
  }

  parent.appendChild(card);
}

function addHistory(parent, plan) {
  var history = [];
  var j;
  var k;

  for (j = 0; j < plan.length; j++) {
    var item = exercises[plan[j].exercise];

    if (item) {
      for (k = 0; k < plan[j].completedDates.length; k++) {
        history.push({ name: item.name, date: plan[j].completedDates[k] });
      }
    }
  }

  history.sort(function (a, b) {
    return b.date.localeCompare(a.date);
  });

  if (history.length === 0) {
    parent.textContent = "No completions recorded.";
    parent.className = "muted";
    return;
  }

  for (j = 0; j < history.length; j++) {
    var row = makeView("history-row");
    var parts = history[j].date.split("-");
    var date = new Date(
      Number(parts[0]),
      Number(parts[1]) - 1,
      Number(parts[2]),
    );

    field(row, "name").textContent = history[j].name;
    field(row, "date").textContent = date.toLocaleDateString();
    parent.appendChild(row);
  }
}

function addNotes(parent) {
  var j;

  if (notes.length === 0) {
    parent.textContent = "No notes yet.";
    parent.className = "muted";
    return;
  }

  for (j = 0; j < notes.length; j++) {
    var row = makeView("note-row");
    field(row, "date").textContent = notes[j].date;
    field(row, "text").textContent = notes[j].text;
    parent.appendChild(row);
  }
}

function showPatient() {
  var view = makeView("patient-view");
  var plan = plans[patientName] || [];
  var progress = getProgress(plan);
  var total = 0;
  var j;

  field(view, "patient-name").textContent = patientName;
  field(view, "percent").textContent = progress.percent + "%";
  field(view, "today-progress").textContent =
    progress.completed + " of " + progress.scheduled + " completed";
  field(view, "exercise-count").textContent = plan.length;
  field(view, "reminder-status").textContent = reminders
    ? "Reminder is on"
    : "Reminder is off";
  field(view, "reminder").checked = reminders;

  if (plan.length === 0) {
    field(view, "exercise-list").textContent = "No exercises assigned.";
    field(view, "exercise-list").className = "exercise-list muted";
  }

  for (j = 0; j < plan.length; j++) {
    total += plan[j].completedDates.length;
    addExercise(field(view, "exercise-list"), plan[j], j, true);
  }

  field(view, "total-completions").textContent = total;
  addHistory(field(view, "history"), plan);
  addNotes(field(view, "notes"));

  content.innerHTML = "";
  content.appendChild(view);
}

function showStaff() {
  var view = makeView("staff-view");
  var patientList = field(view, "patients");
  var i;

  for (i = 0; i < patients.length; i++) {
    var patient = patients[i];
    var plan = plans[patient.name] || [];
    var progress = getProgress(plan);
    var card = makeView("patient-card");
    var assigned = field(card, "assigned");
    var total = 0;
    var j;

    field(card, "name").textContent = patient.name;
    field(card, "focus").textContent = patient.focus;
    field(card, "progress").textContent =
      "Today's progress: " +
      progress.completed +
      " of " +
      progress.scheduled +
      " exercises (" +
      progress.percent +
      "%).";

    if (plan.length === 0) {
      assigned.textContent = "No exercises assigned.";
      assigned.className = "muted";
    }

    for (j = 0; j < plan.length; j++) {
      total += plan[j].completedDates.length;
      addExercise(assigned, plan[j], j, false);
    }

    var totalText = document.createElement("p");
    totalText.textContent = "Total completions: " + total;
    assigned.appendChild(totalText);

    var options = field(card, "exercise-options");

    for (j = 0; j < exercises.length; j++) {
      var option = document.createElement("option");
      option.value = j;
      option.textContent = exercises[j].name;
      options.appendChild(option);
    }

    card.querySelector('[data-form="assignment"]').dataset.patient =
      patient.name;
    patientList.appendChild(card);
  }

  content.innerHTML = "";
  content.appendChild(view);
}

function showView() {
  if (role === "patient") {
    showPatient();
  } else {
    showStaff();
  }
}

getElementBySelector(".role-menu").addEventListener("click", function (event) {
  var button = event.target.closest("[data-role]");
  var buttons = document.querySelectorAll(".role-button");
  var j;

  if (!button) return;

  role = button.dataset.role;

  for (j = 0; j < buttons.length; j++) {
    buttons[j].classList.toggle("active", buttons[j] === button);
  }

  showView();
});

content.addEventListener("click", function (event) {
  var button = event.target.closest("[data-action]");
  var plan;
  var assignment;

  if (!button) return;

  if (button.dataset.action === "print") {
    window.print();
  } else if (button.dataset.action === "complete") {
    plan = plans[patientName] || [];
    assignment = plan[Number(button.dataset.exercise)];

    if (assignment && isScheduled(assignment) && !isComplete(assignment)) {
      assignment.completedDates.push(todayKey);
      saveData();
      showPatient();
      showToast("Exercise completion recorded.");
    }
  }
});

content.addEventListener("submit", function (event) {
  var form = event.target;

  event.preventDefault();

  if (form.dataset.form === "note") {
    var noteText = form.elements.note.value.trim();

    if (noteText !== "") {
      notes.unshift({ date: today.toLocaleDateString(), text: noteText });
      saveData();
      showPatient();
      showToast("Note saved.");
    }
  } else if (form.dataset.form === "assignment") {
    var name = form.dataset.patient;
    var schedule = form.elements.schedule.value;
    var days = [];

    if (schedule === "daily") days = [0, 1, 2, 3, 4, 5, 6];
    if (schedule === "weekdays") days = [1, 2, 3, 4, 5];
    if (schedule === "weekends") days = [0, 6];
    if (schedule === "alternate") days = [1, 3, 5];
    if (!plans[name]) plans[name] = [];

    plans[name].push({
      exercise: Number(form.elements.exercise.value),
      days: days,
      completedDates: [],
    });

    saveData();
    showStaff();
    showToast("Exercise plan assigned.");
  }
});

content.addEventListener("change", function (event) {
  if (event.target.dataset.field === "reminder") {
    reminders = event.target.checked;
    saveData();
    showToast(reminders ? "Reminder enabled." : "Reminder disabled.");
  }
});

function updateDateAndTime() {
  var currentTime = new Date();
  var day = String(currentTime.getDate()).padStart(2, "0");
  var month = String(currentTime.getMonth() + 1).padStart(2, "0");
  var year = currentTime.getFullYear();
  var hours = String(currentTime.getHours()).padStart(2, "0");
  var minutes = String(currentTime.getMinutes()).padStart(2, "0");
  var seconds = String(currentTime.getSeconds()).padStart(2, "0");

  getElementBySelector("#today-date").textContent =
    day + "-" + month + "-" + year;
  getElementBySelector("#current-time").textContent =
    hours + ":" + minutes + ":" + seconds;
}

updateDateAndTime();
setInterval(updateDateAndTime, 1000);
showPatient();
