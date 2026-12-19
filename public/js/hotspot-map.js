/**
 * NagarDristi AI — Geospatial Maintenance Hotspot Map Controller
 * Features:
 *  - OpenStreetMap tiles (Zero API keys required)
 *  - Personal "My Map" tab: citizen's own reported complaints + optional AI hotspot clusters
 *  - City-wide "Hotspot Map": coordinator view of municipal complaints and defect clusters
 *  - Issue Type, Priority, Status, and Date filters with Legend, Loading, and Empty states
 *  - Strict coordinate validation & deduplication (never invents coordinates or duplicates)
 */
const HotspotMap = {
  citizenMap: null,
  citizenMarkersLayer: null,
  citizenHotspotLayer: null,
  showCitizenHotspotOverlay: true,

  cityMap: null,
  cityMarkersLayer: null,
  cityHotspotsLayer: null,
  allCityComplaints: [],
  allCityHotspots: [],
  lastCitizenComplaints: [],
  lastCitizenHotspots: [],

  init() {
    const citizenEl = document.getElementById('my-citizen-map') || document.getElementById('infrastructure-map');
    if (citizenEl && citizenEl.offsetParent !== null) {
      this.initCitizenMap();
    }
  },

  getPriorityColor(priorityLevel) {
    const level = String(priorityLevel || 'MEDIUM').toUpperCase();
    if (level === 'CRITICAL') return '#dc2626';
    if (level === 'HIGH') return '#ea580c';
    if (level === 'LOW') return '#16a34a';
    return '#2563eb';
  },

  hasValidCoordinates(complaint) {
    if (!complaint || !complaint.location) return false;
    const lat = Number(complaint.location.latitude);
    const lng = Number(complaint.location.longitude);
    return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  },

  deduplicateComplaints(complaints) {
    const seen = new Map();
    (complaints || []).forEach(c => {
      if (!c) return;
      const key = c.id != null ? `id:${c.id}` : `num:${c.complaintNumber}`;
      if (!seen.has(key)) {
        seen.set(key, c);
      }
    });
    return Array.from(seen.values());
  },

  extractDateKey(dateStr) {
    if (!dateStr) return '';
    const str = String(dateStr).trim();
    // Matches YYYY-MM-DD prefix from SQLite/ISO timestamps
    const isoMatch = str.match(/^(\d{4}-\d{2}-\d{2})/);
    if (isoMatch) return isoMatch[1];
    const d = new Date(str);
    if (Number.isNaN(d.getTime())) return '';
    return d.toISOString().slice(0, 10);
  },

  filterComplaintsList(complaints, prefix) {
    const issueVal = document.getElementById(`${prefix}-issue-filter`)?.value || 'ALL';
    const priorityVal = document.getElementById(`${prefix}-priority-filter`)?.value || 'ALL';
    const statusVal = document.getElementById(`${prefix}-status-filter`)?.value || 'ALL';
    const dateVal = document.getElementById(`${prefix}-date-filter`)?.value || '';

    return this.deduplicateComplaints(complaints).filter(c => {
      if (!this.hasValidCoordinates(c)) return false;

      if (issueVal !== 'ALL' && c.issueType !== issueVal) return false;
      const pLevel = String(c.priority?.level || 'MEDIUM').toUpperCase();
      if (priorityVal !== 'ALL' && pLevel !== priorityVal) return false;
      if (statusVal !== 'ALL' && c.status !== statusVal) return false;
      if (dateVal && this.extractDateKey(c.reportedAt) !== dateVal) return false;

      return true;
    });
  },

  setLoading(elementId, isLoading) {
    const el = document.getElementById(elementId);
    if (el) el.style.display = isLoading ? 'flex' : 'none';
  },

  refreshLanguageUI() {
    if (!window.I18n) return;

    const btn = document.getElementById('btn-toggle-my-map-hotspots');
    if (btn) {
      btn.innerHTML = this.showCitizenHotspotOverlay
        ? `<span>🔥</span> ${I18n.t('myMap.hideHotspots')}`
        : `<span>🔥</span> ${I18n.t('myMap.showHotspots')}`;
    }

    if (this.citizenMap && this.citizenMarkersLayer) {
      this.applyCitizenFilters(false);
      if (this.showCitizenHotspotOverlay && this.lastCitizenHotspots && this.lastCitizenHotspots.length > 0) {
        this.renderCitizenHotspots(this.lastCitizenHotspots);
      }
    }

    if (this.cityMap && this.cityMarkersLayer) {
      this.renderCityMap(false);
    }
  },

  async refreshAllMaps() {
    const tasks = [];
    if (this.citizenMap || document.getElementById('my-map-tab')?.classList.contains('active')) {
      tasks.push(this.loadCitizenMapData(window.App ? window.App.currentUser : null));
    }
    if (this.cityMap || document.getElementById('city-map-tab')?.classList.contains('active')) {
      tasks.push(this.initCityMap());
    }
    await Promise.all(tasks);
  },

  onTabActivated(currentUser) {
    if (!this.citizenMap) {
      this.initCitizenMap();
    } else {
      this.invalidateCitizenDimensions();
    }
    this.loadCitizenMapData(currentUser || (window.App ? window.App.currentUser : null));
  },

  invalidateCitizenDimensions() {
    if (!this.citizenMap) return;
    [30, 120, 300, 600].forEach(delay => {
      setTimeout(() => {
        if (this.citizenMap) {
          this.citizenMap.invalidateSize();
        }
      }, delay);
    });
  },

  invalidateCityDimensions() {
    if (!this.cityMap) return;
    [30, 120, 300, 600].forEach(delay => {
      setTimeout(() => {
        if (this.cityMap) {
          this.cityMap.invalidateSize();
        }
      }, delay);
    });
  },

  createTileLayer() {
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19
    });
    tiles.on('tileerror', (e) => {
      e.tile.src = `https://a.tile.openstreetmap.fr/hot/${e.coords.z}/${e.coords.x}/${e.coords.y}.png`;
    });
    return tiles;
  },

  initCitizenMap() {
    const mapElement = document.getElementById('my-citizen-map') || document.getElementById('infrastructure-map');
    if (!mapElement || typeof L === 'undefined') return;

    if (this.citizenMap) {
      this.invalidateCitizenDimensions();
      return;
    }

    try {
      this.citizenMap = L.map(mapElement, {
        center: [12.9716, 77.5946],
        zoom: 13,
        zoomControl: true,
        scrollWheelZoom: true
      });

      this.createTileLayer().addTo(this.citizenMap);
      this.citizenHotspotLayer = L.layerGroup().addTo(this.citizenMap);
      this.citizenMarkersLayer = L.layerGroup().addTo(this.citizenMap);

      this.invalidateCitizenDimensions();
    } catch (err) {
      console.error('Citizen map initialization error:', err);
    }
  },

  async toggleCitizenHotspotOverlay() {
    this.showCitizenHotspotOverlay = !this.showCitizenHotspotOverlay;
    const btn = document.getElementById('btn-toggle-my-map-hotspots');
    if (btn) {
      btn.classList.toggle('active', this.showCitizenHotspotOverlay);
      btn.innerHTML = this.showCitizenHotspotOverlay
        ? `<span>🔥</span> ${I18n.t('myMap.hideHotspots')}`
        : `<span>🔥</span> ${I18n.t('myMap.showHotspots')}`;
    }

    if (!this.citizenHotspotLayer) return;
    this.citizenHotspotLayer.clearLayers();

    if (this.showCitizenHotspotOverlay) {
      await this.fetchAndRenderCitizenHotspots();
    }
  },

  async fetchAndRenderCitizenHotspots() {
    try {
      const res = await fetch('/api/hotspots/analysis');
      const json = await res.json();
      const hotspots = json.data || [];
      this.lastCitizenHotspots = hotspots;
      this.renderCitizenHotspots(hotspots);
    } catch (err) {
      console.error('Failed to load hotspot overlay:', err);
    }
  },

  renderCitizenHotspots(hotspots) {
    if (!this.citizenHotspotLayer) return;
    this.citizenHotspotLayer.clearLayers();

    (hotspots || []).forEach(h => {
      if (!Number.isFinite(Number(h.latitude)) || !Number.isFinite(Number(h.longitude))) return;
      const circleColor = this.getPriorityColor(h.riskLevel);

      const circle = L.circle([Number(h.latitude), Number(h.longitude)], {
        radius: h.radiusMeters || 300,
        color: circleColor,
        fillColor: circleColor,
        fillOpacity: 0.14,
        weight: 2,
        dashArray: '4, 4'
      });

      const riskLabel = I18n.translatePriority(h.riskLevel);
      const explanation = I18n.translateHotspotExplanation(h);
      const areaLabel = I18n.translateLocationLabel(h.locationId, h.area);

      circle.bindPopup(`
        <div style="font-family: 'Inter', 'Noto Sans Kannada', sans-serif; min-width: 210px;">
          <strong style="color: ${circleColor}; font-size: 0.92rem;">⚠️ ${I18n.t('map.hotspotZone')} ${areaLabel}</strong>
          <div style="font-size: 0.8rem; margin: 4px 0;">
            ${I18n.t('map.riskLevel')} <strong>${riskLabel}</strong> • ${I18n.t('map.clusteredComplaints')} <strong>${h.complaintCount}</strong>
          </div>
          <div style="font-size: 0.75rem; color: var(--text-dim);">
            ${explanation}
          </div>
        </div>
      `);
      this.citizenHotspotLayer.addLayer(circle);
    });
  },

  async loadCitizenMapData(currentUser) {
    if (!this.citizenMap) return;

    const user = currentUser || (window.App ? window.App.currentUser : null);
    const userId = user ? user.id : 4;

    this.setLoading('my-map-loading', true);
    try {
      const res = await fetch(`/api/hotspots/map-data?userId=${userId}&role=citizen&userOnly=true`, {
        headers: {
          'x-user-role': user ? user.role : 'citizen',
          'x-user-id': String(userId)
        }
      });
      const json = await res.json();
      if (!json.success) return;

      const complaints = this.deduplicateComplaints(json.data || []);
      this.lastCitizenComplaints = complaints;

      const countBadge = document.getElementById('my-map-reports-count');
      if (countBadge) countBadge.textContent = complaints.length;

      if (this.showCitizenHotspotOverlay) {
        await this.fetchAndRenderCitizenHotspots();
      }

      this.applyCitizenFilters(true);
    } catch (err) {
      console.error('Failed to load citizen map data:', err);
    } finally {
      this.setLoading('my-map-loading', false);
    }
  },

  applyCitizenFilters(fitBounds = true) {
    const filtered = this.filterComplaintsList(this.lastCitizenComplaints || [], 'my-map');
    const emptyBanner = document.getElementById('my-map-empty-banner');
    if (emptyBanner) {
      emptyBanner.style.display = filtered.length === 0 ? 'flex' : 'none';
    }
    this.renderCitizenMarkers(filtered, fitBounds);
  },

  resetCitizenFilters() {
    ['my-map-issue-filter', 'my-map-priority-filter', 'my-map-status-filter'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = 'ALL';
    });
    const dateEl = document.getElementById('my-map-date-filter');
    if (dateEl) dateEl.value = '';
    this.applyCitizenFilters(true);
  },

  buildComplaintPopupHtml(c, trackActionKey = 'map.trackProgress') {
    const issueLabel = I18n.translateIssue(c.issueType);
    const statusLabel = I18n.translateStatus(c.status);
    const priorityLabel = String(c.priority?.level || 'MEDIUM').toUpperCase();
    const priorityText = I18n.translatePriority(priorityLabel);
    const locLabel = I18n.translateLocationLabel(c.location?.id, c.location?.name || c.location?.address || 'Reported Location');

    return `
      <div style="min-width: 230px; font-family: 'Inter', 'Noto Sans Kannada', sans-serif;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; gap: 6px;">
          <strong style="color: var(--text-main); font-size: 0.95rem;">${issueLabel}</strong>
          <span class="badge-status ${c.status}" style="font-size: 0.68rem;">${statusLabel}</span>
        </div>
        <div style="font-size: 0.78rem; color: var(--text-dim); margin-bottom: 3px;">
          <strong>${I18n.t('map.ticket')}</strong> #${c.complaintNumber}
        </div>
        <div style="font-size: 0.78rem; color: var(--text-dim); margin-bottom: 3px;">
          <strong>${I18n.t('map.location')}</strong> ${locLabel}
        </div>
        <div style="font-size: 0.78rem; color: var(--text-dim); margin-bottom: 6px;">
          <strong>${I18n.t('map.reported')}</strong> ${I18n.formatDate(c.reportedAt)}
        </div>
        <div style="display: flex; gap: 6px; align-items: center; margin: 6px 0; flex-wrap: wrap;">
          <span class="badge-severity ${priorityLabel}" style="font-size: 0.68rem;">${priorityText} ${I18n.t('track.prioritySuffix')}</span>
          <span class="map-ai-pill">${I18n.t('header.badgeAiAssisted')}</span>
        </div>
        <button type="button" class="btn-action-sm" onclick="App.trackComplaint('${c.complaintNumber}')" style="width: 100%; margin-top: 6px; justify-content: center;">
          <span>🔍</span> ${I18n.t(trackActionKey)}
        </button>
      </div>
    `;
  },

  renderCitizenMarkers(complaints, fitBounds = true) {
    if (!this.citizenMarkersLayer || !this.citizenMap) return;
    this.citizenMarkersLayer.clearLayers();

    const bounds = [];
    const unique = this.deduplicateComplaints(complaints);

    unique.forEach(c => {
      if (!this.hasValidCoordinates(c)) return;

      const lat = Number(c.location.latitude);
      const lng = Number(c.location.longitude);
      bounds.push([lat, lng]);

      const priorityLabel = String(c.priority?.level || 'MEDIUM').toUpperCase();
      const markerColor = this.getPriorityColor(priorityLabel);

      const customIcon = L.divIcon({
        className: 'custom-map-pin',
        html: `
          <div style="background: ${markerColor}; width: 30px; height: 30px; border-radius: 50%; border: 3px solid #fff; box-shadow: 0 0 10px rgba(0,0,0,0.45); display: flex; align-items: center; justify-content: center; font-size: 14px; color: #fff;">
            ${window.App ? window.App.getIssueEmoji(c.issueType) : '📍'}
          </div>
        `,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        popupAnchor: [0, -15]
      });

      const marker = L.marker([lat, lng], { icon: customIcon });
      marker.bindPopup(this.buildComplaintPopupHtml(c, 'map.trackProgress'));
      this.citizenMarkersLayer.addLayer(marker);
    });

    if (fitBounds) {
      if (bounds.length > 0) {
        this.citizenMap.fitBounds(L.latLngBounds(bounds).pad(0.2));
      } else {
        this.citizenMap.setView([12.9716, 77.5946], 13);
      }
    }
  },

  async initCityMap() {
    const mapElement = document.getElementById('city-hotspot-map') || document.getElementById('city-wide-map');
    if (!mapElement || typeof L === 'undefined') return;

    if (!this.cityMap) {
      this.cityMap = L.map(mapElement, {
        center: [12.9716, 77.5946],
        zoom: 13,
        zoomControl: true,
        scrollWheelZoom: true
      });

      this.createTileLayer().addTo(this.cityMap);
      this.cityHotspotsLayer = L.layerGroup().addTo(this.cityMap);
      this.cityMarkersLayer = L.layerGroup().addTo(this.cityMap);
    }

    this.invalidateCityDimensions();
    this.setLoading('city-map-loading', true);

    try {
      const [compRes, hotRes] = await Promise.all([
        fetch('/api/hotspots/map-data', {
          headers: {
            'x-user-role': window.App ? window.App.currentUser.role : 'admin',
            'x-user-id': String(window.App ? window.App.currentUser.id : 1)
          }
        }),
        fetch('/api/hotspots/analysis')
      ]);

      const compJson = await compRes.json();
      const hotJson = await hotRes.json();

      this.allCityComplaints = this.deduplicateComplaints(compJson.data || []);
      this.allCityHotspots = hotJson.data || [];

      const countEl = document.getElementById('hotspot-stat-total-clusters');
      if (countEl) countEl.textContent = this.allCityHotspots.length;

      const incEl = document.getElementById('hotspot-stat-incidents');
      if (incEl) incEl.textContent = this.allCityComplaints.length;

      const critEl = document.getElementById('hotspot-stat-critical');
      if (critEl) {
        critEl.textContent = this.allCityHotspots.filter(h => h.riskLevel === 'CRITICAL').length;
      }

      this.renderCityMap(true);
    } catch (err) {
      console.error('Failed to load city map data:', err);
    } finally {
      this.setLoading('city-map-loading', false);
    }
  },

  applyCityFilters(fitBounds = true) {
    this.renderCityMap(fitBounds);
  },

  resetCityFilters() {
    ['city-map-issue-filter', 'city-map-priority-filter', 'city-map-status-filter'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = 'ALL';
    });
    const dateEl = document.getElementById('city-map-date-filter');
    if (dateEl) dateEl.value = '';
    this.renderCityMap(true);
  },

  renderCityMap(fitBounds = true) {
    if (!this.cityMap || !this.cityMarkersLayer || !this.cityHotspotsLayer) return;

    this.cityMarkersLayer.clearLayers();
    this.cityHotspotsLayer.clearLayers();

    const bounds = [];
    const issueVal = document.getElementById('city-map-issue-filter')?.value || 'ALL';
    const priorityVal = document.getElementById('city-map-priority-filter')?.value || 'ALL';

    // Render hotspot clusters matching active issue/priority filters
    (this.allCityHotspots || []).forEach(h => {
      if (!Number.isFinite(Number(h.latitude)) || !Number.isFinite(Number(h.longitude))) return;
      if (priorityVal !== 'ALL' && h.riskLevel !== priorityVal) return;
      if (issueVal !== 'ALL' && h.dominantIssue && h.dominantIssue !== issueVal) return;

      const circleColor = this.getPriorityColor(h.riskLevel);
      const circle = L.circle([Number(h.latitude), Number(h.longitude)], {
        radius: h.radiusMeters || 300,
        color: circleColor,
        fillColor: circleColor,
        fillOpacity: 0.2,
        weight: 2.5
      });

      const riskLabel = I18n.translatePriority(h.riskLevel);
      const areaLabel = I18n.translateLocationLabel(h.locationId, h.area);
      const explanation = I18n.translateHotspotExplanation(h);

      circle.bindPopup(`
        <div style="font-family: 'Inter', 'Noto Sans Kannada', sans-serif; min-width: 240px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <strong style="color: ${circleColor}; font-size: 1rem;">🔥 ${I18n.t('map.aiHotspotCluster')}</strong>
            <span style="font-size: 0.7rem; background: ${circleColor}22; color: ${circleColor}; padding: 2px 6px; border-radius: 4px; font-weight: 700;">
              ${riskLabel} ${I18n.t('map.riskSuffix')}
            </span>
          </div>
          <div style="font-size: 0.88rem; font-weight: 600; color: var(--text-main); margin-bottom: 4px;">
            📍 ${areaLabel}
          </div>
          <div style="font-size: 0.78rem; color: var(--text-dim); margin: 4px 0;">
            ${I18n.t('map.clusteredComplaints')} <strong>${h.complaintCount}</strong> • ${I18n.t('map.radius')} <strong>${h.radiusMeters || 300}m</strong>
          </div>
          <div style="font-size: 0.75rem; color: var(--text-muted); background: var(--bg-subtle); padding: 6px; border-radius: 4px; border-left: 3px solid ${circleColor}; margin-top: 6px;">
            ${explanation}
          </div>
        </div>
      `);

      this.cityHotspotsLayer.addLayer(circle);
      bounds.push([Number(h.latitude), Number(h.longitude)]);
    });

    const filteredComplaints = this.filterComplaintsList(this.allCityComplaints, 'city-map');

    const visibleCountEl = document.getElementById('city-map-visible-count');
    if (visibleCountEl) {
      visibleCountEl.textContent = I18n.t('map.showingCount', { count: filteredComplaints.length });
    }

    const emptyBanner = document.getElementById('city-map-empty-banner');
    if (emptyBanner) {
      emptyBanner.style.display = filteredComplaints.length === 0 ? 'flex' : 'none';
    }

    filteredComplaints.forEach(c => {
      const lat = Number(c.location.latitude);
      const lng = Number(c.location.longitude);
      bounds.push([lat, lng]);

      const priorityLabel = String(c.priority?.level || 'MEDIUM').toUpperCase();
      const markerColor = this.getPriorityColor(priorityLabel);

      const customIcon = L.divIcon({
        className: 'custom-map-pin',
        html: `
          <div style="background: ${markerColor}; width: 28px; height: 28px; border-radius: 50%; border: 2.5px solid #fff; box-shadow: 0 0 8px rgba(0,0,0,0.45); display: flex; align-items: center; justify-content: center; font-size: 13px; color: #fff;">
            ${window.App ? window.App.getIssueEmoji(c.issueType) : '📍'}
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -14]
      });

      const marker = L.marker([lat, lng], { icon: customIcon });
      marker.bindPopup(this.buildComplaintPopupHtml(c, 'map.trackIncident'));
      this.cityMarkersLayer.addLayer(marker);
    });

    if (fitBounds && bounds.length > 0) {
      this.cityMap.fitBounds(L.latLngBounds(bounds).pad(0.12));
    }
  }
};

window.HotspotMap = HotspotMap;
