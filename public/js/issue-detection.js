/**
 * NagarDristi AI — Citizen-Friendly Issue Detection & 4-Step Reporting Workflow
 * 1. Upload Photo -> AI Analyzes Image -> Displays Result in Simple Language -> Citizen Confirms (YES / CHANGE)
 * 2. Select Location & Real GPS
 * 3. Short Description
 * 4. Submit Complaint
 */
const IssueDetection = {
  currentFile: null,
  currentImageUrl: null,
  latestAiResult: null,
  isConfirmed: false,
  currentGps: null,
  miniMap: null,
  miniMapMarker: null,
  lastShortAddress: null,

  init() {
    this.setupUploadHandlers();
    this.setupComplaintForm();
  },

  refreshLanguageUI() {
    if (!window.I18n) return;

    if (this.latestAiResult) {
      const resultBox = document.getElementById('ai-simple-result-box');
      const unclearBox = document.getElementById('ai-unclear-box');
      const isUnclear = this.latestAiResult.isIdentified === false ||
        this.latestAiResult.issueType === 'Unable to Identify' ||
        this.latestAiResult.issueType === 'Unclear';

      if (isUnclear && unclearBox && unclearBox.style.display !== 'none') {
        const msgEl = document.getElementById('ai-unclear-text');
        if (msgEl) {
          msgEl.textContent = this.getUnclearMessage(this.latestAiResult.message);
        }
      } else if (!isUnclear && resultBox && resultBox.style.display !== 'none') {
        const wasConfirmed = this.isConfirmed;
        this.renderSimpleResult(this.latestAiResult);
        if (wasConfirmed) {
          const yesBtn = document.getElementById('btn-confirm-yes');
          if (yesBtn) {
            yesBtn.innerHTML = I18n.t('report.btnConfirmed');
            yesBtn.style.background = '#15803d';
          }
        }
      }
    }

    const gpsBtn = document.getElementById('btn-use-gps');
    if (gpsBtn) {
      if (this.currentGps) {
        gpsBtn.innerHTML = `<span>✅</span> ${I18n.t('report.gpsActive')}`;
      } else {
        gpsBtn.innerHTML = I18n.t('report.useMyLocation');
      }
    }

    if (this.currentGps) {
      const statusIndicator = document.getElementById('gps-status-indicator');
      const accuracyBadge = document.getElementById('gps-accuracy-badge');
      const addressEl = document.getElementById('gps-resolved-address');
      const gpsOpt = document.getElementById('dynamic-gps-option');

      if (statusIndicator) {
        statusIndicator.textContent = `${I18n.t('report.gpsPinpointed')} (${I18n.translateGpsSource(this.currentGps.source)})`;
      }
      if (accuracyBadge) {
        accuracyBadge.textContent = I18n.t('report.gpsAccuracy', { meters: this.currentGps.accuracy });
      }
      if (addressEl && this.lastShortAddress) {
        addressEl.innerHTML = `<strong>${I18n.t('report.pinpointedAddress')}</strong> ${this.lastShortAddress} <br><span style="font-size: 0.78rem; color: var(--text-dim);">${this.currentGps.address || ''}</span>`;
      }
      if (gpsOpt && this.lastShortAddress) {
        gpsOpt.textContent = `${I18n.t('report.detectedPrefix')} ${this.lastShortAddress}`;
      }
    }
  },

  getUnclearMessage(rawMsg) {
    if (!window.I18n) return rawMsg;
    if (!I18n.isKannada() && rawMsg) return rawMsg;
    return I18n.t('report.unclearDefaultMsg');
  },

  setupUploadHandlers() {
    const dropZone = document.getElementById('upload-dropzone');
    const fileInput = document.getElementById('file-upload-input');
    const selectBtn = document.getElementById('btn-select-file');

    if (!dropZone || !fileInput) return;

    if (selectBtn) {
      selectBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.click();
      });
    }

    dropZone.addEventListener('click', () => {
      fileInput.click();
    });

    ['dragenter', 'dragover'].forEach(eventName => {
      dropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropZone.classList.add('dragover');
      });
    });

    ['dragleave', 'drop'].forEach(eventName => {
      dropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropZone.classList.remove('dragover');
      });
    });

    dropZone.addEventListener('drop', (e) => {
      const files = e.dataTransfer.files;
      if (files && files.length > 0) {
        this.handleFileSelected(files[0]);
      }
    });

    fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files.length > 0) {
        this.handleFileSelected(e.target.files[0]);
      }
    });
  },

  /**
   * Clears previous detection results, confidences, and form fields
   * Ensures new image starts completely fresh with no stale prediction reused.
   */
  clearPreviousAiState() {
    this.latestAiResult = null;
    this.isConfirmed = false;

    // Reset auto-filled form fields
    const issueInput = document.getElementById('complaint-issue-type');
    const sevInput = document.getElementById('complaint-severity');
    const deptInput = document.getElementById('complaint-department');
    const actionInput = document.getElementById('complaint-suggested-action');
    const descInput = document.getElementById('complaint-description');

    if (issueInput) issueInput.value = '';
    if (sevInput) sevInput.value = '';
    if (deptInput) deptInput.value = '';
    if (actionInput) actionInput.value = '';
    if (descInput) descInput.value = '';

    const aiBox = document.getElementById('ai-simple-result-box');
    if (aiBox) aiBox.style.display = 'none';

    const unclearBox = document.getElementById('ai-unclear-box');
    if (unclearBox) unclearBox.style.display = 'none';

    const wrapper = document.getElementById('category-selector-wrapper');
    if (wrapper) wrapper.style.display = 'none';

    const yesBtn = document.getElementById('btn-confirm-yes');
    if (yesBtn) {
      yesBtn.innerHTML = window.I18n ? I18n.t('report.btnYes') : '✓ YES';
      yesBtn.style.background = '';
    }
  },

  removeOrRetakePhoto() {
    this.currentFile = null;
    this.currentImageUrl = null;
    this.clearPreviousAiState();

    const preview = document.getElementById('image-preview-container');
    if (preview) preview.style.display = 'none';
    const previewImg = document.getElementById('image-preview-element');
    if (previewImg) previewImg.src = '';

    const analyzingBox = document.getElementById('ai-analyzing-box');
    if (analyzingBox) analyzingBox.style.display = 'none';

    const fileInput = document.getElementById('file-upload-input');
    if (fileInput) {
      fileInput.value = '';
      fileInput.click();
    }
  },

  handleFileSelected(file) {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      App.showToast(I18n.t('toast.validImageFormat'), 'error');
      return;
    }

    const maxSize = 15 * 1024 * 1024;
    if (file.size > maxSize) {
      App.showToast(I18n.t('toast.imageTooLarge'), 'error');
      return;
    }

    // Clear previous state before analyzing new image
    this.clearPreviousAiState();

    this.currentFile = file;

    const reader = new FileReader();
    reader.onload = (e) => {
      this.displayPreview(e.target.result, file.name, (file.size / 1024).toFixed(1) + ' KB');
      this.runAiAnalysis();
    };
    reader.readAsDataURL(file);
  },

  displayPreview(src, filename, sizeLabel) {
    const previewContainer = document.getElementById('image-preview-container');
    const previewImg = document.getElementById('image-preview-element');
    const previewName = document.getElementById('preview-file-name');
    const previewSize = document.getElementById('preview-file-size');

    if (previewImg) previewImg.src = src;
    if (previewName) previewName.textContent = filename || 'photo.jpg';
    if (previewSize) previewSize.textContent = sizeLabel || '';
    if (previewContainer) previewContainer.style.display = 'block';

    // Hide previous detection or unclear boxes
    document.getElementById('ai-simple-result-box')?.setAttribute('style', 'display: none;');
    document.getElementById('ai-unclear-box')?.setAttribute('style', 'display: none;');
  },

  /**
   * Run AI Image Analysis with "Analyzing Image..." indicator
   */
  async runAiAnalysis() {
    const analyzingBox = document.getElementById('ai-analyzing-box');
    const resultBox = document.getElementById('ai-simple-result-box');
    const unclearBox = document.getElementById('ai-unclear-box');

    if (analyzingBox) analyzingBox.style.display = 'flex';
    if (resultBox) resultBox.style.display = 'none';
    if (unclearBox) unclearBox.style.display = 'none';

    try {
      const formData = new FormData();
      if (this.currentFile) {
        formData.append('image', this.currentFile);
      } else {
        if (analyzingBox) analyzingBox.style.display = 'none';
        return;
      }

      const response = await fetch('/api/ai/analyze-image', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || result.details || 'Analysis failed');
      }

      const data = result.data;
      this.latestAiResult = data;
      this.currentImageUrl = data.imageUrl;

      // Handle explicit Unable to Identify or uncertain result
      if (data.isIdentified === false || data.issueType === 'Unable to Identify' || data.issueType === 'Unclear') {
        if (resultBox) resultBox.style.display = 'none';
        if (unclearBox) {
          unclearBox.style.display = 'block';
          const msgEl = document.getElementById('ai-unclear-text');
          if (msgEl) {
            msgEl.textContent = this.getUnclearMessage(data.message);
          }
          if (typeof unclearBox.scrollIntoView === 'function') {
            unclearBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }
        App.showToast(I18n.t('toast.issueUnclear'), 'warning');
      } else {
        // High confidence detection: render simple language result
        if (unclearBox) unclearBox.style.display = 'none';
        this.renderSimpleResult(data);
        this.autoFillForm(data);
        const translatedIssue = I18n.translateIssue(data.simpleIssue || data.issueType);
        App.showToast(I18n.t('toast.issueDetected', { issue: translatedIssue, confidence: data.confidence }), 'success');
      }

    } catch (err) {
      console.error('AI Analysis failed:', err);
      if (resultBox) resultBox.style.display = 'none';
      if (unclearBox) {
        unclearBox.style.display = 'block';
        const msgEl = document.getElementById('ai-unclear-text');
        if (msgEl) {
          msgEl.textContent = I18n.t('report.unclearDefaultMsg');
        }
      }
      App.showToast(I18n.t('toast.issueUnclear'), 'warning');
    } finally {
      if (analyzingBox) analyzingBox.style.display = 'none';
    }
  },

  /**
   * Render AI Result in Simple Language (English or Kannada)
   */
  renderSimpleResult(data) {
    const box = document.getElementById('ai-simple-result-box');
    if (!box) return;

    box.style.display = 'block';

    const titleEl = document.getElementById('simple-detected-title');
    const confVal = document.getElementById('simple-conf-value');
    const confBadge = document.getElementById('simple-confidence-badge');
    const sevVal = document.getElementById('simple-severity-value');
    const actionVal = document.getElementById('simple-action-value');
    const expEl = document.getElementById('simple-detected-explanation');

    const rawIssue = data.simpleIssue || data.issueType;
    const rawConf = Math.round(data.confidence || 90);
    const rawSev = data.severity || 'Medium';
    const rawAction = data.suggestedAction || 'Road maintenance required';
    const rawExp = data.explanation || data.description || 'Public infrastructure defect detected.';

    if (titleEl) titleEl.textContent = I18n.translateIssue(rawIssue);
    if (confVal) confVal.textContent = `${rawConf}%`;
    if (confBadge) confBadge.textContent = `${rawConf}% ${I18n.t('report.confidenceSuffix')}`;
    if (sevVal) sevVal.textContent = I18n.translateSeverity(rawSev);
    if (actionVal) actionVal.textContent = I18n.translateSuggestedAction(rawAction);
    if (expEl) expEl.textContent = I18n.translateAiExplanation(rawIssue, rawExp);

    // Reset confirmation button state
    const yesBtn = document.getElementById('btn-confirm-yes');
    if (yesBtn) {
      yesBtn.innerHTML = this.isConfirmed ? I18n.t('report.btnConfirmed') : I18n.t('report.btnYes');
      yesBtn.style.opacity = '1';
      yesBtn.style.background = this.isConfirmed ? '#15803d' : '';
    }

    const wrapper = document.getElementById('category-selector-wrapper');
    if (wrapper) wrapper.style.display = 'none';

    if (typeof box.scrollIntoView === 'function') {
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  },

  /**
   * Citizen Confirmation: YES
   */
  confirmIssue() {
    this.isConfirmed = true;
    const yesBtn = document.getElementById('btn-confirm-yes');
    if (yesBtn) {
      yesBtn.innerHTML = I18n.t('report.btnConfirmed');
      yesBtn.style.background = '#15803d';
    }

    App.showToast(I18n.t('toast.issueConfirmed'), 'success');

    // Smoothly scroll to Step 2 (Select Location)
    const locSelect = document.getElementById('complaint-location-select');
    if (locSelect) {
      if (typeof locSelect.scrollIntoView === 'function') {
        locSelect.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      if (typeof locSelect.focus === 'function') {
        locSelect.focus();
      }
    }
  },

  /**
   * Citizen Confirmation: CHANGE
   */
  toggleChangeIssue() {
    const wrapper = document.getElementById('category-selector-wrapper');
    if (!wrapper) return;
    wrapper.style.display = wrapper.style.display === 'none' ? 'block' : 'none';
  },

  /**
   * Opens manual category picker when AI cannot identify the image
   */
  showManualCategoryPick() {
    const box = document.getElementById('ai-simple-result-box');
    const unclearBox = document.getElementById('ai-unclear-box');
    if (unclearBox) unclearBox.style.display = 'none';
    if (box) {
      box.style.display = 'block';
      const wrapper = document.getElementById('category-selector-wrapper');
      if (wrapper) {
        wrapper.style.display = 'block';
        if (typeof wrapper.scrollIntoView === 'function') {
          wrapper.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    }
  },

  /**
   * Citizen selects or corrects an issue category from the controlled categories list
   */
  selectCategory(category) {
    const metadata = {
      'Pothole': { severity: 'High', action: 'Road maintenance required', dept: 'Roads & Bridges', exp: 'Road surface cavity observed that can cause vehicle damage or accidents.' },
      'Road crack': { severity: 'Medium', action: 'Road maintenance required', dept: 'Roads & Bridges', exp: 'Pavement distress fissures detected. Bitumen sealing required to prevent water penetration.' },
      'Broken streetlight': { severity: 'High', action: 'Electrical repair required', dept: 'Electrical & Lighting', exp: 'Unlit or physically damaged street luminaire compromising night-time visibility and safety.' },
      'Damaged footpath': { severity: 'Medium', action: 'Footpath restoration required', dept: 'Roads & Bridges', exp: 'Broken, uneven, or displaced footpath paving creating a tripping hazard for pedestrians.' },
      'Garbage/waste': { severity: 'Medium', action: 'Sanitation clearance required', dept: 'Public Works & Sanitation', exp: 'Unsanctioned trash accumulation blocking the public road or sidewalk.' },
      'Water leakage': { severity: 'High', action: 'Pipe repair required', dept: 'Water & Sewerage', exp: 'Pressurized water pipe leakage overflowing onto the road and eroding foundation.' },
      'Damaged drainage': { severity: 'High', action: 'Drainage repair required', dept: 'Water & Sewerage', exp: 'Broken drain chamber or clogged stormwater culvert causing drainage overflow.' },
      'Broken public infrastructure': { severity: 'High', action: 'Public infrastructure repair required', dept: 'Municipal Works', exp: 'Damaged public guardrail, pedestrian barrier, bus shelter, or civic installation.' },
      'Damaged road sign': { severity: 'Medium', action: 'Sign replacement required', dept: 'Traffic & Safety', exp: 'Damaged, missing, or bent road direction/safety sign obstructing vehicular guidance.' },
      'Other visible infrastructure damage': { severity: 'Medium', action: 'Maintenance inspection required', dept: 'Municipal Works', exp: 'Visible wear or defect on municipal infrastructure asset requiring maintenance attention.' }
    };

    const item = metadata[category] || metadata['Other visible infrastructure damage'];

    const updated = {
      isIdentified: true,
      issueType: category,
      simpleIssue: category,
      confidence: 96,
      severity: item.severity,
      suggestedAction: item.action,
      department: item.dept,
      description: item.exp,
      explanation: item.exp,
      provider: 'AI-Assisted Detection (Citizen Calibrated)'
    };

    this.latestAiResult = updated;

    const unclearBox = document.getElementById('ai-unclear-box');
    if (unclearBox) unclearBox.style.display = 'none';

    this.renderSimpleResult(updated);
    this.autoFillForm(updated);
    this.confirmIssue();

    App.showToast(I18n.t('toast.issueSelected', { issue: I18n.translateIssue(category) }), 'info');
  },

  autoFillForm(data) {
    const issueInput = document.getElementById('complaint-issue-type');
    const sevInput = document.getElementById('complaint-severity');
    const deptInput = document.getElementById('complaint-department');
    const actionInput = document.getElementById('complaint-suggested-action');
    const descInput = document.getElementById('complaint-description');

    if (issueInput) issueInput.value = data.issueType || data.simpleIssue;
    if (sevInput) sevInput.value = data.severity || 'High';
    if (deptInput) deptInput.value = data.department || 'Roads & Bridges';
    if (actionInput) actionInput.value = data.suggestedAction || 'Road maintenance required';

    if (descInput && !descInput.value) {
      descInput.value = I18n.translateAiExplanation(data.issueType || data.simpleIssue, data.explanation || data.description || '');
    }
  },

  /**
   * REAL-TIME LAPTOP & MOBILE GEOLOCATION ENGINE (Never fabricates coordinates)
   */
  getBrowserPosition(options) {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, options);
    });
  },

  showGpsError(errorKey) {
    const statusContainer = document.getElementById('gps-status-container');
    const statusIndicator = document.getElementById('gps-status-indicator');
    const accuracyBadge = document.getElementById('gps-accuracy-badge');
    const addressEl = document.getElementById('gps-resolved-address');
    const errorBox = document.getElementById('gps-error-box');
    const errorText = document.getElementById('gps-error-text');
    const gpsBtn = document.getElementById('btn-use-gps');

    const msg = I18n.t(errorKey);
    if (statusContainer) statusContainer.style.display = 'block';
    if (statusIndicator) {
      statusIndicator.textContent = `⚠️ ${I18n.t('common.error')}`;
      statusIndicator.style.color = 'var(--danger)';
    }
    if (accuracyBadge) accuracyBadge.style.display = 'none';
    if (addressEl) addressEl.innerHTML = '';
    if (errorBox) errorBox.style.display = 'block';
    if (errorText) errorText.textContent = msg;

    if (gpsBtn) {
      gpsBtn.disabled = false;
      gpsBtn.innerHTML = I18n.t('report.useMyLocation');
    }
    App.showToast(msg, 'warning');
  },

  async useCurrentLocation() {
    const gpsBtn = document.getElementById('btn-use-gps');
    const statusContainer = document.getElementById('gps-status-container');
    const statusIndicator = document.getElementById('gps-status-indicator');
    const accuracyBadge = document.getElementById('gps-accuracy-badge');
    const addressEl = document.getElementById('gps-resolved-address');
    const errorBox = document.getElementById('gps-error-box');

    if (window.isSecureContext === false) {
      this.showGpsError('report.gpsHttpsError');
      return;
    }

    if (!navigator.geolocation || typeof navigator.geolocation.getCurrentPosition !== 'function') {
      this.showGpsError('report.gpsUnsupportedError');
      return;
    }

    if (gpsBtn) {
      gpsBtn.disabled = true;
      gpsBtn.innerHTML = `<span>⏳</span> ${I18n.t('report.detectingGps')}`;
    }

    if (statusContainer) statusContainer.style.display = 'block';
    if (errorBox) errorBox.style.display = 'none';
    if (accuracyBadge) accuracyBadge.style.display = 'none';
    if (statusIndicator) {
      statusIndicator.textContent = I18n.t('report.acquiringGps');
      statusIndicator.style.color = 'var(--primary-text)';
    }
    if (addressEl) {
      addressEl.innerHTML = `<em>${I18n.t('report.gpsSearching')}</em>`;
    }

    let position = null;
    let lastError = null;

    // Attempt 1: High-accuracy GPS (mobile & newer laptops)
    try {
      position = await this.getBrowserPosition({
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      });
    } catch (err) {
      lastError = err;
      // Attempt 2: Laptop Wi-Fi / OS Location Services fallback on TIMEOUT (3) or POSITION_UNAVAILABLE (2)
      if (err && err.code !== 1) {
        if (addressEl) {
          addressEl.innerHTML = `<em>${I18n.t('report.gpsRetryWifi')}</em>`;
        }
        try {
          position = await this.getBrowserPosition({
            enableHighAccuracy: false,
            timeout: 12000,
            maximumAge: 300000
          });
        } catch (err2) {
          lastError = err2;
        }
      }
    }

    if (position && position.coords && Number.isFinite(position.coords.latitude) && Number.isFinite(position.coords.longitude)) {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      const acc = Math.round(position.coords.accuracy || 25);
      await this.applyCoordinates(lat, lng, acc, 'Device GPS Sensor');
      if (gpsBtn) {
        gpsBtn.disabled = false;
        gpsBtn.innerHTML = `<span>✅</span> ${I18n.t('report.gpsActive')}`;
      }
      App.showToast(I18n.t('toast.locationNear', { lat: lat.toFixed(4), lng: lng.toFixed(4) }), 'success');
      return;
    }

    // Explicit honest failure — never invent hardcoded coordinates
    if (lastError && lastError.code === 1) {
      this.showGpsError('report.gpsDeniedError');
    } else if (lastError && lastError.code === 3) {
      this.showGpsError('report.gpsTimeoutError');
    } else {
      this.showGpsError('report.gpsUnavailableError');
    }
  },

  pickLocationOnMap() {
    const statusContainer = document.getElementById('gps-status-container');
    const errorBox = document.getElementById('gps-error-box');
    const mapWrapper = document.getElementById('gps-mini-map-wrapper');
    const statusIndicator = document.getElementById('gps-status-indicator');
    const accuracyBadge = document.getElementById('gps-accuracy-badge');
    const addressEl = document.getElementById('gps-resolved-address');

    if (statusContainer) statusContainer.style.display = 'block';
    if (errorBox) errorBox.style.display = 'none';
    if (mapWrapper) mapWrapper.style.display = 'block';

    if (this.currentGps && Number.isFinite(this.currentGps.lat) && Number.isFinite(this.currentGps.lng)) {
      this.renderMiniMap(this.currentGps.lat, this.currentGps.lng, true);
    } else {
      // Center map viewport for user interaction WITHOUT recording coordinates until user clicks or drags pin
      if (statusIndicator) {
        statusIndicator.textContent = I18n.t('report.pinOnMap');
        statusIndicator.style.color = 'var(--primary-text)';
      }
      if (accuracyBadge) accuracyBadge.style.display = 'none';
      if (addressEl) addressEl.innerHTML = `<em>${I18n.t('report.gpsPinPending')}</em>`;
      this.renderMiniMap(12.9716, 77.5946, false);
    }
    App.showToast(I18n.t('toast.mapPinHint'), 'info');
  },

  async applyCoordinates(lat, lng, accuracy = 15, source = 'Device GPS Sensor') {
    this.currentGps = { lat, lng, accuracy, source, confirmed: true };

    const statusContainer = document.getElementById('gps-status-container');
    const errorBox = document.getElementById('gps-error-box');
    const mapWrapper = document.getElementById('gps-mini-map-wrapper');
    const statusIndicator = document.getElementById('gps-status-indicator');
    const accuracyBadge = document.getElementById('gps-accuracy-badge');
    const addressEl = document.getElementById('gps-resolved-address');
    const locSelect = document.getElementById('complaint-location-select');

    if (statusContainer) statusContainer.style.display = 'block';
    if (errorBox) errorBox.style.display = 'none';
    if (mapWrapper) mapWrapper.style.display = 'block';

    if (statusIndicator) {
      statusIndicator.textContent = `${I18n.t('report.gpsPinpointed')} (${I18n.translateGpsSource(source)})`;
      statusIndicator.style.color = 'var(--success)';
    }
    if (accuracyBadge) {
      accuracyBadge.style.display = 'inline-block';
      accuracyBadge.textContent = I18n.t('report.gpsAccuracy', { meters: accuracy });
    }

    let resolvedAddress = `Coordinates: ${lat.toFixed(5)}° N, ${lng.toFixed(5)}° E`;
    let shortAddress = `GPS Spot (${lat.toFixed(4)}, ${lng.toFixed(4)})`;

    // Fetch server reverse geocoding via OpenStreetMap
    try {
      const res = await fetch(`/api/geolocation/reverse?lat=${lat}&lng=${lng}`);
      const data = await res.json();
      if (data.success) {
        resolvedAddress = data.address || resolvedAddress;
        shortAddress = data.shortAddress || shortAddress;
      }
    } catch (err) {
      console.warn('Reverse geocode error:', err);
    }

    this.currentGps.address = resolvedAddress;
    this.lastShortAddress = shortAddress;

    if (addressEl) {
      addressEl.innerHTML = `<strong>${I18n.t('report.pinpointedAddress')}</strong> ${shortAddress} <br><span style="font-size: 0.78rem; color: var(--text-dim);">${resolvedAddress}</span>`;
    }

    if (locSelect) {
      let gpsOption = document.getElementById('dynamic-gps-option');
      if (!gpsOption) {
        gpsOption = document.createElement('option');
        gpsOption.id = 'dynamic-gps-option';
        locSelect.insertBefore(gpsOption, locSelect.options[1]);
      }
      gpsOption.value = 'gps-custom';
      gpsOption.textContent = `${I18n.t('report.detectedPrefix')} ${shortAddress}`;
      locSelect.value = 'gps-custom';
    }

    this.renderMiniMap(lat, lng, true);
  },

  renderMiniMap(lat, lng, placeMarker = true) {
    const mapEl = document.getElementById('gps-mini-map');
    if (!mapEl || typeof L === 'undefined') return;

    if (!this.miniMap) {
      this.miniMap = L.map('gps-mini-map', {
        center: [lat, lng],
        zoom: placeMarker ? 16 : 13,
        zoomControl: true,
        attributionControl: false
      });

      const tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19
      });
      tileLayer.on('tileerror', (e) => {
        e.tile.src = `https://a.tile.openstreetmap.fr/hot/${e.coords.z}/${e.coords.x}/${e.coords.y}.png`;
      });
      tileLayer.addTo(this.miniMap);

      const pinIcon = L.divIcon({
        className: 'custom-gps-pin',
        html: `<div style="background: #dc2626; width: 28px; height: 28px; border-radius: 50%; border: 3px solid #fff; box-shadow: 0 2px 6px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: #fff; font-size: 14px; font-weight: bold; cursor: grab;">📍</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      if (placeMarker) {
        this.miniMapMarker = L.marker([lat, lng], { draggable: true, icon: pinIcon }).addTo(this.miniMap);
        this.miniMapMarker.on('dragend', async (e) => {
          const newPos = e.target.getLatLng();
          await this.applyCoordinates(newPos.lat, newPos.lng, 5, 'Pin Repositioned');
        });
      }

      this.miniMap.on('click', async (e) => {
        if (!this.miniMapMarker) {
          this.miniMapMarker = L.marker([e.latlng.lat, e.latlng.lng], { draggable: true, icon: pinIcon }).addTo(this.miniMap);
          this.miniMapMarker.on('dragend', async (ev) => {
            const pos = ev.target.getLatLng();
            await this.applyCoordinates(pos.lat, pos.lng, 5, 'Pin Repositioned');
          });
        } else {
          this.miniMapMarker.setLatLng(e.latlng);
        }
        await this.applyCoordinates(e.latlng.lat, e.latlng.lng, 5, 'Map Clicked');
      });
    } else {
      this.miniMap.setView([lat, lng], placeMarker ? 16 : 13);
      if (placeMarker) {
        if (!this.miniMapMarker) {
          const pinIcon = L.divIcon({
            className: 'custom-gps-pin',
            html: `<div style="background: #dc2626; width: 28px; height: 28px; border-radius: 50%; border: 3px solid #fff; box-shadow: 0 2px 6px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: #fff; font-size: 14px; font-weight: bold; cursor: grab;">📍</div>`,
            iconSize: [28, 28],
            iconAnchor: [14, 14]
          });
          this.miniMapMarker = L.marker([lat, lng], { draggable: true, icon: pinIcon }).addTo(this.miniMap);
          this.miniMapMarker.on('dragend', async (ev) => {
            const pos = ev.target.getLatLng();
            await this.applyCoordinates(pos.lat, pos.lng, 5, 'Pin Repositioned');
          });
        } else {
          this.miniMapMarker.setLatLng([lat, lng]);
        }
      }
    }

    [50, 150, 300].forEach(d => setTimeout(() => {
      if (this.miniMap) this.miniMap.invalidateSize();
    }, d));
  },

  clearGps() {
    this.currentGps = null;
    this.lastShortAddress = null;
    const container = document.getElementById('gps-status-container');
    if (container) container.style.display = 'none';
    const errorBox = document.getElementById('gps-error-box');
    if (errorBox) errorBox.style.display = 'none';
    const mapWrapper = document.getElementById('gps-mini-map-wrapper');
    if (mapWrapper) mapWrapper.style.display = 'none';
    const dynamicOpt = document.getElementById('dynamic-gps-option');
    if (dynamicOpt) dynamicOpt.remove();
    const locSelect = document.getElementById('complaint-location-select');
    if (locSelect) locSelect.selectedIndex = 0;
    const gpsBtn = document.getElementById('btn-use-gps');
    if (gpsBtn) {
      gpsBtn.disabled = false;
      gpsBtn.innerHTML = I18n.t('report.useMyLocation');
    }
  },

  setupComplaintForm() {
    const form = document.getElementById('citizen-complaint-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (!this.currentImageUrl && !this.currentFile) {
        App.showToast(I18n.t('toast.uploadFirst'), 'warning');
        return;
      }

      const issueType = document.getElementById('complaint-issue-type')?.value || '';
      if (!issueType || issueType === 'Unable to Identify' || issueType === 'Unclear') {
        App.showToast(I18n.t('toast.confirmIssueStep1'), 'warning');
        const aiBox = document.getElementById('ai-simple-result-box');
        if (aiBox && typeof aiBox.scrollIntoView === 'function') {
          aiBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        return;
      }

      const locationSelect = document.getElementById('complaint-location-select');
      const manualInput = document.getElementById('complaint-manual-location');
      const manualAddress = (manualInput?.value || '').trim();
      const hasWardSelection = Boolean(locationSelect && locationSelect.value && locationSelect.value !== 'gps-custom');
      const hasConfirmedGps = Boolean(this.currentGps && this.currentGps.confirmed && Number.isFinite(this.currentGps.lat) && Number.isFinite(this.currentGps.lng));

      if (!hasWardSelection && !hasConfirmedGps && !manualAddress) {
        App.showToast(I18n.t('toast.selectLocationStep2'), 'warning');
        locationSelect?.focus();
        return;
      }

      const submitBtn = document.getElementById('btn-submit-complaint');
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>⏳</span> ${I18n.t('report.submittingBtn')}`;

      try {
        const severity = document.getElementById('complaint-severity')?.value || 'High';
        const department = document.getElementById('complaint-department')?.value || 'Roads & Bridges';
        const recommendedAction = document.getElementById('complaint-suggested-action')?.value || 'Road maintenance required';
        let description = document.getElementById('complaint-description')?.value || `Citizen reported ${issueType}.`;
        if (manualAddress && !description.includes(manualAddress)) {
          description = `[Location: ${manualAddress}] ${description}`;
        }

        const payload = {
          userId: App.currentUser.id,
          issueType,
          severity,
          department,
          recommendedAction,
          locationId: hasWardSelection ? locationSelect.value : null,
          manualAddress: manualAddress || null,
          description,
          citizenName: App.currentUser.name,
          citizenPhone: App.currentUser.phone,
          citizenEmail: App.currentUser.email,
          imageUrl: this.currentImageUrl || '',
          isAiAssisted: true,
          aiConfidence: this.latestAiResult ? this.latestAiResult.confidence : 92.0,
          aiProvider: this.latestAiResult?.provider || 'AI-Assisted Detection'
        };

        if (hasConfirmedGps) {
          payload.latitude = this.currentGps.lat;
          payload.longitude = this.currentGps.lng;
          payload.address = manualAddress ? `${manualAddress} (${this.currentGps.address})` : this.currentGps.address;
        } else if (manualAddress) {
          payload.address = manualAddress;
        }

        const response = await fetch('/api/complaints', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-user-id': String(App.currentUser.id)
          },
          body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.error || 'Failed to submit complaint');
        }

        App.currentUser.complaintCount = result.userComplaintCount;
        const counterEl = document.getElementById('current-user-counter');
        if (counterEl) counterEl.textContent = `${result.userComplaintCount} ${I18n.t('session.reportsSuffix')}`;

        const mapCountBadge = document.getElementById('my-map-reports-count');
        if (mapCountBadge) mapCountBadge.textContent = result.userComplaintCount;

        const priorityLevel = result.priority?.priorityLevel || 'MEDIUM';

        App.showToast(I18n.t('toast.complaintRegistered', {
          ticket: result.complaintNumber,
          priority: I18n.translatePriority(priorityLevel)
        }), 'success');

        form.reset();
        document.getElementById('ai-simple-result-box').style.display = 'none';
        document.getElementById('image-preview-container').style.display = 'none';
        document.getElementById('ai-unclear-box').style.display = 'none';
        this.clearGps();
        this.currentFile = null;
        this.currentImageUrl = null;
        this.clearPreviousAiState();

        if (window.HotspotMap && typeof window.HotspotMap.refreshAllMaps === 'function') {
          window.HotspotMap.refreshAllMaps();
        }

        setTimeout(() => {
          App.switchTab('my-complaints-tab');
        }, 1200);

      } catch (err) {
        console.error('Submission failed:', err);
        App.showToast(I18n.t('toast.submissionFailed', { err: err.message }), 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>${I18n.t('report.submitBtn')}</span>`;
      }
    });
  }
};

window.IssueDetection = IssueDetection;
document.addEventListener('DOMContentLoaded', () => IssueDetection.init());
