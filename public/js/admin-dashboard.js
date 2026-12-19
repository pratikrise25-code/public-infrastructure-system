/**
 * NagarDristi AI — NagarDristi AI Coordinator Dashboard Controller
 * Handles crew assignment, status transitions, priority overrides, and issue corrections
 */
const AdminDashboard = {
  activeComplaints: [],
  assetsList: [],
  selectedComplaintId: null,

  init() {
    this.loadSummary();
    this.loadComplaintsTable();
    this.loadAssetsTable();
  },

  refreshLanguageUI() {
    if (!window.I18n) return;
    if (this.activeComplaints && this.activeComplaints.length > 0) {
      this.filterComplaints();
    } else {
      const tbody = document.getElementById('admin-complaints-tbody');
      if (tbody) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding: 2rem; color: var(--text-dim);">${I18n.t('pipeline.noneYet')}</td></tr>`;
      }
    }
    if (this.assetsList && this.assetsList.length > 0) {
      this.renderAssetsList(this.assetsList);
    }
  },

  async loadSummary() {
    try {
      const res = await fetch('/api/admin/summary', {
        headers: window.App ? window.App.getAuthHeaders() : { 'x-user-role': 'admin', 'x-user-id': '1' }
      });
      const json = await res.json();
      if (!json.success) return;

      const data = json.data;
      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
      };

      setVal('admin-stat-total', data.totalComplaints || data.activeComplaints || 0);
      setVal('admin-stat-high-priority', data.highPriority || data.criticalComplaints || 0);
      setVal('admin-stat-in-progress', data.inProgressMaintenance || 0);
      setVal('admin-stat-completed', data.completedMaintenance || 0);
      setVal('admin-stat-active', data.activeComplaints);
      setVal('admin-stat-critical', data.criticalComplaints);
      setVal('admin-stat-ai', data.aiDetectedComplaints);
      setVal('admin-stat-health', `${data.infrastructureHealthIndex}%`);
    } catch (err) {
      console.error('Failed to load admin summary:', err);
    }
  },

  filterComplaints() {
    const searchVal = (document.getElementById('admin-complaints-search')?.value || '').toLowerCase().trim();
    const statusVal = document.getElementById('admin-status-filter')?.value || '';
    const priorityVal = document.getElementById('admin-priority-filter')?.value || '';
    const issueVal = (document.getElementById('admin-issue-filter')?.value || '').toLowerCase();

    const tbody = document.getElementById('admin-complaints-tbody');
    if (!tbody) return;

    const filtered = this.activeComplaints.filter(c => {
      const matchSearch = !searchVal || 
        c.complaint_number.toLowerCase().includes(searchVal) ||
        (c.citizen_name || '').toLowerCase().includes(searchVal) ||
        c.issue_type.toLowerCase().includes(searchVal) ||
        (c.location_name || '').toLowerCase().includes(searchVal) ||
        (c.ward_district || '').toLowerCase().includes(searchVal);

      const matchStatus = !statusVal || c.status === statusVal;
      const matchPriority = !priorityVal || (c.priority_level || 'MEDIUM') === priorityVal;
      const matchIssue = !issueVal || c.issue_type.toLowerCase().includes(issueVal);

      return matchSearch && matchStatus && matchPriority && matchIssue;
    });

    this.renderComplaintsList(filtered);
  },

  generateAiSummary(c) {
    const rawIssue = c.issue_type || 'Infrastructure defect';
    const rawLoc = c.location_name || c.ward_district || 'the reported area';
    const rawSev = c.severity || 'Medium';
    const rawAction = c.recommended_action || 'Maintenance inspection required';

    if (window.I18n && I18n.isKannada()) {
      const issueKn = I18n.translateIssue(rawIssue);
      const locKn = I18n.translateLocationLabel(c.location_id, rawLoc);
      const sevKn = I18n.translateSeverity(rawSev);
      const actionKn = I18n.translateSuggestedAction(rawAction);
      const descPart = c.description ? ` ನಾಗರಿಕರ ವರದಿ: "${c.description}".` : '';
      return `${locKn} ಹತ್ತಿರ ${issueKn} ಪತ್ತೆಯಾಗಿದೆ. ಚಿತ್ರವು ${sevKn} ತೀವ್ರತೆಯನ್ನು ಸೂಚಿಸುತ್ತದೆ.${descPart} ಸೂಚಿಸಲಾದ ಕ್ರಮ: ${actionKn}.`;
    }

    const desc = c.description ? ` Citizen reported: "${c.description}".` : '';
    return `${rawIssue} detected near ${rawLoc}. Image indicates ${rawSev.toLowerCase()} severity.${desc} Recommended action: ${rawAction}.`;
  },

  openGovtForwardModal(complaintId) {
    this.selectedComplaintId = complaintId;
    const complaint = this.activeComplaints.find(c => c.id === complaintId);
    if (!complaint) return;

    const modal = document.getElementById('govt-forward-modal');
    if (modal) {
      document.getElementById('govt-complaint-id').value = complaintId;
      const refInput = document.getElementById('govt-reference-id');
      if (refInput) refInput.value = complaint.govt_reference_id || '';
      modal.classList.add('open');
      modal.style.display = 'flex';
    }
  },

  async handleGovtForwardSubmit(e) {
    e.preventDefault();
    const complaintId = document.getElementById('govt-complaint-id').value;
    const govtReferenceId = document.getElementById('govt-reference-id').value;
    const portalName = document.getElementById('govt-portal-name').value;
    const notes = document.getElementById('govt-notes').value;

    try {
      const res = await fetch(`/api/complaints/${complaintId}/govt-forward`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...window.App.getAuthHeaders()
        },
        body: JSON.stringify({ govtReferenceId, portalName, notes })
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to link government reference.');
      }

      window.App.closeModals();
      window.App.showToast(I18n.t('toast.govtLinked', { ref: json.govtReferenceId }), 'success');
      this.loadComplaintsTable();
    } catch (err) {
      window.App.showToast(I18n.translateServerMessage(err.message), 'error');
    }
  },

  async loadComplaintsTable() {
    const tbody = document.getElementById('admin-complaints-tbody');
    if (!tbody) return;

    try {
      const res = await fetch('/api/complaints?limit=100', {
        headers: window.App ? window.App.getAuthHeaders() : { 'x-user-role': 'admin', 'x-user-id': '1' }
      });
      const json = await res.json();
      if (!json.success) return;

      this.activeComplaints = json.data || [];

      if (this.activeComplaints.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding: 2rem; color: var(--text-dim);">${I18n.t('pipeline.noneYet')}</td></tr>`;
        return;
      }

      this.filterComplaints();
    } catch (err) {
      console.error('Failed to load complaints table:', err);
    }
  },

  async loadAssetsTable() {
    const tbody = document.getElementById('assets-tbody');
    if (!tbody) return;

    try {
      const res = await fetch('/api/assets');
      const json = await res.json();
      if (!json.success) return;

      this.assetsList = json.data || [];
      this.renderAssetsList(this.assetsList);
    } catch (err) {
      console.error(err);
    }
  },

  renderAssetsList(assets) {
    const tbody = document.getElementById('assets-tbody');
    if (!tbody) return;

    tbody.innerHTML = (assets || []).map(a => `
      <tr>
        <td><strong>${a.asset_tag}</strong></td>
        <td>${a.name}</td>
        <td>${I18n.translateAssetType(a.asset_type)}</td>
        <td>${I18n.translateLocationLabel(null, 'MG Road Sector')}</td>
        <td><span class="badge-severity ${a.condition === 'Good' ? 'LOW' : a.condition === 'Fair' ? 'MEDIUM' : 'CRITICAL'}">${I18n.translateAssetCondition(a.condition)}</span></td>
        <td>${a.last_inspection_date || I18n.t('common.na')}</td>
      </tr>
    `).join('');
  },

  openAssignModal(complaintId) {
    this.selectedComplaintId = complaintId;
    App.closeModals();
    const modal = document.getElementById('admin-assign-modal');
    const hiddenId = document.getElementById('assign-complaint-id');
    const dateInput = document.getElementById('assign-scheduled-date');

    if (hiddenId) hiddenId.value = complaintId;
    if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];

    if (modal) {
      modal.classList.add('open');
      modal.style.display = 'flex';
    }
  },

  async handleAssignSubmit(e) {
    e.preventDefault();
    const complaintId = document.getElementById('assign-complaint-id')?.value || this.selectedComplaintId;
    const teamName = document.getElementById('assign-team-select')?.value;
    const scheduledDate = document.getElementById('assign-scheduled-date')?.value;
    const notes = document.getElementById('assign-notes')?.value;

    try {
      const res = await fetch(`/api/complaints/${complaintId}/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(window.App ? window.App.getAuthHeaders() : { 'x-user-role': 'admin', 'x-user-id': '1' }) },
        body: JSON.stringify({ teamName, scheduledDate, notes })
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to assign team');
      }

      App.showToast(I18n.t('toast.assignedTeam', { team: I18n.translateTeam(teamName) }), 'success');
      App.closeModals();
      this.loadSummary();
      this.loadComplaintsTable();
      if (window.HotspotMap && typeof window.HotspotMap.refreshAllMaps === 'function') {
        window.HotspotMap.refreshAllMaps();
      }
    } catch (err) {
      App.showToast(I18n.translateServerMessage(err.message), 'error');
    }
  },

  /**
   * Open the Correct Issue modal
   */
  openCorrectModal(complaintId, currentIssue, currentSeverity, currentDept) {
    this.selectedComplaintId = complaintId;
    App.closeModals();
    const modal = document.getElementById('admin-correct-modal');
    const hiddenId = document.getElementById('correct-complaint-id');
    const issueSelect = document.getElementById('correct-issue-type');
    const sevSelect = document.getElementById('correct-severity');
    const deptSelect = document.getElementById('correct-department');

    if (hiddenId) hiddenId.value = complaintId;
    if (issueSelect && currentIssue) issueSelect.value = currentIssue;
    if (sevSelect && currentSeverity) sevSelect.value = currentSeverity.toUpperCase();
    if (deptSelect && currentDept) deptSelect.value = currentDept;

    if (modal) {
      modal.classList.add('open');
      modal.style.display = 'flex';
    }
  },

  async handleCorrectIssueSubmit(e) {
    e.preventDefault();
    const complaintId = document.getElementById('correct-complaint-id')?.value || this.selectedComplaintId;
    const issueType = document.getElementById('correct-issue-type')?.value;
    const severity = document.getElementById('correct-severity')?.value;
    const department = document.getElementById('correct-department')?.value;
    const reason = document.getElementById('correct-reason')?.value;

    try {
      const res = await fetch(`/api/complaints/${complaintId}/correct-issue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(window.App ? window.App.getAuthHeaders() : { 'x-user-role': 'admin', 'x-user-id': '1' }) },
        body: JSON.stringify({ issueType, severity, department, reason })
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to correct issue');
      }

      App.showToast(I18n.isKannada() ? I18n.t('toast.issueCorrected') : (json.message || I18n.t('toast.issueCorrected')), 'success');
      App.closeModals();
      this.loadSummary();
      this.loadComplaintsTable();
      if (window.HotspotMap && typeof window.HotspotMap.refreshAllMaps === 'function') {
        window.HotspotMap.refreshAllMaps();
      }
    } catch (err) {
      App.showToast(I18n.translateServerMessage(err.message), 'error');
    }
  },

  openCompleteModal(complaintId) {
    this.selectedComplaintId = complaintId;
    App.closeModals();
    const modal = document.getElementById('admin-complete-modal');
    const hiddenId = document.getElementById('complete-complaint-id');
    if (hiddenId) hiddenId.value = complaintId;

    if (modal) {
      modal.classList.add('open');
      modal.style.display = 'flex';
    }
  },

  useSampleRepaired() {
    App.showToast(I18n.t('toast.sampleRepairedUsed'), 'info');
  },

  async handleCompleteSubmit(e) {
    e.preventDefault();
    const complaintId = document.getElementById('complete-complaint-id')?.value || this.selectedComplaintId;
    const actionTaken = document.getElementById('complete-action-taken')?.value;
    const performedBy = document.getElementById('complete-performed-by')?.value;
    const costEstimate = document.getElementById('complete-cost')?.value;
    const fileInput = document.getElementById('complete-image-input');

    const formData = new FormData();
    formData.append('actionTaken', actionTaken);
    formData.append('performedBy', performedBy);
    formData.append('costEstimate', costEstimate);

    if (fileInput && fileInput.files && fileInput.files[0]) {
      formData.append('completionImage', fileInput.files[0]);
    } else {
      formData.append('imagePath', '/assets/sample-repaired.jpg');
    }

    try {
      const res = await fetch(`/api/complaints/${complaintId}/complete`, {
        method: 'POST',
        headers: window.App ? window.App.getAuthHeaders() : { 'x-user-role': 'admin', 'x-user-id': '1' },
        body: formData
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to complete complaint');
      }

      App.showToast(I18n.t('toast.completedComplaint'), 'success');
      App.closeModals();
      this.loadSummary();
      this.loadComplaintsTable();
      if (window.HotspotMap && typeof window.HotspotMap.refreshAllMaps === 'function') {
        window.HotspotMap.refreshAllMaps();
      }
    } catch (err) {
      App.showToast(I18n.translateServerMessage(err.message), 'error');
    }
  },

  async updateStatus(complaintId, status) {
    try {
      const res = await fetch(`/api/complaints/${complaintId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(window.App ? window.App.getAuthHeaders() : { 'x-user-role': 'admin', 'x-user-id': '1' }) },
        body: JSON.stringify({ status })
      });
      const json = await res.json();
      if (json.success) {
        App.showToast(I18n.t('toast.statusUpdated', { status: I18n.translateStatus(status) }), 'success');
        this.loadSummary();
        this.loadComplaintsTable();
        if (window.HotspotMap && typeof window.HotspotMap.refreshAllMaps === 'function') {
          window.HotspotMap.refreshAllMaps();
        }
      }
    } catch (err) {
      App.showToast(I18n.t('toast.statusFailed'), 'error');
    }
  },

  renderComplaintsList(complaints) {
    const tbody = document.getElementById('admin-complaints-tbody');
    if (!tbody) return;

    if (complaints.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding: 2rem; color: var(--text-dim);">${I18n.t('pipeline.noMatches')}</td></tr>`;
      return;
    }

    // Find duplicates based on shared location and issue
    const counts = {};
    complaints.forEach(c => {
      const key = `${c.issue_type}_${c.location_id}`;
      counts[key] = (counts[key] || 0) + 1;
    });

    tbody.innerHTML = complaints.map(c => {
      const priorityLabel = c.priority_level || 'MEDIUM';
      const isOverridden = Boolean(c.is_overridden);
      const isDup = counts[`${c.issue_type}_${c.location_id}`] > 1;
      const aiSummary = this.generateAiSummary(c);
      const citizenName = (!c.citizen_name || c.citizen_name === 'Public Citizen')
        ? I18n.t('session.publicCitizen')
        : c.citizen_name;
      const issueLabel = I18n.translateIssue(c.issue_type);
      const deptLabel = I18n.translateDepartment(c.department);
      const sevLabel = I18n.translateSeverity(c.severity);
      const priorityText = I18n.translatePriority(priorityLabel);
      const statusText = I18n.translateStatus(c.status);

      return `
        <tr>
          <td>
            <strong>#${c.complaint_number}</strong>
            <div style="font-size: 0.75rem; color: var(--text-dim);">${App.formatDate(c.reported_at)}</div>
            ${c.govt_reference_id ? `<div class="badge-govt-ref" title="Official Government Reference">🏛️ ${c.govt_reference_id}</div>` : ''}
            ${isDup ? `<div class="badge-duplicate" title="${I18n.t('pipeline.possibleDup')}">${I18n.t('pipeline.possibleDup')}</div>` : ''}
          </td>
          <td>
            <div style="font-weight: 600;">${citizenName}</div>
            <div style="font-size: 0.75rem; color: var(--text-dim);">${c.citizen_phone || ''}</div>
          </td>
          <td>
            <div style="font-weight: 700; color: var(--civic-dark);">${App.getIssueEmoji(c.issue_type)} ${issueLabel}</div>
            <div style="font-size: 0.75rem; color: var(--text-dim);">${deptLabel}</div>
            <!-- AI Summary Box -->
            <div class="ai-summary-box">
              <div class="ai-summary-header">
                <span class="ai-assisted-tag" style="font-size: 0.65rem;">${I18n.t('pipeline.aiSummaryTag')}</span>
              </div>
              <div class="ai-summary-text">“${aiSummary}”</div>
            </div>
          </td>
          <td>
            <span class="badge-severity ${c.severity}">${sevLabel}</span>
          </td>
          <td>
            <div style="display: flex; flex-direction: column; gap: 3px;">
              <span class="badge-severity ${priorityLabel}">${priorityText} (${Math.round(c.priority_score || 50)}/100)</span>
              <span style="font-size: 0.7rem; color: var(--text-dim); font-weight: 600;">
                ${isOverridden ? I18n.t('pipeline.coordOverridden') : I18n.t('pipeline.aiPriorityLabel')}
              </span>
            </div>
          </td>
          <td>
            <span style="font-size: 0.85rem; color: var(--text-main);">${deptLabel}</span>
          </td>
          <td>
            <span class="badge-status ${c.status}">${statusText}</span>
          </td>
          <td>
            <div style="display: flex; gap: 4px; flex-wrap: wrap;">
              ${c.status === 'REPORTED' ? `
                <button class="btn-action-sm" onclick="AdminDashboard.openAssignModal(${c.id})" title="${I18n.t('pipeline.titleAssign')}">
                  ${I18n.t('pipeline.btnAssign')}
                </button>
              ` : ''}

              ${c.status === 'ASSIGNED' ? `
                <button class="btn-action-sm" onclick="AdminDashboard.updateStatus(${c.id}, 'IN_PROGRESS')" style="color: var(--primary-text);">
                  ${I18n.t('pipeline.btnStartWork')}
                </button>
              ` : ''}

              ${c.status === 'IN_PROGRESS' ? `
                <button class="btn-action-sm" onclick="AdminDashboard.openCompleteModal(${c.id})" style="color: var(--success); font-weight: 700;">
                  ${I18n.t('pipeline.btnComplete')}
                </button>
              ` : ''}

              <button class="btn-action-sm" onclick="AdminDashboard.openGovtForwardModal(${c.id})" title="${I18n.t('pipeline.titleGovt')}">
                ${I18n.t('pipeline.btnGovtPortal')}
              </button>

              <button class="btn-action-sm" onclick="AdminDashboard.openCorrectModal(${c.id})" title="${I18n.t('pipeline.titleOverride')}">
                ${I18n.t('pipeline.btnOverride')}
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }
};

window.AdminDashboard = AdminDashboard;
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('admin-complaints-tbody')) {
    AdminDashboard.init();
  }
});
