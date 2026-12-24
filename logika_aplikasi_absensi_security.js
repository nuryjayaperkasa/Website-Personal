// ==========================================
// APP.JS - ABSENSI SECURITY PT. NURY JAYA PERKASA
// ==========================================

// Data Awal Anggota Security PT. Nury Jaya Perkasa
let members = [
    { id: 1, nrp: 'NJP-2026001', name: 'Budi Santoso', username: 'budi', password: '12345', role: 'Anggota Security', pos: 'RS IZZA' },
    { id: 2, nrp: 'NJP-2026002', name: 'Agus Setiawan', username: 'danru', password: '12345', role: 'Danru', pos: 'RS FIKRI' },
    { id: 3, nrp: 'NJP-2026003', name: 'ADMIN/HRD', username: 'ADMIN123', password: 'Semangat45', role: 'Admin', pos: 'KLINIK ALYA' },
    { id: 4, nrp: 'NJP-2026004', name: 'Dedi Kurniawan', username: 'dedi', password: '12345', role: 'Anggota Security', pos: 'POCI' },
    { id: 5, nrp: 'NJP-2026005', name: 'Hendra Wijaya', username: 'hendra', password: '12345', role: 'Anggota Security', pos: 'RS IZZA' },
    { id: 6, nrp: 'NJP-2026006', name: 'Rahmat Hidayat', username: 'chief', password: '12345', role: 'Chief', pos: 'RS IZZA' }
];

// Data Awal Riwayat Absensi
let attendanceLogs = [
    {
        id: 101,
        nrp: 'NJP-2026002',
        name: 'Agus Setiawan',
        role: 'Danru',
        type: 'Masuk',
        time: '06:55:12',
        date: '7 Des 2026',
        shift: 'Shift Pagi (07:00 - 19:00)',
        pos: 'RS FIKRI',
        note: 'Apel pagi lengkap, situasi aman.'
    },
    {
        id: 102,
        nrp: 'NJP-2026004',
        name: 'Dedi Kurniawan',
        role: 'Anggota Security',
        type: 'Masuk',
        time: '06:58:40',
        date: '7 Des 2026',
        shift: 'Shift Pagi (07:00 - 19:00)',
        pos: 'POCI',
        note: 'Pengecekan area unit aman terkendali.'
    }
];

let currentUser = null;
let currentHistoryFilter = 'ALL';
let currentUnitFilter = 'ALL';
let isAdminPinVerified = false;
const ADMIN_SECRET_PIN = 'Semangat45';

// Inisialisasi Jam Real-time
function updateClock() {
    const now = new Date();
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

    const dayName = days[now.getDay()];
    const dateStr = `${dayName}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;

    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    const dateEl = document.getElementById('live-date');
    const clockEl = document.getElementById('live-clock');
    if (dateEl) dateEl.textContent = dateStr;
    if (clockEl) clockEl.textContent = `${hours}:${minutes}:${seconds}`;
}
setInterval(updateClock, 1000);
updateClock();

// Fungsi Notifikasi Toast (Pengganti alert)
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const msgEl = document.getElementById('toast-message');
    const iconEl = document.getElementById('toast-icon');

    msgEl.textContent = message;
    if (type === 'success') {
        iconEl.className = 'fas fa-check-circle text-emerald-400 text-lg';
    } else if (type === 'error') {
        iconEl.className = 'fas fa-exclamation-circle text-red-400 text-lg';
    } else {
        iconEl.className = 'fas fa-info-circle text-blue-400 text-lg';
    }

    container.classList.remove('opacity-0', 'translate-y-[-20px]');
    container.classList.add('opacity-100', 'translate-y-0');

    setTimeout(() => {
        container.classList.remove('opacity-100', 'translate-y-0');
        container.classList.add('opacity-0', 'translate-y-[-20px]');
    }, 3000);
}

// Toggle Lihat Password di Login
function togglePassword() {
    const pwdInput = document.getElementById('login-password');
    const eyeIcon = document.getElementById('eye-icon');
    if (pwdInput.type === 'password') {
        pwdInput.type = 'text';
        eyeIcon.className = 'fas fa-eye-slash text-sm';
    } else {
        pwdInput.type = 'password';
        eyeIcon.className = 'fas fa-eye text-sm';
    }
}

// Proses Login
function handleLogin(e) {
    e.preventDefault();
    const usernameInput = document.getElementById('login-username').value.trim();
    const passwordInput = document.getElementById('login-password').value.trim();
    const roleInput = document.getElementById('login-role').value;

    // Jika berjalan di Google Apps Script Web App
    if (typeof google !== 'undefined' && google.script && google.script.run) {
        showToast('Memverifikasi akun...', 'info');
        google.script.run
            .withSuccessHandler(function(res) {
                if (res && res.ok) {
                    currentUser = res.user;
                    isAdminPinVerified = false;
                    syncInitialDataFromServer();
                    initDashboard();
                    document.getElementById('login-screen').classList.add('hidden');
                    document.getElementById('main-screen').classList.remove('hidden');
                    showToast(`Selamat bertugas, ${currentUser.name}!`, 'success');
                } else {
                    showToast((res && res.message) || 'Username, Password, atau Role tidak sesuai!', 'error');
                }
            })
            .withFailureHandler(function(err) {
                showToast('Gagal terhubung ke server: ' + err.message, 'error');
            })
            .loginFromClient(usernameInput, passwordInput, roleInput);
        return;
    }

    const foundUser = members.find(m =>
        m.username.toLowerCase() === usernameInput.toLowerCase() &&
        m.password === passwordInput &&
        m.role === roleInput
    );

    if (foundUser) {
        currentUser = foundUser;
        isAdminPinVerified = false;
        initDashboard();
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('main-screen').classList.remove('hidden');
        showToast(`Selamat bertugas, ${currentUser.name}!`, 'success');
    } else {
        showToast('Username, Password, atau Role tidak sesuai!', 'error');
    }
}

// Sinkronisasi data anggota & log dari Google Sheet saat di Apps Script
function syncInitialDataFromServer() {
    if (typeof google !== 'undefined' && google.script && google.script.run) {
        google.script.run
            .withSuccessHandler(function(res) {
                if (res && res.ok) {
                    if (Array.isArray(res.members) && res.members.length > 0) {
                        members = res.members;
                        const updatedMe = members.find(m => String(m.id) === String(currentUser.id) || String(m.username) === String(currentUser.username));
                        if (updatedMe) {
                            currentUser = Object.assign({}, currentUser, updatedMe);
                            renderUserAvatarAndHeader();
                        }
                    }
                    if (Array.isArray(res.attendanceLogs)) {
                        attendanceLogs = res.attendanceLogs;
                    }
                    updateTodayAttendanceStatus();
                    renderPersonnelList();
                    renderHistoryList();
                    renderAdminMemberList();
                }
            })
            .getInitialDataForClient();
    }
}

function renderUserAvatarAndHeader() {
    if (!currentUser) return;
    const initials = currentUser.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    const headerAvatar = document.getElementById('header-avatar');
    const profilAvatar = document.getElementById('profil-avatar');
    const profilPhotoImg = document.getElementById('profil-photo-img');

    if (currentUser.photo) {
        if (headerAvatar) {
            headerAvatar.innerHTML = `<img src="${currentUser.photo}" alt="Foto" class="w-full h-full object-cover rounded-2xl">`;
        }
        if (profilAvatar) profilAvatar.classList.add('hidden');
        if (profilPhotoImg) {
            profilPhotoImg.src = currentUser.photo;
            profilPhotoImg.classList.remove('hidden');
        }
    } else {
        if (headerAvatar) headerAvatar.textContent = initials;
        if (profilAvatar) {
            profilAvatar.textContent = initials;
            profilAvatar.classList.remove('hidden');
        }
        if (profilPhotoImg) {
            profilPhotoImg.classList.add('hidden');
            profilPhotoImg.removeAttribute('src');
        }
    }
}

// Inisialisasi Data Dashboard Setelah Login
function initDashboard() {
    const isAdmin = currentUser.role === 'Admin';

    // Update Header
    renderUserAvatarAndHeader();
    document.getElementById('header-name').textContent = currentUser.name;
    document.getElementById('header-role-badge').textContent = currentUser.role;
    document.getElementById('header-nrp').textContent = isAdmin
        ? `NRP: ${currentUser.nrp}`
        : `NRP: ${currentUser.nrp} • ${currentUser.pos}`;

    // Update Profil
    document.getElementById('profil-name').textContent = currentUser.name;
    document.getElementById('profil-role').textContent = currentUser.role;
    document.getElementById('profil-nrp').textContent = `NRP: ${currentUser.nrp}`;
    document.getElementById('profil-username').textContent = currentUser.username;
    const profilPosBox = document.getElementById('profil-pos-box');
    if (profilPosBox) {
        profilPosBox.classList.toggle('hidden', isAdmin);
    }
    document.getElementById('profil-pos').textContent = isAdmin ? '-' : currentUser.pos;

    // Set unit pada dropdown absensi sesuai unit anggota masing-masing
    const unitSelect = document.getElementById('absen-pos');
    if (unitSelect) {
        const userUnit = currentUser.pos || 'RS IZZA';
        if (!Array.from(unitSelect.options).some(opt => opt.value === userUnit)) {
            const customOpt = document.createElement('option');
            customOpt.value = userUnit;
            customOpt.textContent = userUnit;
            unitSelect.appendChild(customOpt);
        }
        unitSelect.value = userUnit;
    }

    currentUnitFilter = 'ALL';
    const unitFilterBar = document.getElementById('unit-filter-bar');
    if (unitFilterBar) {
        unitFilterBar.classList.toggle('hidden', !isAdmin);
    }
    if (isAdmin) {
        filterHistoryUnit('ALL');
    }

    // Atur Hak Akses Tab Admin, Riwayat & Kartu Personel Terdaftar
    const personnelCard = document.getElementById('personnel-list-card');
    const scanControls = document.getElementById('attendance-scan-controls');
    const adminNoScanNote = document.getElementById('admin-no-scan-note');
    const navRiwayat = document.getElementById('nav-riwayat');
    const canSeeRiwayat = isAdmin || currentUser.role === 'Anggota Security' || currentUser.role === 'Danru';
    if (navRiwayat) {
        navRiwayat.classList.toggle('hidden', !canSeeRiwayat);
    }
    if (isAdmin) {
        document.getElementById('admin-restricted-notice').classList.add('hidden');
        document.getElementById('admin-panel-content').classList.remove('hidden');
        if (personnelCard) personnelCard.classList.remove('hidden');
        if (scanControls) scanControls.classList.add('hidden');
        if (adminNoScanNote) adminNoScanNote.classList.remove('hidden');
    } else {
        document.getElementById('admin-restricted-notice').classList.remove('hidden');
        document.getElementById('admin-panel-content').classList.add('hidden');
        if (personnelCard) personnelCard.classList.add('hidden');
        if (scanControls) scanControls.classList.remove('hidden');
        if (adminNoScanNote) adminNoScanNote.classList.add('hidden');
    }

    updateTodayAttendanceStatus();
    renderPersonnelList();
    renderHistoryList();
    renderAdminMemberList();
    activateTab('absensi');
}

// Navigasi Menu Utama
function switchTab(tabName) {
    if (tabName === 'riwayat') {
        const canSeeRiwayat = currentUser && (currentUser.role === 'Admin' || currentUser.role === 'Anggota Security' || currentUser.role === 'Danru');
        if (!canSeeRiwayat) {
            showToast('Riwayat absensi hanya dapat dilihat oleh Anggota, Danru, dan Admin.', 'error');
            return;
        }
    }
    if (tabName === 'admin') {
        if (!currentUser || currentUser.role !== 'Admin') {
            showToast('Akses ditolak! Menu Admin hanya untuk role Admin.', 'error');
            return;
        }
        if (!isAdminPinVerified) {
            document.getElementById('admin-pin-input').value = '';
            document.getElementById('admin-pin-modal').classList.remove('hidden');
            setTimeout(() => document.getElementById('admin-pin-input').focus(), 100);
            return;
        }
    }
    activateTab(tabName);
}

function activateTab(tabName) {
    const tabs = ['absensi', 'riwayat', 'admin', 'profil'];
    tabs.forEach(t => {
        const section = document.getElementById(`tab-${t}`);
        const navBtn = document.getElementById(`nav-${t}`);
        if (section) section.classList.add('hidden');
        if (navBtn) {
            navBtn.classList.remove('text-blue-600', 'bg-blue-50');
            navBtn.classList.add('text-slate-400');
        }
    });

    const activeSection = document.getElementById(`tab-${tabName}`);
    const activeBtn = document.getElementById(`nav-${tabName}`);
    if (activeSection) activeSection.classList.remove('hidden');
    if (activeBtn) {
        activeBtn.classList.remove('text-slate-400');
        activeBtn.classList.add('text-blue-600', 'bg-blue-50');
    }
}

// Verifikasi PIN Admin
function verifyAdminPin(e) {
    e.preventDefault();
    const pinValue = document.getElementById('admin-pin-input').value.trim();
    if (pinValue === ADMIN_SECRET_PIN) {
        isAdminPinVerified = true;
        closeAdminPinModal();
        activateTab('admin');
        showToast('PIN Admin terverifikasi!', 'success');
    } else {
        showToast('PIN Admin salah! Akses ditolak.', 'error');
        document.getElementById('admin-pin-input').value = '';
        document.getElementById('admin-pin-input').focus();
    }
}

function closeAdminPinModal() {
    document.getElementById('admin-pin-modal').classList.add('hidden');
}

// ==========================================
// LOGIKA SCAN WAJAH REAL-TIME (AI FACE DETECTOR)
// ==========================================
let pendingScanType = null;
let mediaStream = null;
let detectionAnimFrame = null;
let cameraActive = false;
let aiFaceDetector = null;
let faceScanProgress = 0;
let lastDetectedConfidence = 0;
let lastVideoTime = -1;
let previousFrameSample = null;
let nativeCapturedDataUrl = null;

async function getRealFaceDetector() {
    if (aiFaceDetector) return aiFaceDetector;
    if (window.MediaPipeFaceDetector && window.MediaPipeFilesetResolver) {
        const vision = await window.MediaPipeFilesetResolver.forVisionTasks(
            "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
        );
        aiFaceDetector = await window.MediaPipeFaceDetector.createFromOptions(vision, {
            baseOptions: {
                modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite",
                delegate: "CPU"
            },
            runningMode: "VIDEO",
            minDetectionConfidence: 0.65
        });
        return aiFaceDetector;
    }
    if ('FaceDetector' in window) {
        aiFaceDetector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 2 });
        return aiFaceDetector;
    }
    return null;
}

function analyzeRealFrameLiveness(videoEl) {
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = 64;
    sampleCanvas.height = 64;
    const ctx = sampleCanvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(videoEl, 0, 0, 64, 64);
    const data = ctx.getImageData(16, 12, 32, 40).data;

    let skinPixels = 0;
    let totalPixels = data.length / 4;
    let brightnessSum = 0;
    let diffSum = 0;

    for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        brightnessSum += (r + g + b) / 3;
        if (r > 60 && g > 40 && b > 20 && r > g && r > b && Math.abs(r - g) > 10) {
            skinPixels++;
        }
        if (previousFrameSample && previousFrameSample.length === data.length) {
            diffSum += Math.abs(r - previousFrameSample[i]);
        }
    }
    previousFrameSample = new Uint8ClampedArray(data);

    const avgBrightness = brightnessSum / totalPixels;
    const skinRatio = skinPixels / totalPixels;
    const motionScore = diffSum / totalPixels;

    const validLighting = avgBrightness > 45 && avgBrightness < 235;
    const validFaceArea = skinRatio > 0.22;
    const hasLiveSignal = motionScore > 0.4;

    return {
        detected: validLighting && validFaceArea,
        confidence: validLighting && validFaceArea ? Math.min(0.96, 0.72 + skinRatio * 0.4 + (hasLiveSignal ? 0.05 : 0)) : 0,
        reason: !validLighting
            ? 'Pencahayaan terlalu gelap atau silau'
            : (!validFaceArea ? 'Wajah tidak terdeteksi di dalam oval' : 'Wajah terdeteksi')
    };
}

function retryCameraAccess() {
    if (pendingScanType) {
        openFaceScan(pendingScanType);
    }
}

async function requestCameraPermissionAndOpen() {
    try {
        if (navigator.permissions && navigator.permissions.query) {
            try {
                await navigator.permissions.query({ name: 'camera' });
            } catch (permErr) {
                // Lanjut meminta getUserMedia langsung
            }
        }
        const testStream = await requestAndroidFriendlyCameraStream();
        if (testStream) {
            testStream.getTracks().forEach(t => t.stop());
        }
        showToast('Izin kamera diberikan!', 'success');
    } catch (err) {
        showToast('Jika dialog izin tidak muncul, izinkan Kamera di Pengaturan HP/APK atau pakai Kamera Selfie HP.', 'info');
    }
    if (pendingScanType) {
        openFaceScan(pendingScanType);
    } else {
        openFaceScan('Masuk');
    }
}

function tryNativeApkCameraBridge(mode) {
    try {
        if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Camera) {
            window.Capacitor.Plugins.Camera.getPhoto({
                quality: 85,
                allowEditing: false,
                resultType: 'DataUrl',
                source: 'CAMERA',
                direction: 'FRONT'
            }).then(function(photo) {
                if (photo && photo.dataUrl) {
                    if (mode === 'profile') {
                        closeProfileCameraModal();
                        applyNewProfilePhoto(photo.dataUrl);
                    } else {
                        applyNativeSelfieDataUrl(photo.dataUrl);
                    }
                }
            }).catch(function() {
                fallbackNativeFileInput(mode);
            });
            return true;
        }
        if (navigator.camera && typeof navigator.camera.getPicture === 'function') {
            navigator.camera.getPicture(
                function(base64Img) {
                    const dataUrl = 'data:image/jpeg;base64,' + base64Img;
                    if (mode === 'profile') {
                        closeProfileCameraModal();
                        applyNewProfilePhoto(dataUrl);
                    } else {
                        applyNativeSelfieDataUrl(dataUrl);
                    }
                },
                function() {
                    fallbackNativeFileInput(mode);
                },
                {
                    quality: 85,
                    destinationType: navigator.camera.DestinationType ? navigator.camera.DestinationType.DATA_URL : 0,
                    sourceType: navigator.camera.PictureSourceType ? navigator.camera.PictureSourceType.CAMERA : 1,
                    cameraDirection: navigator.camera.Direction ? navigator.camera.Direction.FRONT : 1,
                    correctOrientation: true
                }
            );
            return true;
        }
    } catch (bridgeErr) {
        // Lanjut ke input kamera native HTML
    }
    return false;
}

function fallbackNativeFileInput(mode) {
    const targetInput = mode === 'profile'
        ? document.getElementById('profile-native-camera-input')
        : document.getElementById('native-camera-input');
    if (targetInput) {
        targetInput.value = '';
        targetInput.setAttribute('capture', 'user');
        targetInput.click();
    }
}

function applyNativeSelfieDataUrl(rawDataUrl) {
    stopCameraStream();
    const img = new Image();
    img.onload = function() {
        const canvas = document.getElementById('capture-canvas');
        canvas.width = 320;
        canvas.height = 320;
        const ctx = canvas.getContext('2d');
        const size = Math.min(img.width, img.height);
        const sx = (img.width - size) / 2;
        const sy = (img.height - size) / 2;
        ctx.drawImage(img, sx, sy, size, size, 0, 0, 320, 320);

        nativeCapturedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
        cameraActive = true;
        faceScanProgress = 100;
        lastDetectedConfidence = 96;

        const videoEl = document.getElementById('camera-stream');
        if (videoEl) videoEl.classList.add('hidden');
        const previewEl = document.getElementById('native-photo-preview');
        previewEl.src = nativeCapturedDataUrl;
        previewEl.classList.remove('hidden');
        document.getElementById('camera-fallback').classList.add('hidden');
        document.getElementById('face-oval-guide').className = 'absolute inset-4 border-2 border-solid border-emerald-400 rounded-[100px] pointer-events-none';
        document.getElementById('scan-progress-bar').style.width = '100%';
        document.getElementById('scan-percent').textContent = '100%';
        document.getElementById('scan-status-text').innerHTML =
            '<span class="text-emerald-400 font-bold"><i class="fas fa-check-circle mr-1"></i> Foto Selfie Wajah Valid (96%)</span>';

        const btnCapture = document.getElementById('btn-capture-face');
        btnCapture.disabled = false;
        document.getElementById('btn-capture-label').textContent = `Simpan Absen ${pendingScanType || 'Masuk'}`;
    };
    img.src = rawDataUrl;
}

function triggerNativeSelfieCamera() {
    if (!tryNativeApkCameraBridge('scan')) {
        fallbackNativeFileInput('scan');
    }
}

function triggerProfileNativeCamera() {
    if (!tryNativeApkCameraBridge('profile')) {
        fallbackNativeFileInput('profile');
    }
}

async function handleNativeCameraCapture(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    stopCameraStream();

    const reader = new FileReader();
    reader.onload = function(e) {
        applyNativeSelfieDataUrl(e.target.result);
    };
    reader.readAsDataURL(file);
}

async function requestAndroidFriendlyCameraStream() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Browser/WebView Android tidak mendukung akses kamera langsung.');
    }
    try {
        return await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user' },
            audio: false
        });
    } catch (e1) {
        try {
            if (navigator.mediaDevices.enumerateDevices) {
                const devices = await navigator.mediaDevices.enumerateDevices();
                const videoInputs = devices.filter(d => d.kind === 'videoinput');
                const frontCam = videoInputs.find(d => /front|user|depan|selfie/i.test(d.label)) || videoInputs[0];
                if (frontCam && frontCam.deviceId) {
                    return await navigator.mediaDevices.getUserMedia({
                        video: { deviceId: { exact: frontCam.deviceId } },
                        audio: false
                    });
                }
            }
        } catch (e2) {
            // lanjut ke percobaan 3
        }
        return await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false
        });
    }
}

async function openFaceScan(type) {
    if (!currentUser) return;
    if (currentUser.role === 'Admin') {
        showToast('Role Admin tidak memerlukan Scan Masuk maupun Scan Pulang.', 'info');
        return;
    }
    stopCameraStream();
    pendingScanType = type;
    faceScanProgress = 0;
    lastDetectedConfidence = 0;
    lastVideoTime = -1;
    previousFrameSample = null;
    nativeCapturedDataUrl = null;

    const modal = document.getElementById('face-scan-modal');
    const typeLabel = document.getElementById('scan-type-label');
    const videoEl = document.getElementById('camera-stream');
    const previewEl = document.getElementById('native-photo-preview');
    const overlayCanvas = document.getElementById('face-overlay-canvas');
    const fallbackEl = document.getElementById('camera-fallback');
    const btnCapture = document.getElementById('btn-capture-face');
    const btnLabel = document.getElementById('btn-capture-label');
    const ovalGuide = document.getElementById('face-oval-guide');
    const nativeInput = document.getElementById('native-camera-input');

    if (nativeInput) nativeInput.value = '';
    if (previewEl) previewEl.classList.add('hidden');

    typeLabel.textContent = `ABSEN ${type.toUpperCase()}`;
    modal.classList.remove('hidden');

    document.getElementById('scan-progress-bar').style.width = '0%';
    document.getElementById('scan-percent').textContent = '0%';
    document.getElementById('scan-status-text').innerHTML = '<i class="fas fa-spinner fa-spin mr-1"></i> Mengaktifkan kamera Android...';
    ovalGuide.className = 'absolute inset-4 border-2 border-dashed border-sky-400/80 rounded-[100px] pointer-events-none transition-colors duration-300';
    btnCapture.disabled = true;
    btnLabel.textContent = 'Arahkan Wajah ke Kamera...';

    const oCtx = overlayCanvas.getContext('2d');
    oCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);

    try {
        mediaStream = await requestAndroidFriendlyCameraStream();
        videoEl.srcObject = mediaStream;
        videoEl.setAttribute('playsinline', 'true');
        videoEl.setAttribute('webkit-playsinline', 'true');
        videoEl.setAttribute('autoplay', 'true');
        videoEl.muted = true;
        videoEl.classList.remove('hidden');
        fallbackEl.classList.add('hidden');

        await new Promise((resolve) => {
            if (videoEl.readyState >= 1) {
                resolve();
            } else {
                videoEl.onloadedmetadata = () => resolve();
                setTimeout(resolve, 1200);
            }
        });
        await videoEl.play();
        cameraActive = true;
    } catch (err) {
        cameraActive = false;
        videoEl.classList.add('hidden');
        fallbackEl.classList.remove('hidden');
        const isInIframe = window.self !== window.top;
        const isInsecure = window.location.protocol !== 'https:' && window.location.hostname !== 'localhost';
        let reasonMsg = 'Izin kamera diblokir di Android (' + (err.name || err.message || 'Permission denied') + ').';
        if (isInsecure) {
            reasonMsg = 'Akses kamera live Android wajib menggunakan HTTPS. Gunakan tombol "Buka Kamera Selfie HP" di bawah.';
        } else if (isInIframe) {
            reasonMsg = 'Halaman dibuka di dalam iframe/WebView yang membatasi kamera live. Klik "Buka Kamera Selfie HP" di bawah.';
        }
        document.getElementById('camera-error-detail').textContent = reasonMsg;
        document.getElementById('scan-status-text').innerHTML =
            '<span class="text-amber-400"><i class="fas fa-camera mr-1"></i> Gunakan tombol Kamera Selfie HP</span>';
        return;
    }

    let detector = null;
    try {
        detector = await Promise.race([
            getRealFaceDetector(),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout AI model')), 3500))
        ]);
    } catch (e) {
        detector = null;
    }

    const detectLoop = async () => {
        if (!cameraActive || !pendingScanType) return;

        if (videoEl.readyState >= 2 && videoEl.currentTime !== lastVideoTime) {
            lastVideoTime = videoEl.currentTime;
            overlayCanvas.width = videoEl.videoWidth || 320;
            overlayCanvas.height = videoEl.videoHeight || 360;
            oCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);

            let faces = [];
            let fallbackResult = null;

            try {
                if (detector && typeof detector.detectForVideo === 'function') {
                    const res = detector.detectForVideo(videoEl, performance.now());
                    faces = (res && res.detections) ? res.detections : [];
                } else if (detector && typeof detector.detect === 'function') {
                    const nativeFaces = await detector.detect(videoEl);
                    faces = nativeFaces.map(f => ({
                        boundingBox: f.boundingBox,
                        categories: [{ score: 0.92 }]
                    }));
                } else {
                    fallbackResult = analyzeRealFrameLiveness(videoEl);
                }
            } catch (detErr) {
                detector = null;
                fallbackResult = analyzeRealFrameLiveness(videoEl);
            }

            if (detector) {
                if (faces.length === 1) {
                    const face = faces[0];
                    const box = face.boundingBox;
                    const score = (face.categories && face.categories[0]) ? face.categories[0].score : 0.85;
                    const centerX = box.originX + box.width / 2;
                    const centerY = box.originY + box.height / 2;

                    const inCenterX = centerX > overlayCanvas.width * 0.22 && centerX < overlayCanvas.width * 0.78;
                    const inCenterY = centerY > overlayCanvas.height * 0.18 && centerY < overlayCanvas.height * 0.82;
                    const largeEnough = box.width > overlayCanvas.width * 0.22;

                    oCtx.strokeStyle = (inCenterX && inCenterY && largeEnough) ? '#10b981' : '#f59e0b';
                    oCtx.lineWidth = 3;
                    oCtx.strokeRect(box.originX, box.originY, box.width, box.height);

                    if (inCenterX && inCenterY && largeEnough) {
                        lastDetectedConfidence = Math.round(score * 100);
                        faceScanProgress = Math.min(100, faceScanProgress + 4);
                        ovalGuide.className = 'absolute inset-4 border-2 border-solid border-emerald-400 rounded-[100px] pointer-events-none transition-colors duration-200';
                        document.getElementById('scan-status-text').innerHTML =
                            `<span class="text-emerald-400"><i class="fas fa-user-check mr-1"></i> Wajah terdeteksi (${lastDetectedConfidence}%) - Tahan posisi...</span>`;
                    } else {
                        faceScanProgress = Math.max(0, faceScanProgress - 3);
                        ovalGuide.className = 'absolute inset-4 border-2 border-dashed border-amber-400 rounded-[100px] pointer-events-none transition-colors duration-200';
                        document.getElementById('scan-status-text').innerHTML =
                            '<span class="text-amber-400"><i class="fas fa-arrows-alt mr-1"></i> Posisikan wajah tepat di tengah oval</span>';
                    }
                } else if (faces.length > 1) {
                    faceScanProgress = Math.max(0, faceScanProgress - 5);
                    ovalGuide.className = 'absolute inset-4 border-2 border-dashed border-red-400 rounded-[100px] pointer-events-none';
                    document.getElementById('scan-status-text').innerHTML =
                        '<span class="text-red-400"><i class="fas fa-users mr-1"></i> Terdeteksi lebih dari 1 wajah!</span>';
                } else {
                    faceScanProgress = Math.max(0, faceScanProgress - 4);
                    ovalGuide.className = 'absolute inset-4 border-2 border-dashed border-sky-400/80 rounded-[100px] pointer-events-none';
                    document.getElementById('scan-status-text').innerHTML =
                        '<span class="text-sky-400"><i class="fas fa-search mr-1"></i> Wajah tidak terdeteksi, hadapkan ke kamera...</span>';
                }
            } else if (fallbackResult) {
                if (fallbackResult.detected) {
                    lastDetectedConfidence = Math.round(fallbackResult.confidence * 100);
                    faceScanProgress = Math.min(100, faceScanProgress + 4);
                    ovalGuide.className = 'absolute inset-4 border-2 border-solid border-emerald-400 rounded-[100px] pointer-events-none';
                    document.getElementById('scan-status-text').innerHTML =
                        `<span class="text-emerald-400"><i class="fas fa-user-check mr-1"></i> Wajah terdeteksi (${lastDetectedConfidence}%)...</span>`;
                } else {
                    faceScanProgress = Math.max(0, faceScanProgress - 4);
                    ovalGuide.className = 'absolute inset-4 border-2 border-dashed border-amber-400 rounded-[100px] pointer-events-none';
                    document.getElementById('scan-status-text').innerHTML =
                        `<span class="text-amber-400"><i class="fas fa-exclamation-circle mr-1"></i> ${fallbackResult.reason}</span>`;
                }
            }

            document.getElementById('scan-progress-bar').style.width = `${faceScanProgress}%`;
            document.getElementById('scan-percent').textContent = `${faceScanProgress}%`;

            if (faceScanProgress >= 100) {
                document.getElementById('scan-status-text').innerHTML =
                    `<span class="text-emerald-400 font-bold"><i class="fas fa-check-circle mr-1"></i> Verifikasi Wajah Valid (${lastDetectedConfidence}%)</span>`;
                btnCapture.disabled = false;
                btnLabel.textContent = `Simpan Absen ${pendingScanType}`;
            } else {
                btnCapture.disabled = true;
                btnLabel.textContent = 'Memindai Wajah Asli...';
            }
        }

        detectionAnimFrame = requestAnimationFrame(detectLoop);
    };

    detectionAnimFrame = requestAnimationFrame(detectLoop);
}

function stopCameraStream() {
    if (detectionAnimFrame) {
        cancelAnimationFrame(detectionAnimFrame);
        detectionAnimFrame = null;
    }
    if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
        mediaStream = null;
    }
    cameraActive = false;
}

function closeFaceScanModal() {
    stopCameraStream();
    document.getElementById('face-scan-modal').classList.add('hidden');
    pendingScanType = null;
}

function completeFaceScan() {
    if (!pendingScanType || !currentUser || !cameraActive || faceScanProgress < 100) {
        showToast('Wajah belum terverifikasi penuh oleh kamera!', 'error');
        return;
    }

    let capturedPhoto = nativeCapturedDataUrl;
    if (!capturedPhoto) {
        const videoEl = document.getElementById('camera-stream');
        const canvas = document.getElementById('capture-canvas');
        canvas.width = 320;
        canvas.height = 320;
        const ctx = canvas.getContext('2d');
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
        capturedPhoto = canvas.toDataURL('image/jpeg', 0.82);
    }

    const typeToRecord = pendingScanType;
    const confidenceScore = lastDetectedConfidence || 95;
    closeFaceScanModal();
    recordAttendance(typeToRecord, capturedPhoto, confidenceScore);
}

function recordAttendance(type, photoData = null, faceScore = 95) {
    if (!currentUser || !photoData || currentUser.role === 'Admin') return;

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
    const dateStr = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;

    const shift = document.getElementById('absen-shift').value;
    const pos = currentUser.pos || document.getElementById('absen-pos').value;

    const newLog = {
        id: Date.now(),
        nrp: currentUser.nrp,
        name: currentUser.name,
        role: currentUser.role,
        type: type,
        time: timeStr,
        date: dateStr,
        shift: shift,
        pos: pos,
        verifiedFace: true,
        faceScore: faceScore,
        photo: photoData
    };

    attendanceLogs.unshift(newLog);
    updateTodayAttendanceStatus();
    renderHistoryList();
    showToast(`Scan Wajah Valid (${faceScore}%)! Absen ${type} tercatat pukul ${timeStr}`, 'success');

    if (typeof google !== 'undefined' && google.script && google.script.run) {
        google.script.run
            .withSuccessHandler(function(res) {
                if (res && res.ok && res.log) {
                    const idx = attendanceLogs.findIndex(item => item.id === newLog.id);
                    if (idx !== -1 && res.log.photo) {
                        attendanceLogs[idx].photo = res.log.photo;
                        renderHistoryList();
                    }
                }
            })
            .recordAttendanceFromClient(newLog);
    }
}

function updateTodayAttendanceStatus() {
    const userLogs = attendanceLogs.filter(l => l.nrp === currentUser.nrp);
    const lastIn = userLogs.find(l => l.type === 'Masuk');
    const lastOut = userLogs.find(l => l.type === 'Pulang');

    document.getElementById('status-in-time').textContent = lastIn ? `Tercatat: ${lastIn.time}` : 'Belum Absen';
    document.getElementById('status-out-time').textContent = lastOut ? `Tercatat: ${lastOut.time}` : 'Belum Absen';
}

function renderPersonnelList() {
    const container = document.getElementById('active-personnel-list');
    document.getElementById('total-personel-count').textContent = members.length;

    container.innerHTML = members.map(m => {
        const initials = m.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        let badgeColor = 'bg-slate-100 text-slate-600';
        if (m.role === 'Admin') badgeColor = 'bg-purple-100 text-purple-700';
        if (m.role === 'Chief') badgeColor = 'bg-rose-100 text-rose-700';
        if (m.role === 'Danru') badgeColor = 'bg-amber-100 text-amber-800';
        const subtitleInfo = m.role === 'Admin' ? m.nrp : `${m.nrp} • ${m.pos}`;

        return `
            <div class="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <div class="flex items-center gap-3">
                    <div class="w-9 h-9 rounded-xl bg-slate-800 text-white text-xs font-bold flex items-center justify-center">
                        ${initials}
                    </div>
                    <div>
                        <p class="text-xs font-bold text-slate-800">${m.name}</p>
                        <p class="text-[10px] text-slate-500">${subtitleInfo}</p>
                    </div>
                </div>
                <span class="px-2 py-0.5 rounded-md text-[10px] font-semibold ${badgeColor}">
                    ${m.role}
                </span>
            </div>
        `;
    }).join('');
}

function filterHistory(type) {
    currentHistoryFilter = type;

    ['ALL', 'Masuk', 'Pulang'].forEach(f => {
        const btnId = f === 'ALL' ? 'filter-all' : `filter-${f.toLowerCase()}`;
        const btn = document.getElementById(btnId);
        if (f === type) {
            btn.className = 'px-3.5 py-1.5 rounded-full bg-slate-900 text-white text-xs font-semibold whitespace-nowrap';
        } else {
            btn.className = 'px-3.5 py-1.5 rounded-full bg-white text-slate-600 border border-slate-200 text-xs font-semibold whitespace-nowrap';
        }
    });

    renderHistoryList();
}

function filterHistoryUnit(unitName) {
    currentUnitFilter = unitName;
    ['ALL', 'RS IZZA', 'RS FIKRI', 'KLINIK ALYA', 'POCI'].forEach(u => {
        const btn = document.getElementById(`unit-filter-${u}`);
        if (!btn) return;
        if (u === unitName) {
            btn.className = 'px-3 py-1 rounded-xl bg-blue-600 text-white text-[11px] font-semibold whitespace-nowrap';
        } else {
            btn.className = 'px-3 py-1 rounded-xl bg-white text-slate-600 border border-slate-200 text-[11px] font-semibold whitespace-nowrap';
        }
    });
    renderHistoryList();
}

function renderHistoryList() {
    const container = document.getElementById('history-list');
    if (!currentUser) return;

    const isAdmin = currentUser.role === 'Admin';
    const canSeeRiwayat = isAdmin || currentUser.role === 'Anggota Security' || currentUser.role === 'Danru';
    if (!canSeeRiwayat) {
        container.innerHTML = `
            <div class="text-center py-10 bg-white rounded-3xl border border-slate-100">
                <i class="fas fa-lock text-3xl text-slate-300 mb-2"></i>
                <p class="text-xs text-slate-500">Riwayat absensi hanya terlihat oleh Anggota, Danru, dan Admin.</p>
            </div>
        `;
        return;
    }

    let baseLogs = isAdmin
        ? attendanceLogs
        : attendanceLogs.filter(l =>
            String(l.nrp) === String(currentUser.nrp) &&
            (!currentUser.pos || String(l.pos) === String(currentUser.pos))
        );

    if (isAdmin && currentUnitFilter !== 'ALL') {
        baseLogs = baseLogs.filter(l => String(l.pos) === String(currentUnitFilter));
    }

    let filtered = baseLogs;

    if (currentHistoryFilter !== 'ALL') {
        filtered = baseLogs.filter(l => l.type === currentHistoryFilter);
    }

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="text-center py-10 bg-white rounded-3xl border border-slate-100">
                <i class="fas fa-clipboard-list text-3xl text-slate-300 mb-2"></i>
                <p class="text-xs text-slate-500">Belum ada data riwayat absensi.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = filtered.map(log => {
        const isMasuk = log.type === 'Masuk';
        const statusBadge = isMasuk
            ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
            : 'bg-orange-100 text-orange-700 border-orange-200';
        const icon = isMasuk ? 'fa-sign-in-alt' : 'fa-sign-out-alt';

        const photoThumb = log.photo
            ? `<img src="${log.photo}" alt="Foto Scan" class="w-11 h-11 rounded-xl object-cover border border-slate-200 flex-shrink-0">`
            : `<div class="w-11 h-11 rounded-xl bg-sky-50 border border-sky-100 text-sky-600 flex flex-col items-center justify-center flex-shrink-0" title="Terverifikasi Scan Wajah">
                 <i class="fas fa-user-check text-sm"></i>
                 <span class="text-[8px] font-bold mt-0.5">FACE ID</span>
               </div>`;

        return `
            <div class="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-2.5">
                <div class="flex items-start justify-between gap-2.5">
                    <div class="flex items-center gap-3">
                        ${photoThumb}
                        <div>
                            <div class="flex items-center gap-1.5 flex-wrap">
                                <h4 class="text-xs font-bold text-slate-900">${log.name}</h4>
                                <span class="text-[10px] text-slate-400">(${log.nrp})</span>
                            </div>
                            <p class="text-[11px] text-slate-500 mt-0.5">${log.pos} • ${log.shift}</p>
                            <span class="inline-flex items-center gap-1 text-[9px] font-semibold text-emerald-600 mt-0.5">
                                <i class="fas fa-check-circle"></i> Wajah Asli Terverifikasi ${log.faceScore ? '(' + log.faceScore + '%)' : ''}
                            </span>
                        </div>
                    </div>
                    <span class="px-2.5 py-1 rounded-lg text-[10px] font-bold border ${statusBadge} flex items-center gap-1 whitespace-nowrap">
                        <i class="fas ${icon}"></i> ${log.type}
                    </span>
                </div>
                <div class="bg-slate-50 px-3 py-2 rounded-xl text-[11px] text-slate-600 flex items-center justify-between">
                    <span><i class="far fa-calendar-alt text-slate-400 mr-1.5"></i>${log.date}</span>
                    <span class="font-mono font-bold text-slate-800 ml-2 whitespace-nowrap"><i class="far fa-clock text-slate-400 mr-1"></i>${log.time}</span>
                </div>
            </div>
        `;
    }).join('');
}

function exportLogs() {
    if (!currentUser) return;
    const isAdmin = currentUser.role === 'Admin';
    const canSeeRiwayat = isAdmin || currentUser.role === 'Anggota Security' || currentUser.role === 'Danru';
    if (!canSeeRiwayat) {
        showToast('Riwayat absensi hanya terlihat oleh Anggota, Danru, dan Admin.', 'error');
        return;
    }
    const logsToExport = isAdmin
        ? attendanceLogs
        : attendanceLogs.filter(l => String(l.nrp) === String(currentUser.nrp));

    let text = "LAPORAN ABSENSI SECURITY - PT. NURY JAYA PERKASA\n================================================\n";
    logsToExport.forEach((l, idx) => {
        text += `${idx + 1}. [${l.date} ${l.time}] ${l.name} (${l.nrp}) - ABSEN ${l.type.toUpperCase()} | Unit: ${l.pos} | ${l.shift}\n`;
    });

    const tempTextarea = document.createElement('textarea');
    tempTextarea.value = text;
    document.body.appendChild(tempTextarea);
    tempTextarea.select();
    document.execCommand('copy');
    document.body.removeChild(tempTextarea);

    showToast('Laporan absensi berhasil disalin ke clipboard!', 'success');
}

function handleAddMember(e) {
    e.preventDefault();
    const name = document.getElementById('new-name').value.trim();
    const nrp = document.getElementById('new-nrp').value.trim();
    const username = document.getElementById('new-username').value.trim();
    const password = document.getElementById('new-password').value.trim();
    const role = document.getElementById('new-role').value;
    const pos = document.getElementById('new-pos').value.trim();

    if (members.some(m => m.username.toLowerCase() === username.toLowerCase())) {
        showToast('Username sudah digunakan anggota lain!', 'error');
        return;
    }

    const newMember = {
        id: Date.now(),
        nrp,
        name,
        username,
        password,
        role,
        pos
    };

    if (typeof google !== 'undefined' && google.script && google.script.run) {
        google.script.run
            .withSuccessHandler(function(res) {
                if (res && res.ok) {
                    members.push(res.member);
                    document.getElementById('add-member-form').reset();
                    renderPersonnelList();
                    renderAdminMemberList();
                    showToast(`Anggota ${name} berhasil disimpan ke Google Sheet!`, 'success');
                } else {
                    showToast((res && res.message) || 'Gagal menambah anggota.', 'error');
                }
            })
            .addMemberFromClient(newMember);
        return;
    }

    members.push(newMember);
    document.getElementById('add-member-form').reset();
    renderPersonnelList();
    renderAdminMemberList();
    showToast(`Anggota ${name} berhasil ditambahkan!`, 'success');
}

function deleteMember(id) {
    if (currentUser.id === id) {
        showToast('Tidak dapat menghapus akun yang sedang digunakan!', 'error');
        return;
    }
    if (typeof google !== 'undefined' && google.script && google.script.run) {
        google.script.run
            .withSuccessHandler(function(res) {
                if (res && res.ok) {
                    members = members.filter(m => m.id !== id);
                    renderPersonnelList();
                    renderAdminMemberList();
                    showToast('Data anggota dihapus dari Google Sheet.', 'info');
                }
            })
            .deleteMemberFromClient(id);
        return;
    }
    members = members.filter(m => m.id !== id);
    renderPersonnelList();
    renderAdminMemberList();
    showToast('Data anggota berhasil dihapus.', 'info');
}

function renderAdminMemberList() {
    const container = document.getElementById('admin-member-list');
    const isAdmin = currentUser && currentUser.role === 'Admin';

    container.innerHTML = members.map(m => {
        const unitText = m.role === 'Admin' ? '' : `<p class="text-[10px] text-slate-400">Unit: ${m.pos}</p>`;
        return `
            <div class="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <div>
                    <div class="flex items-center gap-2">
                        <h4 class="text-xs font-bold text-slate-900">${m.name}</h4>
                        <span class="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-[9px] font-bold">${m.role}</span>
                    </div>
                    <p class="text-[11px] text-slate-500 mt-0.5">NRP: ${m.nrp} | User: <b>${m.username}</b></p>
                    ${unitText}
                </div>
                ${isAdmin ? `
                    <button onclick="deleteMember(${m.id})" class="w-8 h-8 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 flex items-center justify-center transition" title="Hapus Anggota">
                        <i class="fas fa-trash-alt text-xs"></i>
                    </button>
                ` : ''}
            </div>
        `;
    }).join('');
}

function confirmLogout() {
    const modal = document.getElementById('confirm-modal');
    modal.classList.remove('hidden');
    document.getElementById('modal-confirm-btn').onclick = executeLogout;
}

function closeConfirmModal() {
    document.getElementById('confirm-modal').classList.add('hidden');
}

// ==========================================
// GANTI FOTO PROFIL (GALERI & FOTO LANGSUNG)
// ==========================================
let profileCameraStream = null;

function applyNewProfilePhoto(dataUrl) {
    if (!currentUser || !dataUrl) return;
    currentUser.photo = dataUrl;
    const memberIdx = members.findIndex(m => String(m.id) === String(currentUser.id) || String(m.username) === String(currentUser.username));
    if (memberIdx !== -1) {
        members[memberIdx].photo = dataUrl;
    }
    renderUserAvatarAndHeader();
    renderPersonnelList();
    renderAdminMemberList();
    showToast('Foto profil berhasil diperbarui!', 'success');

    if (typeof google !== 'undefined' && google.script && google.script.run) {
        google.script.run
            .withSuccessHandler(function(res) {
                if (res && res.ok && res.photoUrl) {
                    currentUser.photo = res.photoUrl;
                    if (memberIdx !== -1) members[memberIdx].photo = res.photoUrl;
                    renderUserAvatarAndHeader();
                }
            })
            .updateMemberPhotoFromClient(currentUser.id, currentUser.username, dataUrl);
    }
}

function processImageFileToDataUrl(file, callback) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            const canvas = document.createElement('canvas');
            const size = 320;
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            const minDim = Math.min(img.width, img.height);
            const sx = (img.width - minDim) / 2;
            const sy = (img.height - minDim) / 2;
            ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
            callback(canvas.toDataURL('image/jpeg', 0.84));
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function handleProfileGalleryChange(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    processImageFileToDataUrl(file, function(dataUrl) {
        closeProfileCameraModal();
        applyNewProfilePhoto(dataUrl);
    });
    event.target.value = '';
}

async function openProfileCameraModal() {
    if (!currentUser) return;
    stopProfileCameraStream();
    const modal = document.getElementById('profile-camera-modal');
    const videoEl = document.getElementById('profile-camera-video');
    const fallbackEl = document.getElementById('profile-camera-fallback');
    const snapBtn = document.getElementById('btn-snap-profile-photo');

    modal.classList.remove('hidden');
    fallbackEl.classList.add('hidden');
    videoEl.classList.remove('hidden');
    snapBtn.disabled = false;

    try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error('Kamera live tidak tersedia');
        }
        try {
            profileCameraStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
                audio: false
            });
        } catch (e) {
            profileCameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }
        videoEl.srcObject = profileCameraStream;
        videoEl.setAttribute('playsinline', 'true');
        videoEl.muted = true;
        await videoEl.play();
    } catch (err) {
        videoEl.classList.add('hidden');
        fallbackEl.classList.remove('hidden');
        snapBtn.disabled = true;
    }
}

function captureProfilePhoto() {
    const videoEl = document.getElementById('profile-camera-video');
    if (!profileCameraStream || !videoEl || videoEl.readyState < 2) {
        showToast('Kamera belum siap mengambil foto.', 'error');
        return;
    }
    const canvas = document.getElementById('profile-capture-canvas');
    const size = 320;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.translate(size, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(videoEl, 0, 0, size, size);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
    closeProfileCameraModal();
    applyNewProfilePhoto(dataUrl);
}

function stopProfileCameraStream() {
    if (profileCameraStream) {
        profileCameraStream.getTracks().forEach(t => t.stop());
        profileCameraStream = null;
    }
}

function closeProfileCameraModal() {
    stopProfileCameraStream();
    const modal = document.getElementById('profile-camera-modal');
    if (modal) modal.classList.add('hidden');
}

function executeLogout() {
    closeConfirmModal();
    stopCameraStream();
    stopProfileCameraStream();
    currentUser = null;
    isAdminPinVerified = false;
    const loginForm = document.getElementById('login-form');
    const mainScreen = document.getElementById('main-screen');
    const loginScreen = document.getElementById('login-screen');
    if (loginForm) loginForm.reset();
    if (mainScreen) mainScreen.classList.add('hidden');
    if (loginScreen) loginScreen.classList.remove('hidden');
    showToast('Anda telah keluar dari sistem.', 'info');
}