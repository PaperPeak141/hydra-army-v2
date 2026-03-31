const STORAGE_KEY = "hydra-v2-session";
const ACCOUNT_DEFINITIONS = {
  ghost: { password: "hydra001", role: "commandement", displayName: "Ghost" },
  raven: { password: "hydra014", role: "officier", displayName: "Raven" },
  shade: { password: "hydra057", role: "soldat", displayName: "Shade" }
};

const featureModules = [
  "Connexion avec roles commandement / officier / soldat",
  "Base de donnees commune pour tous les utilisateurs",
  "Modification, suppression et historique des actions",
  "Recherche avancee avec filtres par grade, unite, crew et statut",
  "Fiches detaillees pour membres et crews",
  "Journal de mission, ordres du jour et alertes",
  "Carte tactique refaite proprement",
  "Export PDF et mode admin"
];

const roadmap = [
  "Poser une architecture propre en modules separes",
  "Brancher la connexion et les roles",
  "Ajouter une vraie base de donnees commune",
  "Construire les fiches membres et crews avec historique",
  "Ajouter recherche, filtres et modifications",
  "Refaire le bloc operations",
  "Refaire la carte tactique de facon stable",
  "Ajouter export PDF et panneau admin"
];

const previewState = {
  members: [
    {
      id: "ghost",
      name: "Ghost",
      grade: "Capitaine",
      unit: "Commandement",
      status: "Actif",
      role: "Coordination generale",
      code: "HA-001",
      specialty: "Commandement et doctrine",
      note: "Supervise les operations majeures, les contrats prioritaires et les decisions strategiques."
    },
    {
      id: "raven",
      name: "Raven",
      grade: "Lieutenant",
      unit: "Reconnaissance",
      status: "Actif",
      role: "Chef reconnaissance",
      code: "HA-014",
      specialty: "Observation et collecte d'informations",
      note: "Dirige les reperages, l'identification des menaces et l'analyse de terrain."
    },
    {
      id: "viper",
      name: "Viper",
      grade: "Sergent",
      unit: "Intervention",
      status: "En mission",
      role: "Chef d'escouade",
      code: "HA-032",
      specialty: "Assaut et extraction",
      note: "Responsable des equipes de choc pendant les interventions rapides."
    },
    {
      id: "atlas",
      name: "Atlas",
      grade: "Adjudant",
      unit: "Logistique",
      status: "Actif",
      role: "Support materiel",
      code: "HA-041",
      specialty: "Gestion des vehicules et du ravitaillement",
      note: "Suit les stocks, les transports et les disponibilites materiel."
    },
    {
      id: "shade",
      name: "Shade",
      grade: "Caporal",
      unit: "Intervention",
      status: "Inactif",
      role: "Operateur terrain",
      code: "HA-057",
      specialty: "Appui offensif",
      note: "Element polyvalent actuellement indisponible pour operation longue."
    }
  ],
  crews: [
    { name: "North Syndicate", status: "Alliance a confirmer" },
    { name: "Black Harbor", status: "Sous surveillance" },
    { name: "Dust Riders", status: "Hostile" }
  ],
  operations: [
    {
      id: "op-j-1",
      type: "journal",
      title: "Debrief secteur sud",
      text: "Compte rendu initial des mouvements observes autour du port et de la zone industrielle.",
      priority: "normal",
      time: "Aujourd'hui"
    },
    {
      id: "op-o-1",
      type: "ordre",
      title: "Ordre de surveillance",
      text: "Maintenir une presence discrete autour des points d'acces principaux jusqu'a nouvel ordre.",
      priority: "important",
      time: "Aujourd'hui"
    },
    {
      id: "op-a-1",
      type: "alerte",
      title: "Alerte crew hostile",
      text: "Activite hostile signalee proche de la zone est. Vigilance renforcee demandee.",
      priority: "critique",
      time: "Aujourd'hui"
    }
  ],
  history: [
    {
      id: "hist-1",
      action: "Initialisation",
      target: "Base V2",
      detail: "Le module membres a ete pose proprement.",
      time: "Aujourd'hui"
    }
  ]
};

const roleLabels = {
  commandement: "Commandement",
  officier: "Officier",
  soldat: "Soldat"
};

const rolePermissions = {
  commandement: [
    "Voir et gerer tous les membres",
    "Modifier les crews, ordres et alertes",
    "Acces complet au panneau admin",
    "Export PDF et historique complet"
  ],
  officier: [
    "Voir tous les membres et crews",
    "Mettre a jour les operations",
    "Ajouter des rapports et alertes",
    "Acces limite aux outils admin"
  ],
  soldat: [
    "Voir les informations autorisees",
    "Consulter les ordres actifs",
    "Lire les alertes et missions",
    "Pas d'acces au panneau admin"
  ]
};

const capabilityMatrix = {
  commandement: {
    editMembers: true,
    deleteMembers: true,
    publishOperations: true,
    editTactical: true,
    adminAccess: true
  },
  officier: {
    editMembers: true,
    deleteMembers: false,
    publishOperations: true,
    editTactical: true,
    adminAccess: false
  },
  soldat: {
    editMembers: false,
    deleteMembers: false,
    publishOperations: false,
    editTactical: false,
    adminAccess: false
  }
};

const tacticalViews = [
  { id: "view-1", name: "Vue 01", src: "./assets/map-view-01.png" },
  { id: "view-2", name: "Vue 02", src: "./assets/map-view-02.png" },
  { id: "view-3", name: "Vue 03", src: "./assets/map-view-03.png" },
  { id: "view-4", name: "Vue 04", src: "./assets/map-view-04.png" },
  { id: "view-5", name: "Vue 05", src: "./assets/map-view-05.png" },
  { id: "view-6", name: "Vue 06", src: "./assets/map-view-06.png" }
];

function renderSimpleList(target, items) {
  if (!target) {
    return;
  }

  target.innerHTML = items.map((item) => `<li>${item}</li>`).join("");
}

function getCurrentSession() {
  return readSession();
}

function getCapabilities() {
  const session = getCurrentSession();
  const role = session?.role || "soldat";
  return capabilityMatrix[role];
}

function can(capability) {
  return Boolean(getCapabilities()?.[capability]);
}

function initNavigation() {
  const links = document.querySelectorAll("[data-view]");
  const panels = document.querySelectorAll("[data-view-panel]");
  const adminLink = document.querySelector('[data-view="admin"]');

  function setView(viewName) {
    if (viewName === "admin" && !can("adminAccess")) {
      return;
    }

    links.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.view === viewName);
    });

    panels.forEach((panel) => {
      panel.classList.toggle("is-visible", panel.dataset.viewPanel === viewName);
    });
  }

  links.forEach((link) => {
    link.addEventListener("click", () => {
      setView(link.dataset.view);
    });
  });

  if (adminLink) {
    adminLink.classList.toggle("is-disabled", !can("adminAccess"));
  }

  setView("dashboard");
}

function initDashboard() {
  renderSimpleList(document.querySelector("#feature-list"), featureModules);
  renderSimpleList(document.querySelector("#roadmap-list"), roadmap);
}

function makeItem(title, subtitle) {
  return `
    <article class="list-item">
      <strong>${title}</strong>
      <span>${subtitle}</span>
    </article>
  `;
}

function initDirectoryPreview() {
  const membersTarget = document.querySelector("#members-preview");
  const crewsTarget = document.querySelector("#crews-preview");
  const searchField = document.querySelector("#member-search");
  const gradeFilter = document.querySelector("#member-grade-filter");
  const unitFilter = document.querySelector("#member-unit-filter");
  const statusFilter = document.querySelector("#member-status-filter");
  const detailTarget = document.querySelector("#member-detail");
  const historyTarget = document.querySelector("#member-history");
  let selectedMemberId = previewState.members[0]?.id || null;

  function uniqueValues(key) {
    return [...new Set(previewState.members.map((member) => member[key]))].sort();
  }

  function fillSelect(select, values) {
    if (!select) {
      return;
    }

    select.innerHTML += values
      .map((value) => `<option value="${value}">${value}</option>`)
      .join("");
  }

  function addHistory(action, target, detail) {
    previewState.history.unshift({
      id: `hist-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
      action,
      target,
      detail,
      time: new Date().toLocaleString("fr-CA")
    });
    renderHistory();
  }

  function renderHistory() {
    if (!historyTarget) {
      return;
    }

    historyTarget.innerHTML = previewState.history
      .slice(0, 8)
      .map((entry) => `
        <article class="history-item">
          <strong>${entry.action} - ${entry.target}</strong>
          <span>${entry.detail}</span><br>
          <small>${entry.time}</small>
        </article>
      `)
      .join("");
  }

  function renderDetail(member) {
    if (!detailTarget) {
      return;
    }

    if (!member) {
      detailTarget.innerHTML = `
        <div class="empty-state">
          Selectionne un membre dans la liste pour afficher sa fiche detaillee.
        </div>
      `;
      return;
    }

    detailTarget.innerHTML = `
      <article class="detail-card">
        <div class="detail-head">
          <div>
            <strong>${member.name}</strong>
            <span>${member.grade} - ${member.unit}</span>
          </div>
          <span class="detail-badge">${member.status}</span>
        </div>

        <form class="detail-form" data-member-form="${member.id}">
          <div class="detail-grid">
            <label class="detail-field">
              <small>Nom</small>
              <input name="name" type="text" value="${member.name}" required>
            </label>
            <label class="detail-field">
              <small>Code interne</small>
              <input name="code" type="text" value="${member.code}" required>
            </label>
            <label class="detail-field">
              <small>Grade</small>
              <input name="grade" type="text" value="${member.grade}" required>
            </label>
            <label class="detail-field">
              <small>Unite</small>
              <input name="unit" type="text" value="${member.unit}" required>
            </label>
            <label class="detail-field">
              <small>Fonction</small>
              <input name="role" type="text" value="${member.role}" required>
            </label>
            <label class="detail-field">
              <small>Statut</small>
              <input name="status" type="text" value="${member.status}" required>
            </label>
            <label class="detail-field">
              <small>Specialite</small>
              <input name="specialty" type="text" value="${member.specialty}" required>
            </label>
          </div>

          <label class="field">
            <span>Notes</span>
            <textarea name="note" rows="4">${member.note}</textarea>
          </label>

          <div class="detail-actions">
            <button class="primary-button ${can("editMembers") ? "" : "is-disabled"}" type="submit">Enregistrer les modifications</button>
            <button class="danger-button ${can("deleteMembers") ? "" : "is-disabled"}" type="button" data-delete-member="${member.id}">Supprimer ce membre</button>
          </div>
        </form>
      </article>
    `;

    const form = detailTarget.querySelector(`[data-member-form="${member.id}"]`);
    const deleteButton = detailTarget.querySelector(`[data-delete-member="${member.id}"]`);

    if (form) {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!can("editMembers")) {
          addHistory("Refus", member.name, "Modification refusee pour ce role.");
          return;
        }
        const formData = new FormData(form);
        const currentMember = previewState.members.find((item) => item.id === member.id);

        if (!currentMember) {
          return;
        }

        currentMember.name = String(formData.get("name") || "").trim();
        currentMember.code = String(formData.get("code") || "").trim();
        currentMember.grade = String(formData.get("grade") || "").trim();
        currentMember.unit = String(formData.get("unit") || "").trim();
        currentMember.role = String(formData.get("role") || "").trim();
        currentMember.status = String(formData.get("status") || "").trim();
        currentMember.specialty = String(formData.get("specialty") || "").trim();
        currentMember.note = String(formData.get("note") || "").trim();

        addHistory("Modification", currentMember.name, "La fiche membre a ete mise a jour.");
        refillAllFilters();
        renderMembers(currentMember.id);
      });
    }

    if (deleteButton) {
      deleteButton.addEventListener("click", () => {
        if (!can("deleteMembers")) {
          addHistory("Refus", member.name, "Suppression refusee pour ce role.");
          return;
        }
        const index = previewState.members.findIndex((item) => item.id === member.id);
        if (index === -1) {
          return;
        }

        const removed = previewState.members.splice(index, 1)[0];
        addHistory("Suppression", removed.name, "Le membre a ete retire de la liste.");
        refillAllFilters();
        selectedMemberId = previewState.members[0]?.id || null;
        renderMembers(selectedMemberId);
      });
    }
  }

  function currentFilters() {
    return {
      search: String(searchField?.value || "").trim().toLowerCase(),
      grade: String(gradeFilter?.value || "all"),
      unit: String(unitFilter?.value || "all"),
      status: String(statusFilter?.value || "all")
    };
  }

  function filteredMembers() {
    const filters = currentFilters();

    return previewState.members.filter((member) => {
      const haystack = `${member.name} ${member.grade} ${member.unit} ${member.status} ${member.role}`.toLowerCase();
      const matchesSearch = !filters.search || haystack.includes(filters.search);
      const matchesGrade = filters.grade === "all" || member.grade === filters.grade;
      const matchesUnit = filters.unit === "all" || member.unit === filters.unit;
      const matchesStatus = filters.status === "all" || member.status === filters.status;

      return matchesSearch && matchesGrade && matchesUnit && matchesStatus;
    });
  }

  function renderMembers(selectedId) {
    if (!membersTarget) {
      return;
    }

    const members = filteredMembers();

    if (!members.length) {
      membersTarget.innerHTML = `
        <div class="empty-state">
          Aucun membre ne correspond aux filtres actuels.
        </div>
      `;
      renderDetail(null);
      return;
    }

    const fallbackId = members.some((member) => member.id === selectedId) ? selectedId : members[0].id;
    selectedMemberId = fallbackId;

    membersTarget.innerHTML = members
      .map((member) => `
        <article class="list-item is-clickable ${member.id === fallbackId ? "is-active" : ""}" data-member-id="${member.id}">
          <strong>${member.name}</strong>
          <span>${member.grade} - ${member.unit} - ${member.status}</span>
        </article>
      `)
      .join("");

    const activeMember = members.find((member) => member.id === fallbackId) || null;
    renderDetail(activeMember);

    membersTarget.querySelectorAll("[data-member-id]").forEach((item) => {
      item.addEventListener("click", () => {
        renderMembers(item.getAttribute("data-member-id"));
      });
    });
  }

  function refillAllFilters() {
    if (gradeFilter) {
      gradeFilter.innerHTML = `<option value="all">Tous</option>`;
      fillSelect(gradeFilter, uniqueValues("grade"));
    }

    if (unitFilter) {
      unitFilter.innerHTML = `<option value="all">Toutes</option>`;
      fillSelect(unitFilter, uniqueValues("unit"));
    }

    if (statusFilter) {
      statusFilter.innerHTML = `<option value="all">Tous</option>`;
      fillSelect(statusFilter, uniqueValues("status"));
    }
  }

  refillAllFilters();
  renderMembers(selectedMemberId);
  renderHistory();

  [searchField, gradeFilter, unitFilter, statusFilter].forEach((control) => {
    if (!control) {
      return;
    }

    control.addEventListener("input", () => {
      renderMembers(null);
    });

    control.addEventListener("change", () => {
      renderMembers(null);
    });
  });

  if (crewsTarget) {
    crewsTarget.innerHTML = previewState.crews
      .map((crew) => makeItem(crew.name, crew.status))
      .join("");
  }
}

function initOperationsPreview() {
  const typeField = document.querySelector("#operation-type");
  const titleField = document.querySelector("#operation-title");
  const priorityField = document.querySelector("#operation-priority");
  const textField = document.querySelector("#operation-text");
  const submitButton = document.querySelector("#operation-submit");
  const journalList = document.querySelector("#journal-list");
  const ordersList = document.querySelector("#orders-list");
  const alertsList = document.querySelector("#alerts-list");

  if (!typeField || !titleField || !priorityField || !textField || !submitButton) {
    return;
  }

  const typeLabels = {
    journal: "Journal",
    ordre: "Ordre",
    alerte: "Alerte"
  };

  function renderOperationList(target, entries) {
    if (!target) {
      return;
    }

    if (!entries.length) {
      target.innerHTML = `
        <div class="empty-state">
          Aucune entree pour cette section.
        </div>
      `;
      return;
    }

    target.innerHTML = entries
      .map((entry) => `
      <article class="operation-card">
        <strong>${entry.title}</strong>
        <p>${entry.text}</p>
        <div class="operation-meta">
          <span class="tag ${entry.priority}">${entry.priority}</span>
          <span class="tag normal">${typeLabels[entry.type]}</span>
          <span class="tag normal">${entry.time}</span>
        </div>
      </article>
    `)
      .join("");
  }

  function renderOperations() {
    renderOperationList(
      journalList,
      previewState.operations.filter((entry) => entry.type === "journal")
    );
    renderOperationList(
      ordersList,
      previewState.operations.filter((entry) => entry.type === "ordre")
    );
    renderOperationList(
      alertsList,
      previewState.operations.filter((entry) => entry.type === "alerte")
    );
  }

  submitButton.addEventListener("click", () => {
    if (!can("publishOperations")) {
      return;
    }

    const type = String(typeField.value || "journal");
    const title = String(titleField.value || "").trim();
    const priority = String(priorityField.value || "normal");
    const text = String(textField.value || "").trim();

    if (!title || !text) {
      return;
    }

    previewState.operations.unshift({
      id: `op-${Date.now()}`,
      type,
      title,
      text,
      priority,
      time: new Date().toLocaleString("fr-CA")
    });

    titleField.value = "";
    textField.value = "";
    typeField.value = "journal";
    priorityField.value = "normal";
    renderOperations();
  });

  renderOperations();
  submitButton.classList.toggle("is-disabled", !can("publishOperations"));
  typeField.disabled = !can("publishOperations");
  titleField.disabled = !can("publishOperations");
  priorityField.disabled = !can("publishOperations");
  textField.disabled = !can("publishOperations");
}

function readSession() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeSession(session) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

function clearSession() {
  window.localStorage.removeItem(STORAGE_KEY);
}

function renderPermissions(role) {
  const target = document.querySelector("#role-permissions");
  if (!target) {
    return;
  }

  target.innerHTML = rolePermissions[role]
    .map((permission) => `
      <article class="permission-card">
        <strong>${permission}</strong>
      </article>
    `)
    .join("");
}

function renderSession(session) {
  const card = document.querySelector("#session-card");
  const sidebarList = document.querySelector(".status-list");

  if (!card) {
    return;
  }

  if (!session) {
    card.innerHTML = `
      <div class="session-empty">
        <strong>Aucune session ouverte</strong>
        <span>Connecte-toi pour voir le role actif et les droits associes.</span>
      </div>
    `;

    renderPermissions("soldat");

    if (sidebarList) {
      sidebarList.innerHTML = `
        <li><span class="status-dot pending"></span>Connexion a configurer</li>
        <li><span class="status-dot pending"></span>Base commune</li>
        <li><span class="status-dot pending"></span>Historique</li>
        <li><span class="status-dot pending"></span>Carte tactique</li>
      `;
    }

    return;
  }

  card.innerHTML = `
    <div class="session-user">
      <span class="session-badge">${session.username.slice(0, 1).toUpperCase()}</span>
      <div>
        <strong>${session.displayName || session.username}</strong>
        <span>${roleLabels[session.role]}</span>
      </div>
    </div>
    <div class="session-meta">
      <div>
        <small>Role actif</small>
        <strong>${roleLabels[session.role]}</strong>
      </div>
      <div>
        <small>Etat</small>
        <strong>Connecte</strong>
      </div>
    </div>
  `;

  renderPermissions(session.role);

  if (sidebarList) {
    sidebarList.innerHTML = `
      <li><span class="status-dot ready"></span>Session ouverte</li>
      <li><span class="status-dot pending"></span>Base commune</li>
      <li><span class="status-dot pending"></span>Historique</li>
      <li><span class="status-dot pending"></span>Carte tactique</li>
    `;
  }
}

function initAuth() {
  const form = document.querySelector("#auth-form");
  const logoutButton = document.querySelector("#auth-logout");
  const usernameField = document.querySelector("#auth-username");
  const feedback = document.querySelector("#auth-feedback");

  if (!form || !logoutButton || !usernameField || !feedback) {
    return;
  }

  const currentSession = readSession();
  if (currentSession) {
    usernameField.value = currentSession.username;
  }
  renderSession(currentSession);

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const username = String(formData.get("username") || "").trim().toLowerCase();
    const password = String(formData.get("password") || "").trim();

    if (!username || !password) {
      feedback.textContent = "Entre un nom d'utilisateur et un mot de passe.";
      return;
    }

    const account = ACCOUNT_DEFINITIONS[username];
    if (!account || account.password !== password) {
      feedback.textContent = "Identifiants invalides.";
      return;
    }

    const session = {
      username,
      displayName: account.displayName,
      role: account.role
    };
    writeSession(session);
    renderSession(session);
    feedback.textContent = `Session ouverte : ${account.displayName} (${roleLabels[account.role]}).`;
    form.reset();
    usernameField.value = username;
    window.location.reload();
  });

  logoutButton.addEventListener("click", () => {
    clearSession();
    form.reset();
    renderSession(null);
    feedback.textContent = "Session fermee.";
  });
}

function initTacticalPreview() {
  const image = document.querySelector("#tactical-preview");
  const overlay = document.querySelector("#tactical-overlay");
  const viewsTarget = document.querySelector("#tactical-views");
  const itemsTarget = document.querySelector("#tactical-items");
  const modeField = document.querySelector("#tactical-mode");
  const typeField = document.querySelector("#tactical-marker-type");
  const labelField = document.querySelector("#tactical-label");
  const stage = document.querySelector(".tactical-stage");

  if (!image || !overlay || !viewsTarget || !itemsTarget || !modeField || !typeField || !labelField || !stage) {
    return;
  }

  const tacticalState = {
    currentView: tacticalViews[0].id,
    items: [],
    drawing: null
  };

  function renderViews() {
    viewsTarget.innerHTML = tacticalViews
      .map((view) => `
        <article class="tactical-view ${view.id === tacticalState.currentView ? "is-active" : ""}" data-view-id="${view.id}">
          <img src="${view.src}" alt="${view.name}">
          <strong>${view.name}</strong>
        </article>
      `)
      .join("");

    viewsTarget.querySelectorAll("[data-view-id]").forEach((item) => {
      item.addEventListener("click", () => {
        tacticalState.currentView = item.getAttribute("data-view-id");
        const selectedView = tacticalViews.find((view) => view.id === tacticalState.currentView);
        if (selectedView) {
          image.src = selectedView.src;
        }
        renderViews();
        renderOverlay();
        renderItems();
      });
    });
  }

  function toPercent(event) {
    const rect = stage.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    return {
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y))
    };
  }

  function itemsForCurrentView() {
    return tacticalState.items.filter((item) => item.viewId === tacticalState.currentView);
  }

  function renderOverlay() {
    const items = itemsForCurrentView();
    const drawing = tacticalState.drawing;

    overlay.innerHTML = items
      .map((item) => {
        if (item.kind === "marker") {
          const letter = item.type === "unit" ? "U" : item.type === "target" ? "O" : "M";
          return `<span class="marker ${item.type}" style="left:${item.x}%; top:${item.y}%;" title="${item.label}">${letter}</span>`;
        }

        return `<span class="zone-box" style="left:${item.x}%; top:${item.y}%; width:${item.width}%; height:${item.height}%;" title="${item.label}"></span>`;
      })
      .join("");

    if (drawing) {
      overlay.innerHTML += `<span class="zone-box" style="left:${drawing.x}%; top:${drawing.y}%; width:${drawing.width}%; height:${drawing.height}%;"></span>`;
    }
  }

  function renderItems() {
    const items = itemsForCurrentView();

    if (!items.length) {
      itemsTarget.innerHTML = `<div class="empty-state">Aucun element place sur cette vue.</div>`;
      return;
    }

    itemsTarget.innerHTML = items
      .map((item) => `
        <article class="tactical-item">
          <strong>${item.label || (item.kind === "marker" ? "Element tactique" : "Zone tactique")}</strong>
          <span>${item.kind === "marker" ? "Marqueur" : "Zone"} - ${item.kind === "marker" ? item.type : "delimitee"}</span>
          <div class="detail-actions">
            <button class="ghost-button" type="button" data-remove-tactical="${item.id}">Supprimer</button>
          </div>
        </article>
      `)
      .join("");

    itemsTarget.querySelectorAll("[data-remove-tactical]").forEach((button) => {
      button.addEventListener("click", () => {
        if (!can("editTactical")) {
          return;
        }
        const itemId = button.getAttribute("data-remove-tactical");
        tacticalState.items = tacticalState.items.filter((item) => item.id !== itemId);
        renderOverlay();
        renderItems();
      });
    });
  }

  stage.addEventListener("click", (event) => {
    if (modeField.value !== "marker" || tacticalState.drawing || !can("editTactical")) {
      return;
    }

    const point = toPercent(event);
    tacticalState.items.push({
      id: `tk-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      viewId: tacticalState.currentView,
      kind: "marker",
      type: typeField.value,
      label: labelField.value.trim() || "Element tactique",
      x: point.x,
      y: point.y
    });
    labelField.value = "";
    renderOverlay();
    renderItems();
  });

  stage.addEventListener("mousedown", (event) => {
    if (modeField.value !== "zone" || !can("editTactical")) {
      return;
    }

    const start = toPercent(event);
    tacticalState.drawing = {
      startX: start.x,
      startY: start.y,
      x: start.x,
      y: start.y,
      width: 0,
      height: 0
    };
    renderOverlay();
  });

  window.addEventListener("mousemove", (event) => {
    if (!tacticalState.drawing) {
      return;
    }

    const point = toPercent(event);
    const x = Math.min(point.x, tacticalState.drawing.startX);
    const y = Math.min(point.y, tacticalState.drawing.startY);
    const width = Math.abs(point.x - tacticalState.drawing.startX);
    const height = Math.abs(point.y - tacticalState.drawing.startY);

    tacticalState.drawing = {
      ...tacticalState.drawing,
      x,
      y,
      width,
      height
    };
    renderOverlay();
  });

  window.addEventListener("mouseup", () => {
    if (!tacticalState.drawing) {
      return;
    }

    if (tacticalState.drawing.width > 1 && tacticalState.drawing.height > 1) {
      tacticalState.items.push({
        id: `tz-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        viewId: tacticalState.currentView,
        kind: "zone",
        label: labelField.value.trim() || "Zone tactique",
        x: tacticalState.drawing.x,
        y: tacticalState.drawing.y,
        width: tacticalState.drawing.width,
        height: tacticalState.drawing.height
      });
      labelField.value = "";
    }

    tacticalState.drawing = null;
    renderOverlay();
    renderItems();
  });

  image.src = tacticalViews[0].src;
  modeField.disabled = !can("editTactical");
  typeField.disabled = !can("editTactical");
  labelField.disabled = !can("editTactical");
  renderViews();
  renderOverlay();
  renderItems();
}

function initAdminPanel() {
  const exportPdfButton = document.querySelector("#admin-export-pdf");
  const exportJsonButton = document.querySelector("#admin-export-json");
  const clearSessionButton = document.querySelector("#admin-clear-session");
  const summaryTarget = document.querySelector("#admin-summary");
  const historyTarget = document.querySelector("#admin-history");

  if (!exportPdfButton || !exportJsonButton || !clearSessionButton || !summaryTarget || !historyTarget) {
    return;
  }

  function renderSummary() {
    const connectedSession = readSession();
    summaryTarget.innerHTML = `
      <article class="summary-card">
        <strong>${previewState.members.length}</strong>
        <span>Membres enregistres dans la V2</span>
      </article>
      <article class="summary-card">
        <strong>${previewState.crews.length}</strong>
        <span>Crews suivis</span>
      </article>
      <article class="summary-card">
        <strong>${previewState.operations.length}</strong>
        <span>Entrees operations</span>
      </article>
      <article class="summary-card">
        <strong>${previewState.history.length}</strong>
        <span>Actions historisees</span>
      </article>
      <article class="summary-card">
        <strong>${connectedSession ? connectedSession.displayName || connectedSession.username : "Aucune"}</strong>
        <span>Session active</span>
      </article>
    `;
  }

  function renderHistory() {
    historyTarget.innerHTML = previewState.history
      .slice(0, 10)
      .map((entry) => `
        <article class="history-item">
          <strong>${entry.action} - ${entry.target}</strong>
          <span>${entry.detail}</span><br>
          <small>${entry.time}</small>
        </article>
      `)
      .join("");
  }

  exportPdfButton.addEventListener("click", () => {
    if (!can("adminAccess")) {
      return;
    }
    window.print();
  });

  exportJsonButton.addEventListener("click", () => {
    if (!can("adminAccess")) {
      return;
    }
    const data = {
      members: previewState.members,
      crews: previewState.crews,
      operations: previewState.operations,
      history: previewState.history,
      session: readSession()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "hydra-command-v2-export.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  });

  clearSessionButton.addEventListener("click", () => {
    clearSession();
    window.location.reload();
  });

  exportPdfButton.classList.toggle("is-disabled", !can("adminAccess"));
  exportJsonButton.classList.toggle("is-disabled", !can("adminAccess"));
  renderSummary();
  renderHistory();
}

function boot() {
  initNavigation();
  initAuth();
  initDashboard();
  initDirectoryPreview();
  initOperationsPreview();
  initTacticalPreview();
  initAdminPanel();
}

boot();
