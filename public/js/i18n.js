/**
 * NagarDristi AI — Bilingual Localization Engine (English & Kannada / ಕನ್ನಡ)
 * Centralizes UI strings, domain labels, status/severity/issue dictionaries,
 * localStorage persistence ('nagardristi_lang'), and zero-reload DOM updates.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'nagardristi_lang';
  const SUPPORTED_LANGS = ['en', 'kn'];

  const EN = {
    'app.title': 'NagarDristi AI | Public Infrastructure Asset Monitoring & Maintenance',
    'app.description': 'NagarDristi AI — Public Infrastructure Asset Monitoring & Maintenance. Citizen reporting, AI defect detection, and maintenance tracking.',
    'topbar.banner': 'NAGARDRISTI AI — PUBLIC INFRASTRUCTURE ASSET MONITORING & MAINTENANCE',
    'topbar.community': 'COMMUNITY CIVIC PLATFORM',

    'session.current': 'Current Session:',
    'session.publicCitizen': 'Public Citizen',
    'session.roleCitizenBadge': '(Citizen)',
    'session.roleAdminBadge': '(Coordinator)',
    'session.reportsSuffix': 'Reports',
    'session.quickReport': 'Quick Report',
    'session.quickReportTitle': 'Quickly file an infrastructure report',
    'session.citizenPortal': 'Citizen Portal',
    'session.coordinatorLogin': 'NagarDristi AI Coordinator Login',
    'session.logoutCitizenMode': 'Logout (Citizen Mode)',
    'session.registerCitizen': 'Register Citizen',
    'session.themeTitle': 'Toggle Dark/Light Mode',
    'session.darkActivated': 'Dark Mode Activated',
    'session.lightActivated': 'Light Mode Activated',

    'lang.groupLabel': 'Language Selection',
    'lang.english': 'English',
    'lang.kannada': 'ಕನ್ನಡ',
    'lang.switchToEn': 'Switch language to English',
    'lang.switchToKn': 'ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಿ',
    'lang.switchedToEn': 'Language changed to English',
    'lang.switchedToKn': 'ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ',

    'header.badgeAiAssisted': 'AI-Assisted',
    'header.subtitleDefault': 'Public Infrastructure Asset Monitoring & Maintenance',
    'header.subtitleCitizen': 'Citizen Complaint & Infrastructure Portal',
    'header.subtitleAdmin': 'NagarDristi AI Coordinator Panel',
    'header.systemActive': 'System Active',
    'header.systemTitle': 'NagarDristi AI system active',

    'nav.home': 'Home',
    'nav.reportIssue': 'Report Issue',
    'nav.myComplaints': 'My Complaints',
    'nav.myMap': 'My Map',
    'nav.trackStatus': 'Track Status',
    'nav.profile': 'Profile',
    'nav.dashboard': 'Coordinator Dashboard',
    'nav.allComplaints': 'All Complaints',
    'nav.hotspotMap': 'Hotspot Map',
    'nav.assets': 'Assets',

    'home.heroTitle': 'Report a Public Infrastructure Problem',
    'home.heroSubtitle': 'Found a pothole, broken streetlight, road crack, water leak, damaged drainage, or broken footpath? Upload a photo to report it directly to public maintenance teams. We will track and resolve it.',
    'home.heroBtn': 'REPORT AN ISSUE',
    'home.slogan': '“See the Problem. Report It. Fix It.”',
    'home.sloganTitle': 'NagarDristi AI Civic Slogan',

    'hosts.title': 'Message from the Hosts',
    'hosts.quote': '“Your report can help make a difference. NagarDristi AI brings citizens and technology together to identify infrastructure issues, prioritize maintenance, and track their progress.”',
    'hosts.authors': '— Pratik Raj & Meghana, Hosts',

    'stats.myTotalReports': 'My Total Reports',
    'stats.myTotalReportsDesc': 'Complaints submitted by you',
    'stats.underMaintenance': 'Under Maintenance',
    'stats.underMaintenanceDesc': 'Assigned or in progress',
    'stats.fixedCompleted': 'Fixed & Completed',
    'stats.fixedCompletedDesc': 'Verified repaired by maintenance teams',
    'stats.myMapLocations': 'My Map Locations',
    'stats.myMapLocationsDesc': 'Your personal reported map markers',

    'howItWorks.title': 'How It Works — Simple & Easy',
    'howItWorks.badge': 'Civic Maintenance Workflow',
    'howItWorks.step1Title': '1. Upload Photo & Confirm',
    'howItWorks.step1Desc': 'Take a photo of the problem. AI-assisted detection identifies the defect and severity in plain words, and you confirm if it is correct.',
    'howItWorks.step2Title': '2. Pinpoint Location',
    'howItWorks.step2Desc': 'Detect your GPS location with one touch or drag the pin on the map to mark the exact spot where repairs are needed.',
    'howItWorks.step3Title': '3. Track to Resolution',
    'howItWorks.step3Desc': 'Track status from REPORTED to ASSIGNED, IN PROGRESS, and COMPLETED with verified before/after restoration inspection photos.',

    'report.pageTitle': 'Report a Public Infrastructure Problem',
    'report.pageSubtitle': 'Complete the simple 4-step form below to alert public maintenance crews.',
    'report.step1Label': 'Upload Photo',
    'report.dropTitle': 'Click to choose a photo, or drag it here',
    'report.dropSub': 'Accepts photos of potholes, streetlights, cracks, water leaks, drains, etc. (JPG, PNG)',
    'report.choosePhoto': 'Choose Photo',
    'report.sampleTitle': 'Or click a sample photo to test instantly:',
    'report.samplePhotoTag': 'Municipal Sample Photo',
    'report.ready': 'Ready',
    'report.retakePhoto': 'Remove / Retake Photo',
    'report.analyzingTitle': 'Analyzing Image...',
    'report.analyzingSub': 'Our AI is inspecting the image to detect the problem and estimate severity.',
    'report.aiTag': 'AI-Assisted Detection',
    'report.confidenceSuffix': 'Confidence',
    'report.detectedIssueLabel': 'Detected Issue:',
    'report.confidenceLabel': 'Detection Confidence:',
    'report.severityLabel': 'Severity:',
    'report.suggestedActionLabel': 'Suggested Action:',
    'report.confirmPrompt': 'Is this issue correct?',
    'report.btnYes': '✓ YES',
    'report.btnConfirmed': '✓ CONFIRMED',
    'report.btnChange': '✎ CHANGE',
    'report.selectCorrectPrompt': 'Select the correct issue from the options below:',
    'report.unclearTitle': '⚠️ Issue could not be identified confidently',
    'report.unclearDefaultMsg': 'We could not identify the infrastructure issue clearly from this image. Please upload a clearer image or select the issue manually.',
    'report.uploadClearerPhoto': '📷 Upload Clearer Photo',
    'report.selectManually': 'Select Issue Manually',

    'report.step2Label': 'Select Location',
    'report.chooseWard': '-- Choose Street / Area / Ward --',
    'report.useMyLocation': '📍 Detect My Location',
    'report.detectingGps': 'Detecting Location...',
    'report.gpsActive': 'Location Detected',
    'report.useMyGpsLabel': 'Use My GPS Location',
    'report.pinOnMap': '🗺️ Pin on Map',
    'report.manualLocationPh': 'Or enter street, landmark, or area manually (e.g., AECS Layout B Block Main Road)',
    'report.enterLocationManually': '✏️ Enter Manually',
    'report.acquiringGps': '📡 Detecting your device location...',
    'report.gpsSearching': 'Requesting browser/OS location services (please allow permission if prompted)...',
    'report.gpsRetryWifi': 'High-accuracy GPS timed out. Trying Wi-Fi / OS network location...',
    'report.gpsPinPending': 'Click anywhere on the map below to place your pin at the exact problem location.',
    'report.gpsHttpsError': 'Location detection requires HTTPS or localhost. Please select your area from the dropdown, enter it manually, or pin it on the map.',
    'report.gpsUnsupportedError': 'Your browser does not support automatic location detection. Please enter your location manually or pin it on the map.',
    'report.gpsDeniedError': 'Location permission was denied. Please allow location access in browser settings, enter the location manually, or pin it on the map.',
    'report.gpsUnavailableError': 'Your device could not determine its location (OS location services may be disabled). Please enter the location manually or pin it on the map.',
    'report.gpsTimeoutError': 'Location detection timed out on this device. Please enter the location manually or pin it on the map.',
    'report.gpsNetworkResolving': 'Resolving address from coordinates...',
    'report.gpsPinpointed': '✅ Location Pinpointed',
    'report.gpsAccuracy': '±{meters}m accuracy',
    'report.resetLocation': '✕ Reset Location',
    'report.pinpointedAddress': '📍 Pinpointed Address:',
    'report.detectedPrefix': '📍 Detected:',
    'report.miniMapHint': 'Click anywhere on this map or drag the pin to set the exact defect spot.',

    'report.step3Label': 'Add Short Description',
    'report.descPlaceholder': 'e.g., Near the bus stop on the left side of the road, opposite the bank.',
    'report.step4Label': 'Submit',
    'report.submitBtn': 'Submit Complaint',
    'report.submittingBtn': 'Registering Complaint...',
    'report.submitNote': 'Your complaint will be registered, assigned a ticket number, and displayed on your map.',

    'myComplaints.title': 'My Reported Complaints',
    'myComplaints.subtitlePrefix': 'Only complaints submitted under your account (',
    'myComplaints.subtitleSuffix': ') are displayed here.',
    'myComplaints.reportNew': 'Report New Issue',
    'myComplaints.searchPlaceholder': '🔍 Search my complaints (ticket, issue, location)...',
    'myComplaints.allStatuses': 'All Statuses',
    'myComplaints.allPriorities': 'All Priorities',
    'myComplaints.emptyTable': 'No complaints recorded yet. Use the "Report Issue" tab to submit your first report.',
    'myComplaints.emptyTitle': 'My Reports: 0',
    'myComplaints.emptyDesc': "You haven't reported any public infrastructure defects yet. When you submit a complaint, it will appear here and on your private map.",
    'myComplaints.reportFirst': 'Report Your First Issue',
    'myComplaints.awaitingCrew': 'Awaiting maintenance crew assignment',
    'myComplaints.assignedCrew': 'Assigned Crew:',
    'myComplaints.trackFullDetails': 'Track Full Details',
    'myComplaints.descriptionPrefix': 'Description:',

    'table.ticket': 'Ticket #',
    'table.photo': 'Photo',
    'table.issueDetected': 'Issue Detected',
    'table.severity': 'Severity',
    'table.location': 'Location',
    'table.reportedOn': 'Reported On',
    'table.status': 'Status',
    'table.action': 'Action',
    'table.actions': 'Actions',
    'table.citizen': 'Citizen',
    'table.issueType': 'Issue Type',
    'table.aiPriority': 'AI Priority',
    'table.department': 'Department',

    'myMap.title': 'My Personal Map',
    'myMap.subtitlePrefix': 'Interactive map displaying only the infrastructure issues you have reported (',
    'myMap.subtitleSuffix': ' complaints).',
    'myMap.hideHotspots': 'Hide Hotspot Clusters',
    'myMap.showHotspots': 'Overlay AI Hotspot Clusters',

    'track.title': 'Track Complaint Status',
    'track.subtitle': 'Enter your complaint ticket number to view live maintenance progress.',
    'track.placeholder': 'e.g., CMP-2026-0001',
    'track.btn': 'Track Status',
    'track.loading': 'Fetching complaint history...',
    'track.notFoundTitle': 'Complaint Not Found',
    'track.notFoundDesc': 'No complaint matching "{ticket}" was found in the municipal registry.',
    'track.errorLoading': 'Error loading complaint details',
    'track.prioritySuffix': 'PRIORITY',
    'track.reportedOnPrefix': 'Reported on',
    'track.assignedCrew': 'Assigned Maintenance Crew',
    'track.notDispatched': 'Not yet dispatched',
    'track.scheduledDate': 'Scheduled Date',
    'track.standardQueue': 'Standard operational queue',
    'track.inspectionImagery': 'Inspection Imagery',
    'track.restorationCompleted': '✅ Certified Restoration Completed',
    'track.actionTaken': 'Action Taken:',
    'track.certifiedBy': 'Certified by:',
    'track.onDate': 'on',

    'profile.title': 'User Account Profile',
    'profile.name': 'Name:',
    'profile.email': 'Email:',
    'profile.phone': 'Phone:',
    'profile.accountType': 'Account Type:',
    'profile.totalReported': 'Total Complaints Reported:',
    'profile.roleCitizen': 'Registered Public Citizen',
    'profile.roleAdmin': 'NagarDristi AI Coordinator',
    'profile.none': 'None',

    'admin.title': 'NagarDristi AI Coordinator Dashboard',
    'admin.coordinatorName': 'NagarDristi AI Coordinator: Pratik Raj',
    'admin.subtitle': 'City-wide infrastructure health, defect queues, priority scoring, and crew dispatching.',
    'admin.statTotal': 'Total Complaints',
    'admin.statTotalDesc': 'All submitted reports',
    'admin.statHighPriority': 'High Priority',
    'admin.statHighPriorityDesc': 'Critical & High severity',
    'admin.statInProgress': 'In Progress',
    'admin.statInProgressDesc': 'Under active repair',
    'admin.statCompleted': 'Completed',
    'admin.statCompletedDesc': 'Repaired & verified',

    'pipeline.title': 'Coordinator Complaints Pipeline',
    'pipeline.subtitle': 'Review reports, evaluate AI suggestions, assign maintenance teams, and manage duplicate records.',
    'pipeline.searchPlaceholder': '🔍 Search complaints (ticket #, citizen, issue, ward)...',
    'pipeline.allIssueTypes': 'All Issue Types',
    'pipeline.noMatches': 'No complaints matched the filter criteria.',
    'pipeline.noneYet': 'No complaints registered yet.',
    'pipeline.possibleDup': '⚠️ Possible Duplicate',
    'pipeline.aiSummaryTag': 'AI-Generated Summary',
    'pipeline.adminCalibrated': '⚖️ Admin Calibrated',
    'pipeline.coordOverridden': '⚖️ Coordinator Overridden',
    'pipeline.aiPriorityLabel': '🤖 AI-Assisted Priority',
    'pipeline.btnAssign': '👷 Assign',
    'pipeline.btnStartWork': '⏳ Start Work',
    'pipeline.btnComplete': '✅ Complete',
    'pipeline.btnGovtPortal': '🏛️ Govt Portal',
    'pipeline.btnOverride': '⚖️ Override',
    'pipeline.btnCorrect': '✏️ Correct',
    'pipeline.titleAssign': 'Assign maintenance team',
    'pipeline.titleGovt': 'Forward to Sahaaya / Govt Grievance Portal',
    'pipeline.titleOverride': 'Coordinator override detected issue',

    'cityMap.title': 'City Infrastructure Hotspot Map',
    'cityMap.subtitle': 'Geographic density analysis and predictive maintenance clusters.',
    'map.hotspotZone': 'AI Hotspot Zone:',
    'map.aiHotspotCluster': 'AI Hotspot Cluster',
    'map.riskLevel': 'Risk Level:',
    'map.riskSuffix': 'RISK',
    'map.clusteredComplaints': 'Clustered Complaints:',
    'map.radius': 'Radius:',
    'map.ticket': 'Ticket:',
    'map.reported': 'Reported:',
    'map.location': 'Location:',
    'map.trackProgress': 'Track Repair Progress',
    'map.trackIncident': 'Track Incident',
    'map.defaultExplanation': 'High density of recurring public infrastructure defects detected by AI clustering.',
    'map.loading': 'Loading map complaints and hotspot markers...',
    'map.emptyCity': 'No complaints match the selected map filters.',
    'map.emptyMyMap': 'No reported complaints match the current view. Report an issue to see it pinned here.',
    'map.resetFilters': 'Reset Filters',
    'map.legendTitle': 'Priority Legend:',
    'map.hotspotClusterLegend': 'Hotspot Cluster',
    'map.issueLabel': 'Issue:',
    'map.priorityLabel': 'Priority:',
    'map.statusLabel': 'Status:',
    'map.dateLabel': 'Date:',
    'map.showingCount': 'Showing {count} complaint markers',

    'assets.title': 'Public Infrastructure Asset Inventory',
    'assets.subtitle': 'Registered infrastructure assets, condition ratings, and inspection history.',
    'assets.tag': 'Asset Tag',
    'assets.name': 'Name',
    'assets.type': 'Type',
    'assets.location': 'Location',
    'assets.condition': 'Condition',
    'assets.lastInspection': 'Last Inspection',

    'modal.registerTitle': 'Register New Citizen Account',
    'modal.fullName': 'Full Name *',
    'modal.fullNamePh': 'e.g. Ramesh Kumar',
    'modal.emailOpt': 'Email Address (Optional)',
    'modal.emailOptPh': 'e.g. ramesh@example.com',
    'modal.phoneOpt': 'Mobile Phone Number (Optional)',
    'modal.phoneOptPh': 'e.g. +91 98765 43210',
    'modal.registerBtn': 'Register Account',

    'modal.assignTitle': 'Assign Maintenance Crew',
    'modal.selectTeam': 'Select Maintenance Team *',
    'modal.scheduledDate': 'Scheduled Repair Date',
    'modal.dispatchNotes': 'Instructions / Dispatch Notes',
    'modal.dispatchNotesPh': 'e.g. Inspect foundation and patch with hot bitumen mix.',
    'modal.dispatchBtn': 'Dispatch Crew',

    'modal.correctTitle': 'Correct Detected Issue (Admin Override)',
    'modal.correctIssueType': 'Correct Issue Type *',
    'modal.severityLevel': 'Severity Level',
    'modal.responsibleDept': 'Responsible Department',
    'modal.reasonCorrection': 'Reason for Correction *',
    'modal.reasonCorrectionPh': 'e.g. Visual inspection reveals broken stormwater drain rather than road crack.',
    'modal.saveCorrection': 'Save Correction',

    'modal.completeTitle': 'Record Work Completion & Verification Photo',
    'modal.uploadCompletion': 'Upload Completion Verification Photo',
    'modal.orSampleRepaired': 'Or use sample repaired photo:',
    'modal.sampleRepairedBtn': '✅ Sample Repaired Photo',
    'modal.workAction': 'Work Action Performed',
    'modal.workActionPh': 'e.g. Cold asphalt compaction and road surface leveling completed.',
    'modal.performedBy': 'Performed By',
    'modal.costEstimate': 'Cost Estimate (₹ INR)',
    'modal.verifyComplete': 'Verify & Complete',

    'modal.officerLoginTitle': '🛡️ NagarDristi AI Coordinator Login',
    'modal.officerNotice': 'Restricted NagarDristi AI Coordinator console. Authorized coordinators only.',
    'modal.officerEmail': 'Coordinator Email Address *',
    'modal.officerPassword': 'Password *',
    'modal.officerPasswordPh': 'Enter password',
    'modal.officerSignIn': 'Sign In as Coordinator',

    'modal.govtTitle': '🏛️ Forward to Government Portal (Sahaaya 2.0)',
    'modal.govtNoticeTitle': 'Coordinator-Assisted Integration:',
    'modal.govtNoticeDesc': 'Open the official government grievance portal, submit the citizen complaint details, and record the official reference number below.',
    'modal.openSahaaya': '🔗 Open Official BBMP Sahaaya 2.0 Portal ↗',
    'modal.govtPortalLabel': 'Government Portal / Department',
    'modal.govtRefLabel': 'Official Government Reference / Ticket ID *',
    'modal.govtRefPh': 'e.g. SAHAAYA-2026-88129',
    'modal.govtNotesLabel': 'Submission Notes (Optional)',
    'modal.govtNotesPh': 'e.g. Registered in ward 12 road maintenance section.',
    'modal.linkGovtBtn': 'Link Government Reference',

    'modal.contactTitle': '📞 NagarDristi AI Contact Directory',
    'modal.contactSubtitle': 'Public Infrastructure Asset Monitoring & Maintenance',
    'modal.contactHostsLabel': 'Hosts:',
    'modal.contactHostsVal': 'Pratik Raj & Meghana',
    'modal.contactEmailLabel': 'Email for Queries:',
    'modal.contactHqLabel': 'Headquarters:',
    'modal.contactHqVal': 'CMR Institute of Technology, AECS Layout, Brookefield, Bengaluru',
    'modal.contactHoursLabel': 'Working Hours:',
    'modal.contactHoursVal': 'Open 24/7',

    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.close': 'Close',
    'common.search': 'Search',
    'common.loading': 'Loading',
    'common.success': 'Success',
    'common.error': 'Error',
    'common.logout': 'Logout',
    'common.yes': 'Yes',
    'common.track': '🔍 Track',
    'common.recently': 'Recently',
    'common.na': 'N/A',

    'footer.title': 'NagarDristi AI — Public Infrastructure Asset Monitoring & Maintenance',
    'footer.usefulLinks': 'Useful links:',
    'footer.home': 'Home',
    'footer.reportIssue': 'Report Issue',
    'footer.myComplaints': 'My Complaints',
    'footer.trackComplaint': 'Track Complaint',
    'footer.contact': 'Contact',
    'footer.copy': '© NagarDristi AI. All rights reserved.',

    'toast.validImageFormat': 'Please upload a valid JPG, PNG, or WEBP image.',
    'toast.imageTooLarge': 'Image size exceeds 15MB limit. Please upload a smaller photo.',
    'toast.issueUnclear': 'Issue could not be identified confidently. Please upload a clearer image or select manually.',
    'toast.issueDetected': 'Issue Detected: {issue} ({confidence}% Confidence)',
    'toast.issueConfirmed': 'Issue confirmed! Please proceed to select location.',
    'toast.issueSelected': 'Issue selected: {issue}',
    'toast.uploadFirst': 'Please upload a photo of the problem first.',
    'toast.confirmIssueStep1': 'Please confirm or manually select the infrastructure issue in Step 1.',
    'toast.selectLocationStep2': 'Please select or detect a location in Step 2.',
    'toast.complaintRegistered': 'Complaint registered! Ticket #{ticket} with Priority: {priority}',
    'toast.submissionFailed': 'Submission failed: {err}',
    'toast.mapPinHint': 'Click anywhere on the mini-map or drag the pin to set your exact location.',
    'toast.locationNear': 'Location detected ({lat}, {lng}). You can fine-tune the pin on the map.',
    'toast.enterTicket': 'Please enter a complaint ticket number.',
    'toast.authSuccess': 'Authentication Successful! Welcome, Coordinator Pratik Raj.',
    'toast.loggedOutOfficer': 'Logged out from NagarDristi AI Coordinator portal. Returned to Citizen mode.',
    'toast.welcomeUser': 'Welcome, {name}! Your complaint counter starts at 0.',
    'toast.assignedTeam': 'Assigned to {team}! Status moved to ASSIGNED.',
    'toast.issueCorrected': 'Issue corrected successfully.',
    'toast.completedComplaint': 'Complaint verified and marked as COMPLETED!',
    'toast.statusUpdated': 'Complaint status updated to {status}.',
    'toast.statusFailed': 'Failed to update status',
    'toast.govtLinked': 'Linked successfully: {ref}',
    'toast.sampleRepairedUsed': 'Using verified municipal restoration sample photo.',

    'issue.pothole': 'Pothole',
    'issue.roadCrack': 'Road crack',
    'issue.brokenStreetlight': 'Broken streetlight',
    'issue.damagedFootpath': 'Damaged footpath',
    'issue.garbageWaste': 'Garbage/waste',
    'issue.waterLeakage': 'Water leakage',
    'issue.damagedDrainage': 'Damaged drainage',
    'issue.brokenPublicInfra': 'Broken public infrastructure',
    'issue.damagedRoadSign': 'Damaged road sign',
    'issue.otherDamage': 'Other visible infrastructure damage',
    'issue.unableToIdentify': 'Unable to Identify',
    'issue.publicInfraShort': 'Public Infrastructure',
    'issue.otherShort': 'Other visible damage',
    'sample.roadDamage': 'Road Damage',
    'sample.pothole': 'Pothole',
    'sample.garbage': 'Garbage',
    'sample.brokenStreetlight': 'Broken Streetlight',
    'sample.waterLeakage': 'Water Leakage',
    'sample.damagedFootpath': 'Damaged Footpath',

    'status.REPORTED': 'Reported',
    'status.ASSIGNED': 'Assigned',
    'status.IN_PROGRESS': 'In Progress',
    'status.COMPLETED': 'Completed',

    'severity.LOW': 'Low',
    'severity.MEDIUM': 'Medium',
    'severity.HIGH': 'High',
    'severity.CRITICAL': 'Critical',

    'priority.LOW': 'Low',
    'priority.MEDIUM': 'Medium',
    'priority.HIGH': 'High',
    'priority.CRITICAL': 'Critical',

    'dept.roads': 'Roads & Bridges',
    'dept.electrical': 'Electrical & Lighting',
    'dept.water': 'Water & Sewerage',
    'dept.sanitation': 'Public Works & Sanitation',
    'dept.traffic': 'Traffic & Safety',
    'dept.municipal': 'Municipal Works',
    'dept.publicWorks': 'Public Works',

    'action.roadMaintenance': 'Road maintenance required',
    'action.electricalRepair': 'Electrical repair required',
    'action.footpathRestoration': 'Footpath restoration required',
    'action.sanitationClearance': 'Sanitation clearance required',
    'action.pipeRepair': 'Pipe repair required',
    'action.drainageRepair': 'Drainage repair required',
    'action.publicInfraRepair': 'Public infrastructure repair required',
    'action.signReplacement': 'Sign replacement required',
    'action.maintenanceInspection': 'Maintenance inspection required',
    'action.uploadClearer': 'Please upload a clearer image or select the issue manually.',

    'exp.pothole': 'Road surface cavity observed that can cause vehicle damage or accidents.',
    'exp.roadCrack': 'Pavement distress fissures detected. Bitumen sealing required to prevent water penetration.',
    'exp.brokenStreetlight': 'Unlit or physically damaged street luminaire compromising night-time visibility and safety.',
    'exp.damagedFootpath': 'Broken, uneven, or displaced footpath paving creating a tripping hazard for pedestrians.',
    'exp.garbageWaste': 'Unsanctioned trash accumulation blocking the public road or sidewalk.',
    'exp.waterLeakage': 'Pressurized water pipe leakage overflowing onto the road and eroding foundation.',
    'exp.damagedDrainage': 'Broken drain chamber or clogged stormwater culvert causing drainage overflow.',
    'exp.brokenPublicInfra': 'Damaged public guardrail, pedestrian barrier, bus shelter, or civic installation.',
    'exp.damagedRoadSign': 'Damaged, missing, or bent road direction/safety sign obstructing vehicular guidance.',
    'exp.otherDamage': 'Visible wear or defect on municipal infrastructure asset requiring maintenance attention.',

    'team.roadsCrewA': 'Roads & Pavement Emergency Crew A',
    'team.electricalTeam2': 'Electrical Luminaire Repair Team 2',
    'team.waterSquad': 'Waterline & Sewerage Fast Response Squad',
    'team.sanitationRapid': 'Public Works & Sanitation Rapid Team',
    'team.structuralDiv': 'Structural & Masonry Maintenance Division',

    'loc.1': 'MG Road Arterial Corridor (Ward 12 - Central)',
    'loc.2': 'Outer Ring Road, Marathahalli (Ward 15 - Tech Hub)',
    'loc.3': '14th Cross, Malleshwaram (Ward 04 - West)',
    'loc.4': 'Market Road, Avenue Street (Ward 08 - South)',
    'loc.5': 'Bannerghatta Medical Enclave (Ward 09 - South-East)',
    'loc.6': 'Peenya Industrial Access Road (Ward 22 - Industrial)',

    'gpsSource.device': 'Device GPS Sensor',
    'gpsSource.mapPin': 'Map Pin',
    'gpsSource.repositioned': 'Pin Repositioned',
    'gpsSource.mapClicked': 'Map Clicked',
    'gpsSource.cityCenter': 'City Center Corridor',
    'gpsSource.network': 'Network',

    'cond.good': 'Good',
    'cond.fair': 'Fair',
    'cond.poor': 'Poor',
    'cond.critical': 'Critical',
    'imgType.BEFORE_REPAIR': 'Before Repair',
    'imgType.AFTER_REPAIR': 'After Repair',
    'imgType.CITIZEN_UPLOAD': 'Citizen Upload',
    'imgType.COMPLETION_VERIFICATION': 'Completion Verification'
  };

  const KN = {
    'app.title': 'NagarDristi AI | ಸಾರ್ವಜನಿಕ ಮೂಲಸೌಕರ್ಯ ಆಸ್ತಿ ಮೇಲ್ವಿಚಾರಣೆ ಮತ್ತು ನಿರ್ವಹಣೆ',
    'app.description': 'NagarDristi AI — ಸಾರ್ವಜನಿಕ ಮೂಲಸೌಕರ್ಯ ಆಸ್ತಿ ಮೇಲ್ವಿಚಾರಣೆ ಮತ್ತು ನಿರ್ವಹಣೆ. ನಾಗರಿಕ ದೂರು ದಾಖಲೆ, AI ದೋಷ ಪತ್ತೆ ಮತ್ತು ನಿರ್ವಹಣಾ ಟ್ರ್ಯಾಕಿಂಗ್.',
    'topbar.banner': 'NAGARDRISTI AI — ಸಾರ್ವಜನಿಕ ಮೂಲಸೌಕರ್ಯ ಆಸ್ತಿ ಮೇಲ್ವಿಚಾರಣೆ ಮತ್ತು ನಿರ್ವಹಣೆ',
    'topbar.community': 'ಸಮುದಾಯ ನಾಗರಿಕ ವೇದಿಕೆ',

    'session.current': 'ಪ್ರಸ್ತುತ ಸೆಷನ್:',
    'session.publicCitizen': 'ಸಾರ್ವಜನಿಕ ನಾಗರಿಕ',
    'session.roleCitizenBadge': '(ನಾಗರಿಕ)',
    'session.roleAdminBadge': '(ಸಮನ್ವಯಕಾರ)',
    'session.reportsSuffix': 'ವರದಿಗಳು',
    'session.quickReport': 'ತ್ವರಿತ ವರದಿ',
    'session.quickReportTitle': 'ಮೂಲಸೌಕರ್ಯ ಸಮಸ್ಯೆಯನ್ನು ತ್ವರಿತವಾಗಿ ವರದಿ ಮಾಡಿ',
    'session.citizenPortal': 'ನಾಗರಿಕ ಪೋರ್ಟಲ್',
    'session.coordinatorLogin': 'NagarDristi AI ಸಮನ್ವಯಕಾರರ ಲಾಗಿನ್',
    'session.logoutCitizenMode': 'ಲಾಗ್‌ಔಟ್ (ನಾಗರಿಕ ವಿಧಾನ)',
    'session.registerCitizen': 'ನಾಗರಿಕ ನೋಂದಣಿ',
    'session.themeTitle': 'ಡಾರ್ಕ್ / ಲೈಟ್ ಮೋಡ್ ಬದಲಿಸಿ',
    'session.darkActivated': 'ಡಾರ್ಕ್ ಮೋಡ್ ಸಕ್ರಿಯಗೊಂಡಿದೆ',
    'session.lightActivated': 'ಲೈಟ್ ಮೋಡ್ ಸಕ್ರಿಯಗೊಂಡಿದೆ',

    'lang.groupLabel': 'ಭಾಷೆ ಆಯ್ಕೆ',
    'lang.english': 'English',
    'lang.kannada': 'ಕನ್ನಡ',
    'lang.switchToEn': 'Switch language to English (ಇಂಗ್ಲಿಷ್)',
    'lang.switchToKn': 'ಕನ್ನಡ ಭಾಷೆಯಲ್ಲಿ ವೀಕ್ಷಿಸಿ',
    'lang.switchedToEn': 'Language changed to English',
    'lang.switchedToKn': 'ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ',

    'header.badgeAiAssisted': 'AI-ಸಹಾಯದ',
    'header.subtitleDefault': 'ಸಾರ್ವಜನಿಕ ಮೂಲಸೌಕರ್ಯ ಆಸ್ತಿ ಮೇಲ್ವಿಚಾರಣೆ ಮತ್ತು ನಿರ್ವಹಣೆ',
    'header.subtitleCitizen': 'ನಾಗರಿಕ ದೂರು ಮತ್ತು ಮೂಲಸೌಕರ್ಯ ಪೋರ್ಟಲ್',
    'header.subtitleAdmin': 'NagarDristi AI ಸಮನ್ವಯಕಾರರ ಫಲಕ',
    'header.systemActive': 'ವ್ಯವಸ್ಥೆ ಸಕ್ರಿಯವಾಗಿದೆ',
    'header.systemTitle': 'NagarDristi AI ವ್ಯವಸ್ಥೆ ಸಕ್ರಿಯವಾಗಿದೆ',

    'nav.home': 'ಮುಖಪುಟ',
    'nav.reportIssue': 'ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಿ',
    'nav.myComplaints': 'ನನ್ನ ದೂರುಗಳು',
    'nav.myMap': 'ನನ್ನ ನಕ್ಷೆ',
    'nav.trackStatus': 'ದೂರಿನ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ',
    'nav.profile': 'ಪ್ರೊಫೈಲ್',
    'nav.dashboard': 'ಸಮನ್ವಯಕಾರರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    'nav.allComplaints': 'ಎಲ್ಲಾ ದೂರುಗಳು',
    'nav.hotspotMap': 'ಸಮಸ್ಯೆಗಳ ಸಾಂದ್ರತಾ ನಕ್ಷೆ',
    'nav.assets': 'ಆಸ್ತಿಗಳು',

    'home.heroTitle': 'ಸಾರ್ವಜನಿಕ ಮೂಲಸೌಕರ್ಯ ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಿ',
    'home.heroSubtitle': 'ರಸ್ತೆ ಗುಂಡಿ, ಕೆಟ್ಟ ಬೀದಿದೀಪ, ರಸ್ತೆ ಬಿರುಕು, ನೀರು ಸೋರಿಕೆ, ಹಾಳಾದ ಚರಂಡಿ ಅಥವಾ ಹಾಳಾದ ಪಾದಚಾರಿ ಮಾರ್ಗ ಕಂಡುಬಂದಿದೆಯೇ? ಸಾರ್ವಜನಿಕ ನಿರ್ವಹಣಾ ತಂಡಗಳಿಗೆ ನೇರವಾಗಿ ವರದಿ ಮಾಡಲು ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. ನಾವು ಅದನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ ಸರಿಪಡಿಸುತ್ತೇವೆ.',
    'home.heroBtn': 'ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಿ',
    'home.slogan': '“ಸಮಸ್ಯೆಯನ್ನು ನೋಡಿ. ವರದಿ ಮಾಡಿ. ಸರಿಪಡಿಸಿ.”',
    'home.sloganTitle': 'NagarDristi AI ನಾಗರಿಕ ಘೋಷಣೆ',

    'hosts.title': 'ಆಯೋಜಕರ ಸಂದೇಶ',
    'hosts.quote': '“ನಿಮ್ಮ ವರದಿಯು ಬದಲಾವಣೆ ತರಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ. ಮೂಲಸೌಕರ್ಯ ಸಮಸ್ಯೆಗಳನ್ನು ಗುರುತಿಸಲು, ನಿರ್ವಹಣೆಗೆ ಆದ್ಯತೆ ನೀಡಲು ಮತ್ತು ಅವುಗಳ ಪ್ರಗತಿಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಲು NagarDristi AI ನಾಗರಿಕರು ಮತ್ತು ತಂತ್ರಜ್ಞಾನವನ್ನು ಒಟ್ಟುಗೂಡಿಸುತ್ತದೆ.”',
    'hosts.authors': '— ಪ್ರತೀಕ್ ರಾಜ್ ಮತ್ತು ಮೇಘನಾ, ಆಯೋಜಕರು',

    'stats.myTotalReports': 'ನನ್ನ ಒಟ್ಟು ವರದಿಗಳು',
    'stats.myTotalReportsDesc': 'ನೀವು ಸಲ್ಲಿಸಿದ ದೂರುಗಳು',
    'stats.underMaintenance': 'ನಿರ್ವಹಣೆಯಲ್ಲಿವೆ',
    'stats.underMaintenanceDesc': 'ನಿಯೋಜಿಸಲಾಗಿದೆ ಅಥವಾ ಪ್ರಗತಿಯಲ್ಲಿದೆ',
    'stats.fixedCompleted': 'ಸರಿಪಡಿಸಿ ಪೂರ್ಣಗೊಂಡಿದೆ',
    'stats.fixedCompletedDesc': 'ನಿರ್ವಹಣಾ ತಂಡಗಳಿಂದ ದುರಸ್ತಿ ಪರಿಶೀಲಿಸಲಾಗಿದೆ',
    'stats.myMapLocations': 'ನನ್ನ ನಕ್ಷೆ ಸ್ಥಳಗಳು',
    'stats.myMapLocationsDesc': 'ನೀವು ವರದಿ ಮಾಡಿದ ನಕ್ಷೆ ಗುರುತುಗಳು',

    'howItWorks.title': 'ಇದು ಹೇಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ — ಸರಳ ಮತ್ತು ಸುಲಭ',
    'howItWorks.badge': 'ನಾಗರಿಕ ನಿರ್ವಹಣಾ ಕಾರ್ಯವಿಧಾನ',
    'howItWorks.step1Title': '1. ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಮತ್ತು ದೃಢೀಕರಿಸಿ',
    'howItWorks.step1Desc': 'ಸಮಸ್ಯೆಯ ಫೋಟೋ ತೆಗೆಯಿರಿ. AI-ಸಹಾಯದ ಪತ್ತೆಹಚ್ಚುವಿಕೆಯು ದೋಷ ಮತ್ತು ತೀವ್ರತೆಯನ್ನು ಸರಳ ಪದಗಳಲ್ಲಿ ಗುರುತಿಸುತ್ತದೆ, ಮತ್ತು ಅದು ಸರಿಯಾಗಿದೆಯೇ ಎಂದು ನೀವು ದೃಢೀಕರಿಸುತ್ತೀರಿ.',
    'howItWorks.step2Title': '2. ಸ್ಥಳವನ್ನು ನಿಖರವಾಗಿ ಗುರುತಿಸಿ',
    'howItWorks.step2Desc': 'ಒಂದು ಸ್ಪರ್ಶದಿಂದ ನಿಮ್ಮ GPS ಸ್ಥಳವನ್ನು ಪತ್ತೆಹಚ್ಚಿ ಅಥವಾ ದುರಸ್ತಿ ಅಗತ್ಯವಿರುವ ನಿಖರ ಸ್ಥಳವನ್ನು ಗುರುತಿಸಲು ನಕ್ಷೆಯಲ್ಲಿ ಪಿನ್ ಅನ್ನು ಎಳೆಯಿರಿ.',
    'howItWorks.step3Title': '3. ಪರಿಹಾರದವರೆಗೆ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
    'howItWorks.step3Desc': 'ಪರಿಶೀಲಿಸಲಾದ ದುರಸ್ತಿಗೂ ಮುನ್ನ ಮತ್ತು ನಂತರದ ಫೋಟೋಗಳೊಂದಿಗೆ ವರದಿಯಾಗಿದೆ, ನಿಯೋಜಿಸಲಾಗಿದೆ, ಪ್ರಗತಿಯಲ್ಲಿದೆ ಮತ್ತು ಪೂರ್ಣಗೊಂಡಿದೆ ಹಂತಗಳವರೆಗೆ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.',

    'report.pageTitle': 'ಸಾರ್ವಜನಿಕ ಮೂಲಸೌಕರ್ಯ ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಿ',
    'report.pageSubtitle': 'ಸಾರ್ವಜನಿಕ ನಿರ್ವಹಣಾ ತಂಡಗಳಿಗೆ ತಿಳಿಸಲು ಕೆಳಗಿನ ಸರಳ 4-ಹಂತದ ಫಾರ್ಮ್ ಅನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.',
    'report.step1Label': 'ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
    'report.dropTitle': 'ಫೋಟೋ ಆಯ್ಕೆಮಾಡಲು ಕ್ಲಿಕ್ ಮಾಡಿ, ಅಥವಾ ಇಲ್ಲಿಗೆ ಎಳೆಯಿರಿ',
    'report.dropSub': 'ರಸ್ತೆ ಗುಂಡಿಗಳು, ಬೀದಿದೀಪಗಳು, ಬಿರುಕುಗಳು, ನೀರು ಸೋರಿಕೆ, ಚರಂಡಿಗಳು ಇತ್ಯಾದಿಗಳ ಫೋಟೋಗಳನ್ನು ಸ್ವೀಕರಿಸುತ್ತದೆ (JPG, PNG)',
    'report.choosePhoto': 'ಫೋಟೋ ಆಯ್ಕೆಮಾಡಿ',
    'report.sampleTitle': 'ಅಥವಾ ತಕ್ಷಣ ಪರೀಕ್ಷಿಸಲು ಮಾದರಿ ಫೋಟೋವನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ:',
    'report.samplePhotoTag': 'ನಗರಸಭೆಯ ಮಾದರಿ ಫೋಟೋ',
    'report.ready': 'ಸಿದ್ಧವಾಗಿದೆ',
    'report.retakePhoto': 'ಫೋಟೋ ತೆಗೆದುಹಾಕಿ / ಮರು-ತೆಗೆಯಿರಿ',
    'report.analyzingTitle': 'ಚಿತ್ರವನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...',
    'report.analyzingSub': 'ಸಮಸ್ಯೆಯನ್ನು ಪತ್ತೆಹಚ್ಚಲು ಮತ್ತು ತೀವ್ರತೆಯನ್ನು ಅಂದಾಜಿಸಲು ನಮ್ಮ AI ಚಿತ್ರವನ್ನು ಪರಿಶೀಲಿಸುತ್ತಿದೆ.',
    'report.aiTag': 'AI-ಸಹಾಯದ ಪತ್ತೆ',
    'report.confidenceSuffix': 'ವಿಶ್ವಾಸಾರ್ಹತೆ',
    'report.detectedIssueLabel': 'ಪತ್ತೆಯಾದ ಸಮಸ್ಯೆ:',
    'report.confidenceLabel': 'ಪತ್ತೆ ವಿಶ್ವಾಸಾರ್ಹತೆ:',
    'report.severityLabel': 'ತೀವ್ರತೆ:',
    'report.suggestedActionLabel': 'ಸೂಚಿಸಲಾದ ಕ್ರಮ:',
    'report.confirmPrompt': 'ಈ ಸಮಸ್ಯೆ ಸರಿಯಾಗಿದೆಯೇ?',
    'report.btnYes': '✓ ಹೌದು',
    'report.btnConfirmed': '✓ ದೃಢೀಕರಿಸಲಾಗಿದೆ',
    'report.btnChange': '✎ ಬದಲಿಸಿ',
    'report.selectCorrectPrompt': 'ಕೆಳಗಿನ ಆಯ್ಕೆಗಳಿಂದ ಸರಿಯಾದ ಸಮಸ್ಯೆಯನ್ನು ಆರಿಸಿ:',
    'report.unclearTitle': '⚠️ ಸಮಸ್ಯೆಯನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಗುರುತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ',
    'report.unclearDefaultMsg': 'ಈ ಚಿತ್ರದಿಂದ ಮೂಲಸೌಕರ್ಯ ಸಮಸ್ಯೆಯನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಗುರುತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಸ್ಪಷ್ಟವಾದ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಸಮಸ್ಯೆಯನ್ನು ನೀವೇ ಆಯ್ಕೆಮಾಡಿ.',
    'report.uploadClearerPhoto': '📷 ಸ್ಪಷ್ಟ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
    'report.selectManually': 'ಸಮಸ್ಯೆಯನ್ನು ನೀವೇ ಆಯ್ಕೆಮಾಡಿ',

    'report.step2Label': 'ಸ್ಥಳವನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    'report.chooseWard': '-- ರಸ್ತೆ / ಪ್ರದೇಶ / ವಾರ್ಡ್ ಆಯ್ಕೆಮಾಡಿ --',
    'report.useMyLocation': '📍 ನನ್ನ ಸ್ಥಳವನ್ನು ಪತ್ತೆಹಚ್ಚಿ',
    'report.detectingGps': 'ಸ್ಥಳವನ್ನು ಪತ್ತೆಹಚ್ಚಲಾಗುತ್ತಿದೆ...',
    'report.gpsActive': 'ಸ್ಥಳ ಪತ್ತೆಯಾಗಿದೆ',
    'report.useMyGpsLabel': 'ನನ್ನ GPS ಸ್ಥಳವನ್ನು ಬಳಸಿ',
    'report.pinOnMap': '🗺️ ನಕ್ಷೆಯಲ್ಲಿ ಗುರುತಿಸಿ',
    'report.manualLocationPh': 'ಅಥವಾ ರಸ್ತೆ, ಗುರುತು ಅಥವಾ ಪ್ರದೇಶವನ್ನು ನೀವೇ ನಮೂದಿಸಿ',
    'report.enterLocationManually': '✏️ ನೀವೇ ನಮೂದಿಸಿ',
    'report.acquiringGps': '📡 ನಿಮ್ಮ ಸಾಧನದ ಸ್ಥಳವನ್ನು ಪತ್ತೆಹಚ್ಚಲಾಗುತ್ತಿದೆ...',
    'report.gpsSearching': 'ಬ್ರೌಸರ್ / ಸಾಧನದ ಸ್ಥಳ ಸೇವೆಯನ್ನು ಸಂಪರ್ಕಿಸಲಾಗುತ್ತಿದೆ (ಅನುಮತಿ ಕೇಳಿದರೆ ದಯವಿಟ್ಟು ಅನುಮತಿಸಿ)...',
    'report.gpsRetryWifi': 'ನಿಖರ GPS ಸಮಯ ಮೀರಿದೆ. Wi-Fi / OS ಸ್ಥಳ ಸೇವೆಯನ್ನು ಪ್ರಯತ್ನಿಸಲಾಗುತ್ತಿದೆ...',
    'report.gpsPinPending': 'ನಿಖರ ಸ್ಥಳವನ್ನು ಗುರುತಿಸಲು ಕೆಳಗಿನ ನಕ್ಷೆಯಲ್ಲಿ ಎಲ್ಲಿಯಾದರೂ ಕ್ಲಿಕ್ ಮಾಡಿ.',
    'report.gpsHttpsError': 'ಸ್ಥಳ ಪತ್ತೆಗೆ HTTPS ಅಥವಾ localhost ಅಗತ್ಯವಿದೆ. ದಯವಿಟ್ಟು ಪ್ರದೇಶವನ್ನು ಆಯ್ಕೆಮಾಡಿ, ನೀವೇ ನಮೂದಿಸಿ ಅಥವಾ ನಕ್ಷೆಯಲ್ಲಿ ಗುರುತಿಸಿ.',
    'report.gpsUnsupportedError': 'ನಿಮ್ಮ ಬ್ರೌಸರ್ ಸ್ವಯಂಚಾಲಿತ ಸ್ಥಳ ಪತ್ತೆಯನ್ನು ಬೆಂಬಲಿಸುವುದಿಲ್ಲ. ದಯವಿಟ್ಟು ಸ್ಥಳವನ್ನು ನೀವೇ ನಮೂದಿಸಿ ಅಥವಾ ನಕ್ಷೆಯಲ್ಲಿ ಗುರುತಿಸಿ.',
    'report.gpsDeniedError': 'ಸ್ಥಳ ಅನುಮತಿಯನ್ನು ನಿರಾಕರಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಅನುಮತಿಸಿ, ನೀವೇ ನಮೂದಿಸಿ ಅಥವಾ ನಕ್ಷೆಯಲ್ಲಿ ಗುರುತಿಸಿ.',
    'report.gpsUnavailableError': 'ಸಾಧನದ ಸ್ಥಳವನ್ನು ಪತ್ತೆಹಚ್ಚಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಸ್ಥಳವನ್ನು ನೀವೇ ನಮೂದಿಸಿ ಅಥವಾ ನಕ್ಷೆಯಲ್ಲಿ ಗುರುತಿಸಿ.',
    'report.gpsTimeoutError': 'ಸ್ಥಳ ಪತ್ತೆ ಸಮಯ ಮೀರಿದೆ. ದಯವಿಟ್ಟು ಸ್ಥಳವನ್ನು ನೀವೇ ನಮೂದಿಸಿ ಅಥವಾ ನಕ್ಷೆಯಲ್ಲಿ ಗುರುತಿಸಿ.',
    'report.gpsNetworkResolving': 'ನಿರ್ದೇಶಾಂಕಗಳಿಂದ ವಿಳಾಸವನ್ನು ಪಡೆಯಲಾಗುತ್ತಿದೆ...',
    'report.gpsPinpointed': '✅ ಸ್ಥಳ ಗುರುತಿಸಲಾಗಿದೆ',
    'report.gpsAccuracy': '±{meters}ಮೀ ನಿಖರತೆ',
    'report.resetLocation': '✕ ಸ್ಥಳವನ್ನು ಮರುಹೊಂದಿಸಿ',
    'report.pinpointedAddress': '📍 ಗುರುತಿಸಲಾದ ವಿಳಾಸ:',
    'report.detectedPrefix': '📍 ಪತ್ತೆಯಾಗಿದೆ:',
    'report.miniMapHint': 'ನಿಖರವಾದ ದೋಷದ ಸ್ಥಳವನ್ನು ಗುರುತಿಸಲು ಈ ನಕ್ಷೆಯಲ್ಲಿ ಎಲ್ಲಿಯಾದರೂ ಕ್ಲಿಕ್ ಮಾಡಿ ಅಥವಾ ಪಿನ್ ಅನ್ನು ಎಳೆಯಿರಿ.',

    'report.step3Label': 'ಸಂಕ್ಷಿಪ್ತ ವಿವರಣೆ ಸೇರಿಸಿ',
    'report.descPlaceholder': 'ಉದಾ., ಬ್ಯಾಂಕ್ ಎದುರು, ರಸ್ತೆಯ ಎಡಭಾಗದ ಬಸ್ ನಿಲ್ದಾಣದ ಹತ್ತಿರ.',
    'report.step4Label': 'ಸಲ್ಲಿಸಿ',
    'report.submitBtn': 'ದೂರನ್ನು ಸಲ್ಲಿಸಿ',
    'report.submittingBtn': 'ದೂರನ್ನು ನೋಂದಾಯಿಸಲಾಗುತ್ತಿದೆ...',
    'report.submitNote': 'ನಿಮ್ಮ ದೂರನ್ನು ನೋಂದಾಯಿಸಲಾಗುತ್ತದೆ, ಟಿಕೆಟ್ ಸಂಖ್ಯೆ ನೀಡಲಾಗುತ್ತದೆ ಮತ್ತು ನಿಮ್ಮ ನಕ್ಷೆಯಲ್ಲಿ ತೋರಿಸಲಾಗುತ್ತದೆ.',

    'myComplaints.title': 'ನಾನು ವರದಿ ಮಾಡಿದ ದೂರುಗಳು',
    'myComplaints.subtitlePrefix': 'ನಿಮ್ಮ ಖಾತೆಯ ಅಡಿಯಲ್ಲಿ ಸಲ್ಲಿಸಲಾದ ದೂರುಗಳನ್ನು ಮಾತ್ರ (',
    'myComplaints.subtitleSuffix': ') ಇಲ್ಲಿ ತೋರಿಸಲಾಗಿದೆ.',
    'myComplaints.reportNew': 'ಹೊಸ ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಿ',
    'myComplaints.searchPlaceholder': '🔍 ನನ್ನ ದೂರುಗಳನ್ನು ಹುಡುಕಿ (ಟಿಕೆಟ್, ಸಮಸ್ಯೆ, ಸ್ಥಳ)...',
    'myComplaints.allStatuses': 'ಎಲ್ಲಾ ಸ್ಥಿತಿಗಳು',
    'myComplaints.allPriorities': 'ಎಲ್ಲಾ ಆದ್ಯತೆಗಳು',
    'myComplaints.emptyTable': 'ಇನ್ನೂ ಯಾವುದೇ ದೂರುಗಳು ದಾಖಲಾಗಿಲ್ಲ. ನಿಮ್ಮ ಮೊದಲ ವರದಿಯನ್ನು ಸಲ್ಲಿಸಲು "ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಿ" ಟ್ಯಾಬ್ ಬಳಸಿ.',
    'myComplaints.emptyTitle': 'ನನ್ನ ವರದಿಗಳು: 0',
    'myComplaints.emptyDesc': 'ನೀವು ಇನ್ನೂ ಯಾವುದೇ ಸಾರ್ವಜನಿಕ ಮೂಲಸೌಕರ್ಯ ದೋಷಗಳನ್ನು ವರದಿ ಮಾಡಿಲ್ಲ. ನೀವು ದೂರು ಸಲ್ಲಿಸಿದಾಗ, ಅದು ಇಲ್ಲಿ ಮತ್ತು ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ನಕ್ಷೆಯಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.',
    'myComplaints.reportFirst': 'ನಿಮ್ಮ ಮೊದಲ ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಿ',
    'myComplaints.awaitingCrew': 'ನಿರ್ವಹಣಾ ತಂಡದ ನಿಯೋಜನೆಗಾಗಿ ಕಾಯುತ್ತಿದೆ',
    'myComplaints.assignedCrew': 'ನಿಯೋಜಿತ ತಂಡ:',
    'myComplaints.trackFullDetails': 'ಪೂರ್ಣ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ',
    'myComplaints.descriptionPrefix': 'ವಿವರಣೆ:',

    'table.ticket': 'ಟಿಕೆಟ್ #',
    'table.photo': 'ಫೋಟೋ',
    'table.issueDetected': 'ಪತ್ತೆಯಾದ ಸಮಸ್ಯೆ',
    'table.severity': 'ತೀವ್ರತೆ',
    'table.location': 'ಸ್ಥಳ',
    'table.reportedOn': 'ವರದಿ ದಿನಾಂಕ',
    'table.status': 'ಸ್ಥಿತಿ',
    'table.action': 'ಕ್ರಮ',
    'table.actions': 'ಕ್ರಮಗಳು',
    'table.citizen': 'ನಾಗರಿಕರು',
    'table.issueType': 'ಸಮಸ್ಯೆಯ ಪ್ರಕಾರ',
    'table.aiPriority': 'AI ಆದ್ಯತೆ',
    'table.department': 'ಇಲಾಖೆ',

    'myMap.title': 'ನನ್ನ ವೈಯಕ್ತಿಕ ನಕ್ಷೆ',
    'myMap.subtitlePrefix': 'ನೀವು ವರದಿ ಮಾಡಿದ ಮೂಲಸೌಕರ್ಯ ಸಮಸ್ಯೆಗಳನ್ನು ಮಾತ್ರ ತೋರಿಸುವ ಸಂವಾದಾತ್ಮಕ ನಕ್ಷೆ (',
    'myMap.subtitleSuffix': ' ದೂರುಗಳು).',
    'myMap.hideHotspots': 'ಸಾಂದ್ರತಾ ವಲಯಗಳನ್ನು ಮರೆಮಾಡಿ',
    'myMap.showHotspots': 'AI ಸಾಂದ್ರತಾ ವಲಯಗಳನ್ನು ತೋರಿಸಿ',

    'track.title': 'ದೂರಿನ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ',
    'track.subtitle': 'ನೇರ ನಿರ್ವಹಣಾ ಪ್ರಗತಿಯನ್ನು ವೀಕ್ಷಿಸಲು ನಿಮ್ಮ ದೂರಿನ ಟಿಕೆಟ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.',
    'track.placeholder': 'ಉದಾ., CMP-2026-0001',
    'track.btn': 'ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ',
    'track.loading': 'ದೂರಿನ ವಿವರಗಳನ್ನು ಪಡೆಯಲಾಗುತ್ತಿದೆ...',
    'track.notFoundTitle': 'ದೂರು ಕಂಡುಬಂದಿಲ್ಲ',
    'track.notFoundDesc': 'ನಗರಸಭೆ ದಾಖಲೆಯಲ್ಲಿ "{ticket}" ಗೆ ಹೊಂದಿಕೆಯಾಗುವ ಯಾವುದೇ ದೂರು ಕಂಡುಬಂದಿಲ್ಲ.',
    'track.errorLoading': 'ದೂರಿನ ವಿವರಗಳನ್ನು ಲೋಡ್ ಮಾಡುವಲ್ಲಿ ದೋಷ',
    'track.prioritySuffix': 'ಆದ್ಯತೆ',
    'track.reportedOnPrefix': 'ವರದಿ ದಿನಾಂಕ:',
    'track.assignedCrew': 'ನಿಯೋಜಿತ ನಿರ್ವಹಣಾ ತಂಡ',
    'track.notDispatched': 'ಇನ್ನೂ ಕಳುಹಿಸಲಾಗಿಲ್ಲ',
    'track.scheduledDate': 'ನಿಗದಿತ ದಿನಾಂಕ',
    'track.standardQueue': 'ಸಾಮಾನ್ಯ ಕಾರ್ಯಾಚರಣಾ ಸರತಿ',
    'track.inspectionImagery': 'ತಪಾಸಣೆ ಚಿತ್ರಗಳು',
    'track.restorationCompleted': '✅ ಪ್ರಮಾಣೀಕೃತ ದುರಸ್ತಿ ಪೂರ್ಣಗೊಂಡಿದೆ',
    'track.actionTaken': 'ತೆಗೆದುಕೊಂಡ ಕ್ರಮ:',
    'track.certifiedBy': 'ಪ್ರಮಾಣೀಕರಿಸಿದವರು:',
    'track.onDate': 'ದಿನಾಂಕ:',

    'profile.title': 'ಬಳಕೆದಾರರ ಖಾತೆ ಪ್ರೊಫೈಲ್',
    'profile.name': 'ಹೆಸರು:',
    'profile.email': 'ಇಮೇಲ್:',
    'profile.phone': 'ಫೋನ್:',
    'profile.accountType': 'ಖಾತೆ ಪ್ರಕಾರ:',
    'profile.totalReported': 'ವರದಿ ಮಾಡಿದ ಒಟ್ಟು ದೂರುಗಳು:',
    'profile.roleCitizen': 'ನೋಂದಾಯಿತ ಸಾರ್ವಜನಿಕ ನಾಗರಿಕ',
    'profile.roleAdmin': 'NagarDristi AI ಸಮನ್ವಯಕಾರ',
    'profile.none': 'ಯಾವುದೂ ಇಲ್ಲ',

    'admin.title': 'NagarDristi AI ಸಮನ್ವಯಕಾರರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    'admin.coordinatorName': 'NagarDristi AI ಸಮನ್ವಯಕಾರರು: ಪ್ರತೀಕ್ ರಾಜ್',
    'admin.subtitle': 'ನಗರವ್ಯಾಪಿ ಮೂಲಸೌಕರ್ಯ ಸ್ಥಿತಿ, ದೋಷ ಸರತಿಗಳು, ಆದ್ಯತೆ ಅಂಕ ಮತ್ತು ತಂಡ ನಿಯೋಜನೆ.',
    'admin.statTotal': 'ಒಟ್ಟು ದೂರುಗಳು',
    'admin.statTotalDesc': 'ಎಲ್ಲಾ ಸಲ್ಲಿಸಿದ ವರದಿಗಳು',
    'admin.statHighPriority': 'ಹೆಚ್ಚಿನ ಆದ್ಯತೆ',
    'admin.statHighPriorityDesc': 'ಗಂಭೀರ ಮತ್ತು ಹೆಚ್ಚಿನ ತೀವ್ರತೆ',
    'admin.statInProgress': 'ಪ್ರಗತಿಯಲ್ಲಿದೆ',
    'admin.statInProgressDesc': 'ಸಕ್ರಿಯ ದುರಸ್ತಿಯಲ್ಲಿದೆ',
    'admin.statCompleted': 'ಪೂರ್ಣಗೊಂಡಿದೆ',
    'admin.statCompletedDesc': 'ದುರಸ್ತಿ ಮಾಡಿ ಪರಿಶೀಲಿಸಲಾಗಿದೆ',

    'pipeline.title': 'ಸಮನ್ವಯಕಾರರ ದೂರುಗಳ ನಿರ್ವಹಣಾ ಪಟ್ಟಿ',
    'pipeline.subtitle': 'ವರದಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, AI ಸಲಹೆಗಳನ್ನು ಮೌಲ್ಯಮಾಪನ ಮಾಡಿ, ನಿರ್ವಹಣಾ ತಂಡಗಳನ್ನು ನಿಯೋಜಿಸಿ ಮತ್ತು ನಕಲಿ ದಾಖಲೆಗಳನ್ನು ನಿರ್ವಹಿಸಿ.',
    'pipeline.searchPlaceholder': '🔍 ದೂರುಗಳನ್ನು ಹುಡುಕಿ (ಟಿಕೆಟ್ #, ನಾಗರಿಕ, ಸಮಸ್ಯೆ, ವಾರ್ಡ್)...',
    'pipeline.allIssueTypes': 'ಎಲ್ಲಾ ಸಮಸ್ಯೆ ಪ್ರಕಾರಗಳು',
    'pipeline.noMatches': 'ಫಿಲ್ಟರ್ ಮಾನದಂಡಗಳಿಗೆ ಯಾವುದೇ ದೂರುಗಳು ಹೊಂದಿಕೆಯಾಗಲಿಲ್ಲ.',
    'pipeline.noneYet': 'ಇನ್ನೂ ಯಾವುದೇ ದೂರುಗಳು ನೋಂದಾಯಿಸಲ್ಪಟ್ಟಿಲ್ಲ.',
    'pipeline.possibleDup': '⚠️ ಸಂಭಾವ್ಯ ನಕಲಿ ದೂರು',
    'pipeline.aiSummaryTag': 'AI-ರಚಿತ ಸಾರಾಂಶ',
    'pipeline.adminCalibrated': '⚖️ ನಿರ್ವಾಹಕರಿಂದ ಸರಿಪಡಿಸಲಾಗಿದೆ',
    'pipeline.coordOverridden': '⚖️ ಸಮನ್ವಯಕಾರರಿಂದ ತಿದ್ದುಪಡಿ',
    'pipeline.aiPriorityLabel': '🤖 AI-ಸಹಾಯದ ಆದ್ಯತೆ',
    'pipeline.btnAssign': '👷 ನಿಯೋಜಿಸಿ',
    'pipeline.btnStartWork': '⏳ ಕೆಲಸ ಪ್ರಾರಂಭಿಸಿ',
    'pipeline.btnComplete': '✅ ಪೂರ್ಣಗೊಳಿಸಿ',
    'pipeline.btnGovtPortal': '🏛️ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್',
    'pipeline.btnOverride': '⚖️ ತಿದ್ದುಪಡಿ',
    'pipeline.btnCorrect': '✏️ ಸರಿಪಡಿಸಿ',
    'pipeline.titleAssign': 'ನಿರ್ವಹಣಾ ತಂಡವನ್ನು ನಿಯೋಜಿಸಿ',
    'pipeline.titleGovt': 'ಸಹಾಯ / ಸರ್ಕಾರಿ ಕುಂದುಕೊರತೆ ಪೋರ್ಟಲ್‌ಗೆ ಕಳುಹಿಸಿ',
    'pipeline.titleOverride': 'ಸಮನ್ವಯಕಾರರು ಪತ್ತೆಯಾದ ಸಮಸ್ಯೆಯನ್ನು ತಿದ್ದುಪಡಿ ಮಾಡಿ',

    'cityMap.title': 'ನಗರ ಮೂಲಸೌಕರ್ಯ ಸಮಸ್ಯೆಗಳ ಸಾಂದ್ರತಾ ನಕ್ಷೆ',
    'cityMap.subtitle': 'ಭೌಗೋಳಿಕ ಸಾಂದ್ರತೆ ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ಮುನ್ನೆಚ್ಚರಿಕೆ ನಿರ್ವಹಣಾ ವಲಯಗಳು.',
    'map.hotspotZone': 'AI ಸಾಂದ್ರತಾ ವಲಯ:',
    'map.aiHotspotCluster': 'AI ಸಾಂದ್ರತಾ ಗುಂಪು',
    'map.riskLevel': 'ಅಪಾಯದ ಮಟ್ಟ:',
    'map.riskSuffix': 'ಅಪಾಯ',
    'map.clusteredComplaints': 'ಒಟ್ಟುಗೂಡಿದ ದೂರುಗಳು:',
    'map.radius': 'ವ್ಯಾಪ್ತಿ:',
    'map.ticket': 'ಟಿಕೆಟ್:',
    'map.reported': 'ವರದಿ ದಿನಾಂಕ:',
    'map.location': 'ಸ್ಥಳ:',
    'map.trackProgress': 'ದುರಸ್ತಿ ಪ್ರಗತಿ ಪರಿಶೀಲಿಸಿ',
    'map.trackIncident': 'ಪ್ರಕರಣವನ್ನು ಪರಿಶೀಲಿಸಿ',
    'map.defaultExplanation': 'AI ಗುಂಪು ವಿಶ್ಲೇಷಣೆಯಿಂದ ಪುನರಾವರ್ತಿತ ಸಾರ್ವಜನಿಕ ಮೂಲಸೌಕರ್ಯ ದೋಷಗಳ ಹೆಚ್ಚಿನ ಸಾಂದ್ರತೆ ಪತ್ತೆಯಾಗಿದೆ.',
    'map.loading': 'ನಕ್ಷೆ ದೂರುಗಳು ಮತ್ತು ಸಾಂದ್ರತಾ ಗುರುತುಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...',
    'map.emptyCity': 'ಆಯ್ಕೆಮಾಡಿದ ನಕ್ಷೆ ಫಿಲ್ಟರ್‌ಗಳಿಗೆ ಯಾವುದೇ ದೂರುಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ.',
    'map.emptyMyMap': 'ಪ್ರಸ್ತುತ ವೀಕ್ಷಣೆಗೆ ಯಾವುದೇ ವರದಿಯಾದ ದೂರುಗಳಿಲ್ಲ. ಇಲ್ಲಿ ಗುರುತನ್ನು ನೋಡಲು ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಿ.',
    'map.resetFilters': 'ಫಿಲ್ಟರ್‌ಗಳನ್ನು ಮರುಹೊಂದಿಸಿ',
    'map.legendTitle': 'ಆದ್ಯತೆಯ ಸೂಚಿ:',
    'map.hotspotClusterLegend': 'ಸಾಂದ್ರತಾ ವಲಯ',
    'map.issueLabel': 'ಸಮಸ್ಯೆ:',
    'map.priorityLabel': 'ಆದ್ಯತೆ:',
    'map.statusLabel': 'ಸ್ಥಿತಿ:',
    'map.dateLabel': 'ದಿನಾಂಕ:',
    'map.showingCount': '{count} ದೂರು ಗುರುತುಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ',

    'assets.title': 'ಸಾರ್ವಜನಿಕ ಮೂಲಸೌಕರ್ಯ ಆಸ್ತಿ ಪಟ್ಟಿ',
    'assets.subtitle': 'ನೋಂದಾಯಿತ ಮೂಲಸೌಕರ್ಯ ಆಸ್ತಿಗಳು, ಸ್ಥಿತಿ ರೇಟಿಂಗ್‌ಗಳು ಮತ್ತು ತಪಾಸಣೆ ಇತಿಹಾಸ.',
    'assets.tag': 'ಆಸ್ತಿ ಟ್ಯಾಗ್',
    'assets.name': 'ಹೆಸರು',
    'assets.type': 'ಪ್ರಕಾರ',
    'assets.location': 'ಸ್ಥಳ',
    'assets.condition': 'ಸ್ಥಿತಿ',
    'assets.lastInspection': 'ಕೊನೆಯ ತಪಾಸಣೆ',

    'modal.registerTitle': 'ಹೊಸ ನಾಗರಿಕ ಖಾತೆಯನ್ನು ನೋಂದಾಯಿಸಿ',
    'modal.fullName': 'ಪೂರ್ಣ ಹೆಸರು *',
    'modal.fullNamePh': 'ಉದಾ. ರಮೇಶ್ ಕುಮಾರ್',
    'modal.emailOpt': 'ಇಮೇಲ್ ವಿಳಾಸ (ಐಚ್ಛಿಕ)',
    'modal.emailOptPh': 'ಉದಾ. ramesh@example.com',
    'modal.phoneOpt': 'ಮೊಬೈಲ್ ಫೋನ್ ಸಂಖ್ಯೆ (ಐಚ್ಛಿಕ)',
    'modal.phoneOptPh': 'ಉದಾ. +91 98765 43210',
    'modal.registerBtn': 'ಖಾತೆಯನ್ನು ನೋಂದಾಯಿಸಿ',

    'modal.assignTitle': 'ನಿರ್ವಹಣಾ ತಂಡವನ್ನು ನಿಯೋಜಿಸಿ',
    'modal.selectTeam': 'ನಿರ್ವಹಣಾ ತಂಡವನ್ನು ಆಯ್ಕೆಮಾಡಿ *',
    'modal.scheduledDate': 'ನಿಗದಿತ ದುರಸ್ತಿ ದಿನಾಂಕ',
    'modal.dispatchNotes': 'ಸೂಚನೆಗಳು / ಕಳುಹಿಸುವ ಟಿಪ್ಪಣಿಗಳು',
    'modal.dispatchNotesPh': 'ಉದಾ. ತಳಪಾಯವನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಬಿಸಿ ಬಿಟುಮೆನ್ ಮಿಶ್ರಣದಿಂದ ಸರಿಪಡಿಸಿ.',
    'modal.dispatchBtn': 'ತಂಡವನ್ನು ನಿಯೋಜಿಸಿ',

    'modal.correctTitle': 'ಪತ್ತೆಯಾದ ಸಮಸ್ಯೆಯನ್ನು ಸರಿಪಡಿಸಿ (ನಿರ್ವಾಹಕರ ತಿದ್ದುಪಡಿ)',
    'modal.correctIssueType': 'ಸರಿಯಾದ ಸಮಸ್ಯೆ ಪ್ರಕಾರ *',
    'modal.severityLevel': 'ತೀವ್ರತೆಯ ಮಟ್ಟ',
    'modal.responsibleDept': 'ಜವಾಬ್ದಾರಿಯುತ ಇಲಾಖೆ',
    'modal.reasonCorrection': 'ತಿದ್ದುಪಡಿಗೆ ಕಾರಣ *',
    'modal.reasonCorrectionPh': 'ಉದಾ. ದೃಶ್ಯ ತಪಾಸಣೆಯಲ್ಲಿ ರಸ್ತೆ ಬಿರುಕಿನ ಬದಲು ಹಾಳಾದ ಮಳೆನೀರು ಚರಂಡಿ ಕಂಡುಬಂದಿದೆ.',
    'modal.saveCorrection': 'ತಿದ್ದುಪಡಿಯನ್ನು ಉಳಿಸಿ',

    'modal.completeTitle': 'ಕೆಲಸ ಪೂರ್ಣಗೊಂಡಿರುವುದನ್ನು ಮತ್ತು ಪರಿಶೀಲನಾ ಫೋಟೋ ದಾಖಲಿಸಿ',
    'modal.uploadCompletion': 'ಪೂರ್ಣಗೊಂಡ ಪರಿಶೀಲನಾ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
    'modal.orSampleRepaired': 'ಅಥವಾ ಮಾದರಿ ದುರಸ್ತಿ ಫೋಟೋ ಬಳಸಿ:',
    'modal.sampleRepairedBtn': '✅ ಮಾದರಿ ದುರಸ್ತಿ ಫೋಟೋ',
    'modal.workAction': 'ನಿರ್ವಹಿಸಿದ ಕೆಲಸ',
    'modal.workActionPh': 'ಉದಾ. ಶೀತಲ ಡಾಂಬರು ಒತ್ತಡ ಮತ್ತು ರಸ್ತೆ ಮೇಲ್ಮೈ ಸಮತಟ್ಟು ಪೂರ್ಣಗೊಂಡಿದೆ.',
    'modal.performedBy': 'ನಿರ್ವಹಿಸಿದವರು',
    'modal.costEstimate': 'ಅಂದಾಜು ವೆಚ್ಚ (₹ INR)',
    'modal.verifyComplete': 'ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಪೂರ್ಣಗೊಳಿಸಿ',

    'modal.officerLoginTitle': '🛡️ NagarDristi AI ಸಮನ್ವಯಕಾರರ ಲಾಗಿನ್',
    'modal.officerNotice': 'ನಿರ್ಬಂಧಿತ NagarDristi AI ಸಮನ್ವಯಕಾರರ ಕನ್ಸೋಲ್. ಅಧಿಕೃತ ಸಮನ್ವಯಕಾರರಿಗೆ ಮಾತ್ರ.',
    'modal.officerEmail': 'ಸಮನ್ವಯಕಾರರ ಇಮೇಲ್ ವಿಳಾಸ *',
    'modal.officerPassword': 'ಪಾಸ್‌ವರ್ಡ್ *',
    'modal.officerPasswordPh': 'ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ',
    'modal.officerSignIn': 'ಸಮನ್ವಯಕಾರರಾಗಿ ಸೈನ್ ಇನ್ ಮಾಡಿ',

    'modal.govtTitle': '🏛️ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ಗೆ ಕಳುಹಿಸಿ (Sahaaya 2.0)',
    'modal.govtNoticeTitle': 'ಸಮನ್ವಯಕಾರರ ಸಹಾಯದ ಏಕೀಕರಣ:',
    'modal.govtNoticeDesc': 'ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಕುಂದುಕೊರತೆ ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ, ನಾಗರಿಕರ ದೂರಿನ ವಿವರಗಳನ್ನು ಸಲ್ಲಿಸಿ ಮತ್ತು ಅಧಿಕೃತ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆಯನ್ನು ಕೆಳಗೆ ದಾಖಲಿಸಿ.',
    'modal.openSahaaya': '🔗 ಅಧಿಕೃತ BBMP Sahaaya 2.0 ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ ↗',
    'modal.govtPortalLabel': 'ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್ / ಇಲಾಖೆ',
    'modal.govtRefLabel': 'ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಉಲ್ಲೇಖ / ಟಿಕೆಟ್ ID *',
    'modal.govtRefPh': 'ಉದಾ. SAHAAYA-2026-88129',
    'modal.govtNotesLabel': 'ಸಲ್ಲಿಕೆ ಟಿಪ್ಪಣಿಗಳು (ಐಚ್ಛಿಕ)',
    'modal.govtNotesPh': 'ಉದಾ. ವಾರ್ಡ್ 12 ರಸ್ತೆ ನಿರ್ವಹಣಾ ವಿಭಾಗದಲ್ಲಿ ನೋಂದಾಯಿಸಲಾಗಿದೆ.',
    'modal.linkGovtBtn': 'ಸರ್ಕಾರಿ ಉಲ್ಲೇಖವನ್ನು ಲಿಂಕ್ ಮಾಡಿ',

    'modal.contactTitle': '📞 NagarDristi AI ಸಂಪರ್ಕ ಮಾಹಿತಿ',
    'modal.contactSubtitle': 'ಸಾರ್ವಜನಿಕ ಮೂಲಸೌಕರ್ಯ ಆಸ್ತಿ ಮೇಲ್ವಿಚಾರಣೆ ಮತ್ತು ನಿರ್ವಹಣೆ',
    'modal.contactHostsLabel': 'ಆಯೋಜಕರು:',
    'modal.contactHostsVal': 'ಪ್ರತೀಕ್ ರಾಜ್ ಮತ್ತು ಮೇಘನಾ',
    'modal.contactEmailLabel': 'ಪ್ರಶ್ನೆಗಳಿಗೆ ಇಮೇಲ್:',
    'modal.contactHqLabel': 'ಪ್ರಧಾನ ಕಚೇರಿ:',
    'modal.contactHqVal': 'CMR ಇನ್‌ಸ್ಟಿಟ್ಯೂಟ್ ಆಫ್ ಟೆಕ್ನಾಲಜಿ, AECS ಲೇಔಟ್, ಬ್ರೂಕ್‌ಫೀಲ್ಡ್, ಬೆಂಗಳೂರು',
    'modal.contactHoursLabel': 'ಕಾರ್ಯನಿರ್ವಹಣಾ ಸಮಯ:',
    'modal.contactHoursVal': '24/7 ತೆರೆದಿರುತ್ತದೆ',

    'common.cancel': 'ರದ್ದುಮಾಡಿ',
    'common.save': 'ಉಳಿಸಿ',
    'common.close': 'ಮುಚ್ಚಿ',
    'common.search': 'ಹುಡುಕಿ',
    'common.loading': 'ಲೋಡ್ ಆಗುತ್ತಿದೆ',
    'common.success': 'ಯಶಸ್ವಿಯಾಗಿದೆ',
    'common.error': 'ದೋಷ',
    'common.logout': 'ಲಾಗ್‌ಔಟ್',
    'common.yes': 'ಹೌದು',
    'common.track': '🔍 ಪರಿಶೀಲಿಸಿ',
    'common.recently': 'ಇತ್ತೀಚೆಗೆ',
    'common.na': 'ಲಭ್ಯವಿಲ್ಲ',

    'footer.title': 'NagarDristi AI — ಸಾರ್ವಜನಿಕ ಮೂಲಸೌಕರ್ಯ ಆಸ್ತಿ ಮೇಲ್ವಿಚಾರಣೆ ಮತ್ತು ನಿರ್ವಹಣೆ',
    'footer.usefulLinks': 'ಉಪಯುಕ್ತ ಕೊಂಡಿಗಳು:',
    'footer.home': 'ಮುಖಪುಟ',
    'footer.reportIssue': 'ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಿ',
    'footer.myComplaints': 'ನನ್ನ ದೂರುಗಳು',
    'footer.trackComplaint': 'ದೂರಿನ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ',
    'footer.contact': 'ಸಂಪರ್ಕಿಸಿ',
    'footer.copy': '© NagarDristi AI. ಎಲ್ಲಾ ಹಕ್ಕುಗಳನ್ನು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.',

    'toast.validImageFormat': 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ JPG, PNG ಅಥವಾ WEBP ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
    'toast.imageTooLarge': 'ಚಿತ್ರದ ಗಾತ್ರ 15MB ಮಿತಿಯನ್ನು ಮೀರಿದೆ. ದಯವಿಟ್ಟು ಚಿಕ್ಕ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
    'toast.issueUnclear': 'ಸಮಸ್ಯೆಯನ್ನು ವಿಶ್ವಾಸಾರ್ಹವಾಗಿ ಗುರುತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಸ್ಪಷ್ಟ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ನೀವೇ ಆಯ್ಕೆಮಾಡಿ.',
    'toast.issueDetected': 'ಸಮಸ್ಯೆ ಪತ್ತೆಯಾಗಿದೆ: {issue} ({confidence}% ವಿಶ್ವಾಸಾರ್ಹತೆ)',
    'toast.issueConfirmed': 'ಸಮಸ್ಯೆ ದೃಢೀಕರಿಸಲಾಗಿದೆ! ದಯವಿಟ್ಟು ಸ್ಥಳವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    'toast.issueSelected': 'ಆಯ್ಕೆಮಾಡಿದ ಸಮಸ್ಯೆ: {issue}',
    'toast.uploadFirst': 'ದಯವಿಟ್ಟು ಮೊದಲು ಸಮಸ್ಯೆಯ ಫೋಟೋವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
    'toast.confirmIssueStep1': 'ದಯವಿಟ್ಟು ಹಂತ 1 ರಲ್ಲಿ ಮೂಲಸೌಕರ್ಯ ಸಮಸ್ಯೆಯನ್ನು ದೃಢೀಕರಿಸಿ ಅಥವಾ ನೀವೇ ಆಯ್ಕೆಮಾಡಿ.',
    'toast.selectLocationStep2': 'ದಯವಿಟ್ಟು ಹಂತ 2 ರಲ್ಲಿ ಸ್ಥಳವನ್ನು ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಪತ್ತೆಹಚ್ಚಿ.',
    'toast.complaintRegistered': 'ದೂರು ನೋಂದಾಯಿಸಲಾಗಿದೆ! ಟಿಕೆಟ್ #{ticket} • ಆದ್ಯತೆ: {priority}',
    'toast.submissionFailed': 'ಸಲ್ಲಿಕೆ ವಿಫಲವಾಗಿದೆ: {err}',
    'toast.mapPinHint': 'ನಿಖರ ಸ್ಥಳವನ್ನು ನಿಗದಿಪಡಿಸಲು ಮಿನಿ-ನಕ್ಷೆಯಲ್ಲಿ ಎಲ್ಲಿಯಾದರೂ ಕ್ಲಿಕ್ ಮಾಡಿ ಅಥವಾ ಪಿನ್ ಅನ್ನು ಎಳೆಯಿರಿ.',
    'toast.locationNear': 'ಸ್ಥಳ ಪತ್ತೆಯಾಗಿದೆ ({lat}, {lng}). ನಕ್ಷೆಯಲ್ಲಿ ಪಿನ್ ಅನ್ನು ಸರಿಹೊಂದಿಸಬಹುದು.',
    'toast.enterTicket': 'ದಯವಿಟ್ಟು ದೂರಿನ ಟಿಕೆಟ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.',
    'toast.authSuccess': 'ಪ್ರಮಾಣೀಕರಣ ಯಶಸ್ವಿಯಾಗಿದೆ! ಸ್ವಾಗತ, ಸಮನ್ವಯಕಾರ ಪ್ರತೀಕ್ ರಾಜ್.',
    'toast.loggedOutOfficer': 'NagarDristi AI ಸಮನ್ವಯಕಾರರ ಪೋರ್ಟಲ್‌ನಿಂದ ಲಾಗ್‌ಔಟ್ ಆಗಿದೆ. ನಾಗರಿಕ ವಿಧಾನಕ್ಕೆ ಹಿಂತಿರುಗಲಾಗಿದೆ.',
    'toast.welcomeUser': 'ಸ್ವಾಗತ, {name}! ನಿಮ್ಮ ದೂರುಗಳ ಸಂಖ್ಯೆ 0 ರಿಂದ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ.',
    'toast.assignedTeam': '{team} ತಂಡಕ್ಕೆ ನಿಯೋಜಿಸಲಾಗಿದೆ! ಸ್ಥಿತಿ "ನಿಯೋಜಿಸಲಾಗಿದೆ" ಗೆ ಬದಲಾಗಿದೆ.',
    'toast.issueCorrected': 'ಸಮಸ್ಯೆಯನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಸರಿಪಡಿಸಲಾಗಿದೆ.',
    'toast.completedComplaint': 'ದೂರನ್ನು ಪರಿಶೀಲಿಸಿ "ಪೂರ್ಣಗೊಂಡಿದೆ" ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ!',
    'toast.statusUpdated': 'ದೂರಿನ ಸ್ಥಿತಿಯನ್ನು {status} ಗೆ ನವೀಕರಿಸಲಾಗಿದೆ.',
    'toast.statusFailed': 'ಸ್ಥಿತಿಯನ್ನು ನವೀಕರಿಸಲು ವಿಫಲವಾಗಿದೆ',
    'toast.govtLinked': 'ಯಶಸ್ವಿಯಾಗಿ ಲಿಂಕ್ ಮಾಡಲಾಗಿದೆ: {ref}',
    'toast.sampleRepairedUsed': 'ಪರಿಶೀಲಿಸಲಾದ ನಗರಸಭೆಯ ದುರಸ್ತಿ ಮಾದರಿ ಫೋಟೋ ಬಳಸಲಾಗುತ್ತಿದೆ.',

    'issue.pothole': 'ರಸ್ತೆ ಗುಂಡಿ',
    'issue.roadCrack': 'ರಸ್ತೆ ಬಿರುಕು',
    'issue.brokenStreetlight': 'ಕೆಟ್ಟ ಬೀದಿದೀಪ',
    'issue.damagedFootpath': 'ಹಾಳಾದ ಪಾದಚಾರಿ ಮಾರ್ಗ',
    'issue.garbageWaste': 'ಕಸ / ತ್ಯಾಜ್ಯ',
    'issue.waterLeakage': 'ನೀರು ಸೋರಿಕೆ',
    'issue.damagedDrainage': 'ಹಾಳಾದ ಚರಂಡಿ',
    'issue.brokenPublicInfra': 'ಹಾಳಾದ ಸಾರ್ವಜನಿಕ ಮೂಲಸೌಕರ್ಯ',
    'issue.damagedRoadSign': 'ಹಾಳಾದ ರಸ್ತೆ ಸಂಕೇತ ಫಲಕ',
    'issue.otherDamage': 'ಇತರ ಕಾಣುವ ಮೂಲಸೌಕರ್ಯ ಹಾನಿ',
    'issue.unableToIdentify': 'ಗುರುತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ',
    'issue.publicInfraShort': 'ಸಾರ್ವಜನಿಕ ಮೂಲಸೌಕರ್ಯ',
    'issue.otherShort': 'ಇತರ ಕಾಣುವ ಹಾನಿ',
    'sample.roadDamage': 'ರಸ್ತೆ ಹಾನಿ',
    'sample.pothole': 'ರಸ್ತೆ ಗುಂಡಿ',
    'sample.garbage': 'ಕಸ',
    'sample.brokenStreetlight': 'ಕೆಟ್ಟ ಬೀದಿದೀಪ',
    'sample.waterLeakage': 'ನೀರು ಸೋರಿಕೆ',
    'sample.damagedFootpath': 'ಹಾಳಾದ ಪಾದಚಾರಿ ಮಾರ್ಗ',

    'status.REPORTED': 'ವರದಿಯಾಗಿದೆ',
    'status.ASSIGNED': 'ನಿಯೋಜಿಸಲಾಗಿದೆ',
    'status.IN_PROGRESS': 'ಪ್ರಗತಿಯಲ್ಲಿದೆ',
    'status.COMPLETED': 'ಪೂರ್ಣಗೊಂಡಿದೆ',

    'severity.LOW': 'ಕಡಿಮೆ',
    'severity.MEDIUM': 'ಮಧ್ಯಮ',
    'severity.HIGH': 'ಹೆಚ್ಚು',
    'severity.CRITICAL': 'ಅತ್ಯಂತ ಗಂಭೀರ',

    'priority.LOW': 'ಕಡಿಮೆ',
    'priority.MEDIUM': 'ಮಧ್ಯಮ',
    'priority.HIGH': 'ಹೆಚ್ಚು',
    'priority.CRITICAL': 'ಅತ್ಯಂತ ಗಂಭೀರ',

    'dept.roads': 'ರಸ್ತೆಗಳು ಮತ್ತು ಸೇತುವೆಗಳು',
    'dept.electrical': 'ವಿದ್ಯುತ್ ಮತ್ತು ದೀಪ ವ್ಯವಸ್ಥೆ',
    'dept.water': 'ನೀರು ಮತ್ತು ಒಳಚರಂಡಿ',
    'dept.sanitation': 'ಸಾರ್ವಜನಿಕ ಕಾಮಗಾರಿ ಮತ್ತು ನೈರ್ಮಲ್ಯ',
    'dept.traffic': 'ಸಂಚಾರ ಮತ್ತು ಸುರಕ್ಷತೆ',
    'dept.municipal': 'ನಗರಸಭೆ ಕಾಮಗಾರಿಗಳು',
    'dept.publicWorks': 'ಸಾರ್ವಜನಿಕ ಕಾಮಗಾರಿ',

    'action.roadMaintenance': 'ರಸ್ತೆ ನಿರ್ವಹಣೆ ಅಗತ್ಯವಿದೆ',
    'action.electricalRepair': 'ವಿದ್ಯುತ್ ದುರಸ್ತಿ ಅಗತ್ಯವಿದೆ',
    'action.footpathRestoration': 'ಪಾದಚಾರಿ ಮಾರ್ಗ ದುರಸ್ತಿ ಅಗತ್ಯವಿದೆ',
    'action.sanitationClearance': 'ನೈರ್ಮಲ್ಯ ತೆರವು ಅಗತ್ಯವಿದೆ',
    'action.pipeRepair': 'ಕೊಳವೆ ದುರಸ್ತಿ ಅಗತ್ಯವಿದೆ',
    'action.drainageRepair': 'ಚರಂಡಿ ದುರಸ್ತಿ ಅಗತ್ಯವಿದೆ',
    'action.publicInfraRepair': 'ಸಾರ್ವಜನಿಕ ಮೂಲಸೌಕರ್ಯ ದುರಸ್ತಿ ಅಗತ್ಯವಿದೆ',
    'action.signReplacement': 'ಸಂಕೇತ ಫಲಕ ಬದಲಾವಣೆ ಅಗತ್ಯವಿದೆ',
    'action.maintenanceInspection': 'ನಿರ್ವಹಣಾ ತಪಾಸಣೆ ಅಗತ್ಯವಿದೆ',
    'action.uploadClearer': 'ದಯವಿಟ್ಟು ಸ್ಪಷ್ಟ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಸಮಸ್ಯೆಯನ್ನು ನೀವೇ ಆಯ್ಕೆಮಾಡಿ.',

    'exp.pothole': 'ವಾಹನಗಳಿಗೆ ಹಾನಿ ಅಥವಾ ಅಪಘಾತಗಳಿಗೆ ಕಾರಣವಾಗಬಹುದಾದ ರಸ್ತೆ ಮೇಲ್ಮೈ ಗುಂಡಿ ಕಂಡುಬಂದಿದೆ.',
    'exp.roadCrack': 'ರಸ್ತೆ ಮೇಲ್ಮೈ ಬಿರುಕುಗಳು ಪತ್ತೆಯಾಗಿವೆ. ನೀರು ಒಳನುಗ್ಗುವುದನ್ನು ತಡೆಯಲು ಬಿಟುಮೆನ್ ಸೀಲಿಂಗ್ ಅಗತ್ಯವಿದೆ.',
    'exp.brokenStreetlight': 'ರಾತ್ರಿ ವೇಳೆ ಗೋಚರತೆ ಮತ್ತು ಸುರಕ್ಷತೆಗೆ ಧಕ್ಕೆ ತರುವ ಉರಿಯದ ಅಥವಾ ಹಾಳಾದ ಬೀದಿದೀಪ.',
    'exp.damagedFootpath': 'ಪಾದಚಾರಿಗಳಿಗೆ ಎಡವಿ ಬೀಳುವ ಅಪಾಯವನ್ನುಂಟುಮಾಡುವ ಮುರಿದ, ಅಸಮ ಅಥವಾ ಸ್ಥಳಾಂತರಗೊಂಡ ಪಾದಚಾರಿ ಮಾರ್ಗ.',
    'exp.garbageWaste': 'ಸಾರ್ವಜನಿಕ ರಸ್ತೆ ಅಥವಾ ಪಾದಚಾರಿ ಮಾರ್ಗವನ್ನು ತಡೆಯುತ್ತಿರುವ ಅನಧಿಕೃತ ಕಸದ ರಾಶಿ.',
    'exp.waterLeakage': 'ರಸ್ತೆಯ ಮೇಲೆ ಹರಿದು ಅಡಿಪಾಯವನ್ನು ಸವೆಸುತ್ತಿರುವ ಒತ್ತಡದ ನೀರಿನ ಕೊಳವೆ ಸೋರಿಕೆ.',
    'exp.damagedDrainage': 'ಚರಂಡಿ ಉಕ್ಕಿ ಹರಿಯಲು ಕಾರಣವಾಗುತ್ತಿರುವ ಮುರಿದ ಚರಂಡಿ ಚೇಂಬರ್ ಅಥವಾ ಕಟ್ಟಿಕೊಂಡ ಮಳೆನೀರು ಕಾಲುವೆ.',
    'exp.brokenPublicInfra': 'ಹಾಳಾದ ಸಾರ್ವಜನಿಕ ರಕ್ಷಣಾ ಬೇಲಿ, ಪಾದಚಾರಿ ತಡೆಗೋಡೆ, ಬಸ್ ತಂಗುದಾಣ ಅಥವಾ ನಾಗರಿಕ ಸೌಲಭ್ಯ.',
    'exp.damagedRoadSign': 'ವಾಹನ ಮಾರ್ಗದರ್ಶನಕ್ಕೆ ಅಡ್ಡಿಯಾಗುತ್ತಿರುವ ಹಾಳಾದ, ಕಾಣೆಯಾದ ಅಥವಾ ಬಾಗಿದ ರಸ್ತೆ ಸೂಚನಾ ಫಲಕ.',
    'exp.otherDamage': 'ನಿರ್ವಹಣಾ ಗಮನ ಅಗತ್ಯವಿರುವ ನಗರಸಭೆ ಮೂಲಸೌಕರ್ಯ ಆಸ್ತಿಯ ಮೇಲಿನ ಕಾಣುವ ಹಾನಿ ಅಥವಾ ದೋಷ.',

    'team.roadsCrewA': 'ರಸ್ತೆ ಮತ್ತು ಪಾದಚಾರಿ ತುರ್ತು ತಂಡ A',
    'team.electricalTeam2': 'ವಿದ್ಯುತ್ ಬೀದಿದೀಪ ದುರಸ್ತಿ ತಂಡ 2',
    'team.waterSquad': 'ನೀರು ಕೊಳವೆ ಮತ್ತು ಒಳಚರಂಡಿ ತ್ವರಿತ ಸ್ಪಂದನ ತಂಡ',
    'team.sanitationRapid': 'ಸಾರ್ವಜನಿಕ ಕಾಮಗಾರಿ ಮತ್ತು ನೈರ್ಮಲ್ಯ ತ್ವರಿತ ತಂಡ',
    'team.structuralDiv': 'ರಚನಾತ್ಮಕ ಮತ್ತು ಗಾರೆ ನಿರ್ವಹಣಾ ವಿಭಾಗ',

    'loc.1': 'MG ರಸ್ತೆ ಮುಖ್ಯ ಕಾರಿಡಾರ್ (ವಾರ್ಡ್ 12 - ಕೇಂದ್ರ)',
    'loc.2': 'ಹೊರ ವರ್ತುಲ ರಸ್ತೆ, ಮಾರತ್ತಹಳ್ಳಿ (ವಾರ್ಡ್ 15 - ಟೆಕ್ ಹಬ್)',
    'loc.3': '14ನೇ ಕ್ರಾಸ್, ಮಲ್ಲೇಶ್ವರಂ (ವಾರ್ಡ್ 04 - ಪಶ್ಚಿಮ)',
    'loc.4': 'ಮಾರ್ಕೆಟ್ ರಸ್ತೆ, ಅವೆನ್ಯೂ ಸ್ಟ್ರೀಟ್ (ವಾರ್ಡ್ 08 - ದಕ್ಷಿಣ)',
    'loc.5': 'ಬನ್ನೇರುಘಟ್ಟ ವೈದ್ಯಕೀಯ ವಲಯ (ವಾರ್ಡ್ 09 - ಆಗ್ನೇಯ)',
    'loc.6': 'ಪೀಣ್ಯ ಕೈಗಾರಿಕಾ ಪ್ರವೇಶ ರಸ್ತೆ (ವಾರ್ಡ್ 22 - ಕೈಗಾರಿಕಾ)',

    'gpsSource.device': 'ಸಾಧನದ GPS ಸಂವೇದಕ',
    'gpsSource.mapPin': 'ನಕ್ಷೆ ಪಿನ್',
    'gpsSource.repositioned': 'ಪಿನ್ ಸ್ಥಳಾಂತರಿಸಲಾಗಿದೆ',
    'gpsSource.mapClicked': 'ನಕ್ಷೆ ಕ್ಲಿಕ್ ಮಾಡಲಾಗಿದೆ',
    'gpsSource.cityCenter': 'ನಗರ ಕೇಂದ್ರ ಕಾರಿಡಾರ್',
    'gpsSource.network': 'ನೆಟ್‌ವರ್ಕ್',

    'cond.good': 'ಉತ್ತಮ',
    'cond.fair': 'ಸಾಧಾರಣ',
    'cond.poor': 'ಕಳಪೆ',
    'cond.critical': 'ಗಂಭೀರ',
    'imgType.BEFORE_REPAIR': 'ದುರಸ್ತಿಗೂ ಮುನ್ನ',
    'imgType.AFTER_REPAIR': 'ದುರಸ್ತಿಯ ನಂತರ',
    'imgType.CITIZEN_UPLOAD': 'ನಾಗರಿಕ ಅಪ್‌ಲೋಡ್',
    'imgType.COMPLETION_VERIFICATION': 'ಪೂರ್ಣಗೊಂಡ ಪರಿಶೀಲನೆ'
  };

  const DICTS = { en: EN, kn: KN };

  const ISSUE_KEY_MAP = {
    'pothole': 'issue.pothole',
    'road crack': 'issue.roadCrack',
    'broken streetlight': 'issue.brokenStreetlight',
    'streetlight': 'issue.brokenStreetlight',
    'damaged footpath': 'issue.damagedFootpath',
    'footpath': 'issue.damagedFootpath',
    'garbage/waste': 'issue.garbageWaste',
    'garbage': 'issue.garbageWaste',
    'water leakage': 'issue.waterLeakage',
    'water leak': 'issue.waterLeakage',
    'damaged drainage': 'issue.damagedDrainage',
    'drainage': 'issue.damagedDrainage',
    'broken public infrastructure': 'issue.brokenPublicInfra',
    'public infrastructure': 'issue.publicInfraShort',
    'damaged road sign': 'issue.damagedRoadSign',
    'other visible infrastructure damage': 'issue.otherDamage',
    'unable to identify': 'issue.unableToIdentify',
    'unclear': 'issue.unableToIdentify'
  };

  const DEPT_KEY_MAP = {
    'roads & bridges': 'dept.roads',
    'electrical & lighting': 'dept.electrical',
    'water & sewerage': 'dept.water',
    'public works & sanitation': 'dept.sanitation',
    'traffic & safety': 'dept.traffic',
    'municipal works': 'dept.municipal',
    'public works': 'dept.publicWorks'
  };

  const ACTION_KEY_MAP = {
    'road maintenance required': 'action.roadMaintenance',
    'electrical repair required': 'action.electricalRepair',
    'footpath restoration required': 'action.footpathRestoration',
    'sanitation clearance required': 'action.sanitationClearance',
    'pipe repair required': 'action.pipeRepair',
    'drainage repair required': 'action.drainageRepair',
    'public infrastructure repair required': 'action.publicInfraRepair',
    'sign replacement required': 'action.signReplacement',
    'maintenance inspection required': 'action.maintenanceInspection',
    'please upload a clearer image or select the issue manually.': 'action.uploadClearer'
  };

  const EXP_KEY_MAP = {
    'pothole': 'exp.pothole',
    'road crack': 'exp.roadCrack',
    'broken streetlight': 'exp.brokenStreetlight',
    'damaged footpath': 'exp.damagedFootpath',
    'garbage/waste': 'exp.garbageWaste',
    'water leakage': 'exp.waterLeakage',
    'damaged drainage': 'exp.damagedDrainage',
    'broken public infrastructure': 'exp.brokenPublicInfra',
    'damaged road sign': 'exp.damagedRoadSign',
    'other visible infrastructure damage': 'exp.otherDamage'
  };

  const TEAM_KEY_MAP = {
    'roads & pavement emergency crew a': 'team.roadsCrewA',
    'electrical luminaire repair team 2': 'team.electricalTeam2',
    'waterline & sewerage fast response squad': 'team.waterSquad',
    'public works & sanitation rapid team': 'team.sanitationRapid',
    'structural & masonry maintenance division': 'team.structuralDiv'
  };

  const I18n = {
    currentLang: 'en',

    init() {
      const saved = this.getSavedLanguage();
      this.currentLang = SUPPORTED_LANGS.includes(saved) ? saved : 'en';
      this.applyDocumentMeta();
      this.translateDOM();
      this.updateSwitcherState();
    },

    getSavedLanguage() {
      try {
        return localStorage.getItem(STORAGE_KEY) || 'en';
      } catch (e) {
        return 'en';
      }
    },

    getLanguage() {
      return this.currentLang || 'en';
    },

    isKannada() {
      return this.currentLang === 'kn';
    },

    t(key, params) {
      const dict = DICTS[this.currentLang] || EN;
      let text = dict[key];
      if (text === undefined) {
        text = EN[key] !== undefined ? EN[key] : key;
      }
      if (params && typeof text === 'string') {
        Object.keys(params).forEach((k) => {
          text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(params[k]));
        });
      }
      return text;
    },

    setLanguage(lang, options = {}) {
      const next = SUPPORTED_LANGS.includes(lang) ? lang : 'en';
      const changed = next !== this.currentLang;
      this.currentLang = next;

      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (e) {
        // Ignore storage restrictions
      }

      this.applyDocumentMeta();
      this.translateDOM();
      this.updateSwitcherState();

      // Refresh dynamic views without discarding active user input or session state
      if (global.App && typeof global.App.refreshLanguageUI === 'function') {
        global.App.refreshLanguageUI();
      }
      if (global.IssueDetection && typeof global.IssueDetection.refreshLanguageUI === 'function') {
        global.IssueDetection.refreshLanguageUI();
      }
      if (global.AdminDashboard && typeof global.AdminDashboard.refreshLanguageUI === 'function') {
        global.AdminDashboard.refreshLanguageUI();
      }
      if (global.HotspotMap && typeof global.HotspotMap.refreshLanguageUI === 'function') {
        global.HotspotMap.refreshLanguageUI();
      }

      if (changed && !options.silent && global.App && typeof global.App.showToast === 'function') {
        global.App.showToast(next === 'kn' ? this.t('lang.switchedToKn') : this.t('lang.switchedToEn'), 'info');
      }
    },

    applyDocumentMeta() {
      if (typeof document === 'undefined') return;
      document.documentElement.lang = this.currentLang;
      document.title = this.t('app.title');
      const descMeta = document.querySelector('meta[name="description"]');
      if (descMeta) {
        descMeta.setAttribute('content', this.t('app.description'));
      }
    },

    updateSwitcherState() {
      if (typeof document === 'undefined') return;
      const enBtn = document.getElementById('lang-btn-en');
      const knBtn = document.getElementById('lang-btn-kn');
      const group = document.getElementById('lang-switcher');

      if (group) {
        group.setAttribute('aria-label', this.t('lang.groupLabel'));
      }
      if (enBtn) {
        const active = this.currentLang === 'en';
        enBtn.classList.toggle('active', active);
        enBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
        enBtn.setAttribute('title', this.t('lang.switchToEn'));
      }
      if (knBtn) {
        const active = this.currentLang === 'kn';
        knBtn.classList.toggle('active', active);
        knBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
        knBtn.setAttribute('title', this.t('lang.switchToKn'));
      }
    },

    translateDOM(root = document) {
      if (!root || !root.querySelectorAll) return;

      root.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (key) el.textContent = this.t(key);
      });

      root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (key) el.setAttribute('placeholder', this.t(key));
      });

      root.querySelectorAll('[data-i18n-title]').forEach((el) => {
        const key = el.getAttribute('data-i18n-title');
        if (key) el.setAttribute('title', this.t(key));
      });

      root.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
        const key = el.getAttribute('data-i18n-aria-label');
        if (key) el.setAttribute('aria-label', this.t(key));
      });
    },

    translateIssue(issueType) {
      if (!issueType) return '';
      const key = ISSUE_KEY_MAP[String(issueType).trim().toLowerCase()];
      return key ? this.t(key) : issueType;
    },

    translateStatus(status) {
      if (!status) return '';
      const norm = String(status).trim().toUpperCase().replace(/\s+/g, '_');
      const key = `status.${norm}`;
      const val = this.t(key);
      return val !== key ? val : String(status).replace('_', ' ');
    },

    translateSeverity(sev) {
      if (!sev) return '';
      const norm = String(sev).trim().toUpperCase();
      const key = `severity.${norm}`;
      const val = this.t(key);
      return val !== key ? val : sev;
    },

    translatePriority(level) {
      if (!level) return '';
      const norm = String(level).trim().toUpperCase();
      const key = `priority.${norm}`;
      const val = this.t(key);
      return val !== key ? val : level;
    },

    translateDepartment(dept) {
      if (!dept) return '';
      const key = DEPT_KEY_MAP[String(dept).trim().toLowerCase()];
      return key ? this.t(key) : dept;
    },

    translateSuggestedAction(action) {
      if (!action) return '';
      const key = ACTION_KEY_MAP[String(action).trim().toLowerCase()];
      return key ? this.t(key) : action;
    },

    translateAiExplanation(issueType, rawExplanation) {
      if (!this.isKannada()) {
        return rawExplanation || (EXP_KEY_MAP[String(issueType || '').toLowerCase()] ? this.t(EXP_KEY_MAP[String(issueType || '').toLowerCase()]) : '');
      }
      const key = EXP_KEY_MAP[String(issueType || '').trim().toLowerCase()];
      if (key) return this.t(key);
      if (rawExplanation) {
        if (rawExplanation.toLowerCase().includes('could not identify')) {
          return this.t('report.unclearDefaultMsg');
        }
        return rawExplanation;
      }
      return this.t('exp.otherDamage');
    },

    translateTeam(teamName) {
      if (!teamName) return '';
      const key = TEAM_KEY_MAP[String(teamName).trim().toLowerCase()];
      return key ? this.t(key) : teamName;
    },

    translateLocationLabel(locId, fallbackName, fallbackWard) {
      if (locId && this.t(`loc.${locId}`) !== `loc.${locId}`) {
        return this.t(`loc.${locId}`);
      }
      if (!this.isKannada()) {
        return fallbackWard ? `${fallbackName || 'Corridor'} (${fallbackWard})` : (fallbackName || 'Civic Area');
      }
      const locTranslations = {
        'MG Road Arterial Corridor': 'MG ರಸ್ತೆ ಮುಖ್ಯ ಕಾರಿಡಾರ್',
        'Outer Ring Road, Marathahalli': 'ಹೊರ ವರ್ತುಲ ರಸ್ತೆ, ಮಾರತ್ತಹಳ್ಳಿ',
        '14th Cross, Malleshwaram': '14ನೇ ಕ್ರಾಸ್, ಮಲ್ಲೇಶ್ವರಂ',
        'Market Road, Avenue Street': 'ಮಾರ್ಕೆಟ್ ರಸ್ತೆ, ಅವೆನ್ಯೂ ಸ್ಟ್ರೀಟ್',
        'Bannerghatta Medical Enclave': 'ಬನ್ನೇರುಘಟ್ಟ ವೈದ್ಯಕೀಯ ವಲಯ',
        'Peenya Industrial Access Road': 'ಪೀಣ್ಯ ಕೈಗಾರಿಕಾ ಪ್ರವೇಶ ರಸ್ತೆ',
        'MG Road Sector': 'MG ರಸ್ತೆ ವಲಯ',
        'Civic Area': 'ನಾಗರಿಕ ಪ್ರದೇಶ',
        'Corridor': 'ರಸ್ತೆ ವಲಯ'
      };
      const wardTranslations = {
        'Ward 12 - Central': 'ವಾರ್ಡ್ 12 - ಕೇಂದ್ರ',
        'Ward 15 - Tech Hub': 'ವಾರ್ಡ್ 15 - ಟೆಕ್ ಹಬ್',
        'Ward 04 - West': 'ವಾರ್ಡ್ 04 - ಪಶ್ಚಿಮ',
        'Ward 08 - South': 'ವಾರ್ಡ್ 08 - ದಕ್ಷಿಣ',
        'Ward 09 - South-East': 'ವಾರ್ಡ್ 09 - ಆಗ್ನೇಯ',
        'Ward 22 - Industrial': 'ವಾರ್ಡ್ 22 - ಕೈಗಾರಿಕಾ',
        'District': 'ಜಿಲ್ಲೆ'
      };
      const n = locTranslations[fallbackName] || fallbackName || 'ನಾಗರಿಕ ಪ್ರದೇಶ';
      if (!fallbackWard) return n;
      const w = wardTranslations[fallbackWard] || fallbackWard;
      return `${n} (${w})`;
    },

    translateGpsSource(source) {
      if (!source) return '';
      if (source === 'Device GPS Sensor') return this.t('gpsSource.device');
      if (source === 'Map Pin') return this.t('gpsSource.mapPin');
      if (source === 'Pin Repositioned') return this.t('gpsSource.repositioned');
      if (source === 'Map Clicked') return this.t('gpsSource.mapClicked');
      if (source === 'City Center Corridor') return this.t('gpsSource.cityCenter');
      if (source.startsWith('Network (')) {
        return source.replace('Network', this.t('gpsSource.network'));
      }
      return source;
    },

    translateAssetCondition(cond) {
      if (!cond) return '';
      const key = `cond.${String(cond).trim().toLowerCase()}`;
      const val = this.t(key);
      return val !== key ? val : cond;
    },

    translateAssetType(type) {
      if (!this.isKannada() || !type) return type;
      const map = {
        'Roadway': 'ರಸ್ತೆ ಮಾರ್ಗ',
        'Road': 'ರಸ್ತೆ',
        'Streetlight': 'ಬೀದಿದೀಪ',
        'Lighting': 'ದೀಪ ವ್ಯವಸ್ಥೆ',
        'Water Pipeline': 'ನೀರಿನ ಕೊಳವೆ ಮಾರ್ಗ',
        'Drainage': 'ಚರಂಡಿ',
        'Footpath': 'ಪಾದಚಾರಿ ಮಾರ್ಗ',
        'Sidewalk': 'ಪಾದಚಾರಿ ಮಾರ್ಗ',
        'Traffic Signal': 'ಸಂಚಾರ ಸಿಗ್ನಲ್',
        'Public Facility': 'ಸಾರ್ವಜನಿಕ ಸೌಲಭ್ಯ'
      };
      return map[type] || type;
    },

    translateImageType(imgType) {
      if (!imgType) return '';
      const norm = String(imgType).trim().toUpperCase().replace(/\s+/g, '_');
      const key = `imgType.${norm}`;
      const val = this.t(key);
      return val !== key ? val : String(imgType).replace(/_/g, ' ');
    },

    translateServerMessage(msg) {
      if (!this.isKannada() || !msg) return msg;
      const exactMap = {
        'Name is required to register.': 'ನೋಂದಾಯಿಸಲು ಹೆಸರು ಅಗತ್ಯವಿದೆ.',
        'Account already exists. Logged in successfully.': 'ಖಾತೆ ಈಗಾಗಲೇ ಅಸ್ತಿತ್ವದಲ್ಲಿದೆ. ಯಶಸ್ವಿಯಾಗಿ ಲಾಗಿನ್ ಆಗಿದೆ.',
        'Invalid NagarDristi AI Coordinator credentials.': 'ಅಮಾನ್ಯ NagarDristi AI ಸಮನ್ವಯಕಾರರ ವಿವರಗಳು.',
        'Invalid Municipal Officer credentials. Please check your email and password.': 'ಅಮಾನ್ಯ ಸಮನ್ವಯಕಾರರ ವಿವರಗಳು. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಪರಿಶೀಲಿಸಿ.',
        'Password is required for Municipal Officer access.': 'ಪ್ರವೇಶಕ್ಕಾಗಿ ಪಾಸ್‌ವರ್ಡ್ ಅಗತ್ಯವಿದೆ.',
        'Failed to register account': 'ಖಾತೆ ನೋಂದಣಿ ವಿಫಲವಾಗಿದೆ',
        'Official Government Reference ID is required.': 'ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಉಲ್ಲೇಖ ID ಅಗತ್ಯವಿದೆ.',
        'Complaint not found.': 'ದೂರು ಕಂಡುಬಂದಿಲ್ಲ.',
        'Complaint not found': 'ದೂರು ಕಂಡುಬಂದಿಲ್ಲ.'
      };
      return exactMap[msg] || msg;
    },

    translateHotspotExplanation(h) {
      if (!this.isKannada()) {
        return h.explanation || this.t('map.defaultExplanation');
      }
      const dom = this.translateIssue(h.dominantIssue || '');
      const count = h.complaintCount || 0;
      if (h.classificationNature === 'Repeated Infrastructure Failures') {
        return `ಪುನರಾವರ್ತಿತ ಮೂಲಸೌಕರ್ಯ ದೋಷಗಳು ಪತ್ತೆಯಾಗಿವೆ (${dom}: ${count} ಪ್ರಕರಣಗಳು). ಇದು ನಿರಂತರ ರಚನಾತ್ಮಕ ಸವೆತವನ್ನು ಸೂಚಿಸುತ್ತದೆ.`;
      }
      if (h.classificationNature === 'Increasing Complaint Trend') {
        return 'ಇತ್ತೀಚಿನ ತಿಂಗಳುಗಳಲ್ಲಿ ದೂರುಗಳ ಸಂಖ್ಯೆಯಲ್ಲಿ ಗಮನಾರ್ಹ ಹೆಚ್ಚಳ ಕಂಡುಬಂದಿದೆ.';
      }
      if (h.classificationNature === 'High Complaint Volume') {
        return `ಒಟ್ಟು ದೂರುಗಳ ಪ್ರಮಾಣ ಹೆಚ್ಚಾಗಿದೆ (${count} ವರದಿಗಳು). ಹೆಚ್ಚಿನ ನಗರ ದಟ್ಟಣೆಯ ಪ್ರದೇಶವಾಗಿದೆ.`;
      }
      return this.t('map.defaultExplanation');
    },

    formatDate(dateStr) {
      if (!dateStr) return this.t('common.recently');
      try {
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        return d.toLocaleDateString(this.isKannada() ? 'kn-IN' : 'en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });
      } catch (e) {
        return dateStr;
      }
    }
  };

  global.I18n = I18n;
})(typeof window !== 'undefined' ? window : globalThis);
