/* ==========================================
   STYLE.CSS - ABSENSI SECURITY PT. NURY JAYA PERKASA
   ========================================== */

body {
    font-family: 'Inter', sans-serif;
    background-color: #f1f5f9;
    -webkit-tap-highlight-color: transparent;
}

/* Custom scrollbar untuk tampilan rapi */
::-webkit-scrollbar {
    width: 4px;
    height: 4px;
}

::-webkit-scrollbar-track {
    background: transparent;
}

::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 9999px;
}

.glass-header {
    background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
}

.pulse-ring {
    animation: pulse-animation 2s infinite;
}

@keyframes pulse-animation {
    0% {
        box-shadow: 0 0 0 0 rgba(37, 99, 235, 0.5);
    }
    70% {
        box-shadow: 0 0 0 15px rgba(37, 99, 235, 0);
    }
    100% {
        box-shadow: 0 0 0 0 rgba(37, 99, 235, 0);
    }
}

/* Animasi Laser Scan Wajah */
@keyframes scan-line {
    0% {
        top: 8%;
        opacity: 0.2;
    }
    50% {
        top: 88%;
        opacity: 1;
    }
    100% {
        top: 8%;
        opacity: 0.2;
    }
}

.face-laser {
    position: absolute;
    left: 10%;
    right: 10%;
    height: 3px;
    background: linear-gradient(90deg, transparent, #38bdf8, #10b981, #38bdf8, transparent);
    box-shadow: 0 0 12px #38bdf8, 0 0 20px #10b981;
    animation: scan-line 2.2s ease-in-out infinite;
    z-index: 20;
}

.mirror-camera {
    transform: scaleX(-1);
}