const CONFIG = {
  hostName: "KLEIDY KATERIN CADENA MURCIA",
  whatsappNumber: "573022105283",
  timezoneLabel: "Hora Colombia (COT)",
  availableHours: [
    "09:00 AM - 09:45 AM",
    "11:00 AM - 11:45 AM",
    "03:00 PM - 03:45 PM",
    "05:00 PM - 05:45 PM",
    "07:30 PM - 08:15 PM"
  ]
};
/* REPRODUCTOR VSL CON 3 VIDEOS DENTRO DE LOS BOTONES */
function initVslPlayer() {
  const video = document.getElementById("vslVideo");
  const chapterBtns = document.querySelectorAll(".chapter-btn");

  if (!video || !chapterBtns.length) return;

  function setActiveChapter(index) {
    chapterBtns.forEach((btn, idx) => {
      btn.classList.toggle("active", idx === index);
    });
  }

  chapterBtns.forEach((btn, index) => {
    btn.addEventListener("click", () => {
      const videoSrc = btn.getAttribute("data-video");
      if (!videoSrc) return;

      setActiveChapter(index);

      const currentSrc = video.getAttribute("src");
      if (currentSrc !== videoSrc) {
        video.setAttribute("src", videoSrc);
        video.load();
      }

      video.play().catch(() => {});
    });
  });
}
const funnelState = {
  objetivo: "",
  perfil: "",
  tiempo: "",
  capital: "",
  selectedDateObj: null,
  selectedDateLabel: "",
  selectedSlot: "",
  leadName: "",
  leadWhatsapp: "",
  leadEmail: ""
};

document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  initMobileMenu();
  initCoverPhoto();
  initVslPlayer();
  initFunnelNavigation();
  generateBusinessDays();
});

/* FOTO DE PORTADA */
function initCoverPhoto() {
  const img = document.getElementById("coverPhotoImg");
  const fallback = document.getElementById("coverPhotoFallback");
  const fileInput = document.getElementById("coverPhotoInput");

  if (!img || !fallback) return;

  function showPhoto() {
    img.classList.remove("is-hidden");
    fallback.classList.remove("visible");
  }

  function showFallback() {
    img.classList.add("is-hidden");
    fallback.classList.add("visible");
  }

  img.addEventListener("load", showPhoto);
  img.addEventListener("error", showFallback);

  if (img.complete && img.naturalWidth > 0) {
    showPhoto();
  } else {
    showFallback();
  }

  if (fileInput) {
    fileInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const objectUrl = URL.createObjectURL(file);
      img.src = objectUrl;
      showPhoto();
    });
  }
}

/* MENÚ MÓVIL */
function initMobileMenu() {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("navLinks");

  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    nav.classList.toggle("open");
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => nav.classList.remove("open"));
  });
}

/* REPRODUCTOR VSL CON 3 VIDEOS DENTRO DE LOS BOTONES */
function initVslPlayer() {
  const video = document.getElementById("vslVideo");
  const chapterBtns = document.querySelectorAll(".chapter-btn");

  if (!video || !chapterBtns.length) return;

  function setActiveChapter(index) {
    chapterBtns.forEach((btn, idx) => {
      btn.classList.toggle("active", idx === index);
    });
  }

  chapterBtns.forEach((btn, index) => {
    btn.addEventListener("click", () => {
      const videoSrc = btn.getAttribute("data-video");
      if (!videoSrc) return;

      setActiveChapter(index);

      const currentSrc = video.getAttribute("src");
      if (currentSrc !== videoSrc) {
        video.setAttribute("src", videoSrc);
        video.load();
      }

      video.play().catch(() => {});
    });
  });
}/* EMBUDO & FILTRO */
function initFunnelNavigation() {
  const optionBtns = document.querySelectorAll(".option-btn");
  const evaluateFilterBtn = document.getElementById("evaluateFilterBtn");
  const resetFunnelBtn = document.getElementById("resetFunnelBtn");
  const confirmSlotBtn = document.getElementById("confirmSlotBtn");
  const bookingForm = document.getElementById("bookingForm");

  optionBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const field = btn.getAttribute("data-field");
      const value = btn.getAttribute("data-value");

      document.querySelectorAll(`.option-btn[data-field="${field}"]`).forEach(sibling => {
        sibling.classList.remove("selected");
      });
      btn.classList.add("selected");

      funnelState[field] = value;

      if (field === "objetivo") {
        setTimeout(() => goToStep(2), 240);
      } else if (field === "perfil") {
        setTimeout(() => goToStep(3), 240);
      } else if (field === "tiempo" || field === "capital") {
        if (funnelState.tiempo && funnelState.capital) {
          evaluateFilterBtn.disabled = false;
        }
      }
    });
  });

  document.querySelectorAll(".btn-back[data-prev]").forEach(btn => {
    btn.addEventListener("click", () => {
      const prevStep = parseInt(btn.getAttribute("data-prev"), 10);
      goToStep(prevStep);
    });
  });

  evaluateFilterBtn.addEventListener("click", () => {
    const noTime = funnelState.tiempo.includes("Menos de 3 horas");
    const noCapital = funnelState.capital.includes("No cuento con ningún tipo de capital");

    if (noTime || noCapital) {
      goToStep("disqualified");
    } else {
      goToStep(4);
    }
  });

  if (resetFunnelBtn) {
    resetFunnelBtn.addEventListener("click", () => {
      funnelState.tiempo = "";
      funnelState.capital = "";
      document.querySelectorAll('.option-btn[data-field="tiempo"], .option-btn[data-field="capital"]').forEach(b => {
        b.classList.remove("selected");
      });
      evaluateFilterBtn.disabled = true;
      goToStep(3);
    });
  }

  confirmSlotBtn.addEventListener("click", () => {
    const summary = document.getElementById("selectedSummaryText");
    summary.innerHTML = `Espacio bloqueado temporalmente: <strong class="text-gold">${funnelState.selectedDateLabel} • ${funnelState.selectedSlot}</strong> (${CONFIG.timezoneLabel})`;
    goToStep(5);
  });

  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();
    funnelState.leadName = document.getElementById("leadName").value.trim();
    funnelState.leadWhatsapp = document.getElementById("leadWhatsapp").value.trim();
    funnelState.leadEmail = document.getElementById("leadEmail").value.trim();

    renderConfirmationScreen();
    goToStep(6);
  });
}

function goToStep(stepId) {
  document.querySelectorAll(".funnel-step").forEach(step => {
    step.classList.remove("active");
  });

  const target = document.querySelector(`.funnel-step[data-step="${stepId}"]`);
  if (target) target.classList.add("active");

  const indicator = document.getElementById("stepIndicator");
  const progressBar = document.getElementById("funnelProgressBar");

  const stepMeta = {
    1: { text: "Paso 1 de 5 • Diagnóstico Inicial", width: "20%" },
    2: { text: "Paso 2 de 5 • Perfil Profesional", width: "40%" },
    3: { text: "Paso 3 de 5 • Filtro de Calificación", width: "60%" },
    disqualified: { text: "Evaluación Completada", width: "100%" },
    4: { text: "Paso 4 de 5 • Selección de Agenda", width: "80%" },
    5: { text: "Paso 5 de 5 • Confirmación de Datos", width: "92%" },
    6: { text: "Proceso Completado • Sesión Agendada", width: "100%" }
  };

  if (stepMeta[stepId]) {
    indicator.textContent = stepMeta[stepId].text;
    progressBar.style.width = stepMeta[stepId].width;
  }
}

/* AGENDA */
function generateBusinessDays() {
  const daysList = document.getElementById("daysList");
  const slotsList = document.getElementById("slotsList");
  const confirmSlotBtn = document.getElementById("confirmSlotBtn");

  if (!daysList || !slotsList) return;

  const daysFormatter = new Intl.DateTimeFormat("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });

  const businessDays = [];
  let cursor = new Date();

  while (businessDays.length < 5) {
    cursor.setDate(cursor.getDate() + 1);
    const dayOfWeek = cursor.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      businessDays.push(new Date(cursor));
    }
  }

  businessDays.forEach((dateObj, idx) => {
    const formatted = daysFormatter.format(dateObj);
    const capitalized = formatted.charAt(0).toUpperCase() + formatted.slice(1);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "day-btn";
    btn.textContent = capitalized;

    btn.addEventListener("click", () => {
      document.querySelectorAll(".day-btn").forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");
      funnelState.selectedDateObj = dateObj;
      funnelState.selectedDateLabel = capitalized;
      checkSchedulerReady();
    });

    daysList.appendChild(btn);

    if (idx === 0) {
      btn.click();
    }
  });

  CONFIG.availableHours.forEach(slot => {
    const slotBtn = document.createElement("button");
    slotBtn.type = "button";
    slotBtn.className = "slot-btn";
    slotBtn.textContent = `${slot} (COT)`;

    slotBtn.addEventListener("click", () => {
      document.querySelectorAll(".slot-btn").forEach(b => b.classList.remove("selected"));
      slotBtn.classList.add("selected");
      funnelState.selectedSlot = slot;
      checkSchedulerReady();
    });

    slotsList.appendChild(slotBtn);
  });

  function checkSchedulerReady() {
    confirmSlotBtn.disabled = !(funnelState.selectedDateLabel && funnelState.selectedSlot);
  }
}

/* CONFIRMACIÓN & .ICS */
function renderConfirmationScreen() {
  document.getElementById("confirmNameDisplay").textContent = funnelState.leadName;
  document.getElementById("confirmDateTimeDisplay").textContent = `${funnelState.selectedDateLabel} a las ${funnelState.selectedSlot}`;

  const ticket = document.getElementById("ticketDetails");
  ticket.innerHTML = `
    <strong>Resumen de Perfil Calificado:</strong><br>
    • <strong>Participante:</strong> ${funnelState.leadName} (${funnelState.leadWhatsapp})<br>
    • <strong>Objetivo 90 días:</strong> ${funnelState.objetivo}<br>
    • <strong>Perfil actual:</strong> ${funnelState.perfil}<br>
    • <strong>Dedicación semanal:</strong> ${funnelState.tiempo}<br>
    • <strong>Capacidad de inversión:</strong> ${funnelState.capital}
  `;

  const waMessage = [
    `Hola *${CONFIG.hostName}*, acabo de completar el filtro de calificación en tu web y agendar mi sesión estratégica 1:1.`,
    ``,
    `*Fecha:* ${funnelState.selectedDateLabel}`,
    `*Horario:* ${funnelState.selectedSlot} (${CONFIG.timezoneLabel})`,
    `*Nombre:* ${funnelState.leadName}`,
    `*Objetivo:* ${funnelState.objetivo}`,
    `*Perfil:* ${funnelState.perfil}`,
    `*Dedicación:* ${funnelState.tiempo}`,
    `*Inversión:* ${funnelState.capital}`
  ].join("\n");

  const waUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(waMessage)}`;
  const waBtn = document.getElementById("whatsappConfirmBtn");
  waBtn.href = waUrl;

  const downloadIcsBtn = document.getElementById("downloadIcsBtn");
  downloadIcsBtn.onclick = () => downloadCalendarInvite();
}

function downloadCalendarInvite() {
  if (!funnelState.selectedDateObj) return;

  const date = new Date(funnelState.selectedDateObj);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  const startHourMatch = funnelState.selectedSlot.match(/^(\d{2}):(\d{2})\s(AM|PM)/);
  let hour = 9;
  let minute = 0;

  if (startHourMatch) {
    hour = parseInt(startHourMatch[1], 10);
    minute = parseInt(startHourMatch[2], 10);
    const period = startHourMatch[3];
    if (period === "PM" && hour !== 12) hour += 12;
    if (period === "AM" && hour === 12) hour = 0;
  }

  const startStr = `${year}${month}${day}T${String(hour).padStart(2, "0")}${String(minute).padStart(2, "0")}00`;
  const endHour = hour + 1;
  const endStr = `${year}${month}${day}T${String(endHour).padStart(2, "0")}${String(minute).padStart(2, "0")}00`;

  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Kleidy Katerin Cadena Murcia//Agenda Ejecutiva//ES",
    "BEGIN:VEVENT",
    `DTSTART;TZID=America/Bogota:${startStr}`,
    `DTEND;TZID=America/Bogota:${endStr}`,
    `SUMMARY:Sesión Estratégica 1:1 con ${CONFIG.hostName}`,
    `DESCRIPTION:Sesión privada de diagnóstico y expansión comercial.\\nObjetivo: ${funnelState.objetivo}\\nContacto: ${funnelState.leadWhatsapp}`,
    "LOCATION:Sala Virtual Privada (Confirmar enlace por WhatsApp)",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "Sesion-Estrategica-Kleidy-Cadena.ics";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}