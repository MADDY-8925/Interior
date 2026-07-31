/* ==========================================================================
   INTERIOR DESIGN // SARATH MANOJ - FLOOR PLAN & HIGH-TECH VR CONTROLLER
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    if (window.lucide) {
        lucide.createIcons();
    }

    const loaderOverlay = document.getElementById('loader-overlay');

    // Dismiss white loading overlay
    setTimeout(() => {
        if (loaderOverlay) {
            loaderOverlay.classList.add('fade-out');
        }
    }, 1200);

    const VR_AUDITORIUM_URL = "https://api2.enscape3d.com/v3/view/061b3279-f763-4cdc-b948-e462d0585791";
    const VR_CHILLOUT_URL = "https://api2.enscape3d.com/v3/view/51c8b393-7a2c-4b56-a4fb-baa117ba8951";

    let activeVrShowcaseUrl = VR_CHILLOUT_URL;
    let activeVrShowcaseTitle = 'CHILL OUT AREA // INTERACTIVE 360° VR PANORAMA';


    // ----------------------------------------------------------------------
    // 1. ACTIVE NAVBAR LINK HIGHLIGHT & SCROLL CONTROLLER
    // ----------------------------------------------------------------------
    const navLinks = document.querySelectorAll('.nav-links-centered a');
    const sections = document.querySelectorAll('header, section');

    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;

        let currentSectionId = 'hero';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 180;
            if (scrollY >= sectionTop) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href && href.startsWith('#')) {
                const id = href.substring(1);
                link.classList.toggle('active', id === currentSectionId);
            }
        });
    });


    // ----------------------------------------------------------------------
    // 2. HERO-SIZED FLOOR PLAN BOARD ZOOM & FULLSCREEN LIGHTBOX
    // ----------------------------------------------------------------------
    const sketchContainer = document.getElementById('sketch-container');
    const blueprintStage = document.getElementById('blueprint-stage');
    const floorplanModal = document.getElementById('floorplan-modal');
    const closeFpModalBtn = document.getElementById('close-fp-modal');
    const btnExpandModal = document.getElementById('btn-expand-modal');

    let currentScale = 1;

    const btnZoomIn = document.getElementById('btn-zoom-in');
    const btnZoomOut = document.getElementById('btn-zoom-out');
    const btnResetView = document.getElementById('btn-reset-view');

    if (btnZoomIn) {
        btnZoomIn.addEventListener('click', (e) => {
            e.stopPropagation();
            currentScale = Math.min(currentScale + 0.3, 2.5);
            if (sketchContainer) sketchContainer.style.transform = `scale(${currentScale})`;
        });
    }

    if (btnZoomOut) {
        btnZoomOut.addEventListener('click', (e) => {
            e.stopPropagation();
            currentScale = Math.max(currentScale - 0.3, 0.75);
            if (sketchContainer) sketchContainer.style.transform = `scale(${currentScale})`;
        });
    }

    if (btnResetView) {
        btnResetView.addEventListener('click', (e) => {
            e.stopPropagation();
            currentScale = 1;
            if (sketchContainer) sketchContainer.style.transform = `scale(1)`;
        });
    }

    function openFloorplanModal() {
        if (floorplanModal) {
            floorplanModal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeFloorplanModal() {
        if (floorplanModal) {
            floorplanModal.classList.add('hidden');
            document.body.style.overflow = 'auto';
        }
    }

    if (btnExpandModal) btnExpandModal.addEventListener('click', (e) => {
        e.stopPropagation();
        openFloorplanModal();
    });
    if (closeFpModalBtn) closeFpModalBtn.addEventListener('click', closeFloorplanModal);

    if (floorplanModal) {
        floorplanModal.addEventListener('click', (e) => {
            if (e.target === floorplanModal) closeFloorplanModal();
        });
    }


    // ----------------------------------------------------------------------
    // 3. ARCHITECTURAL ZONE SPEC DATA DEFINITIONS
    // ----------------------------------------------------------------------
    const zoneData = {
        amphitheater: {
            badge: 'ZONE A // FLIGHT AMPHITHEATER',
            title: 'Flight Amphitheater',
            desc: 'A curved, multi-tiered briefing auditorium featuring acoustic slate panels, flight telemetry wall array, ergonomic seating, and interactive 3D Enscape VR panorama.',
            img: 'assets/amphitheater_zone.jpg',
            hasVr: true
        },
        executive: {
            badge: 'ZONE B // MANAGERS CABIN',
            title: 'Managers Cabin',
            desc: 'Private glass-enclosed executive office featuring aerodynamic wing-profile timber desk, cognac leather seating, and smart privacy glass.',
            img: 'assets/executive_zone.jpg',
            hasVr: false
        },
        workstation: {
            badge: 'ZONE C // CORRIDOR',
            title: 'Corridor',
            desc: 'Main executive passage equipped with acoustic wing dividers, ergonomic seating, and warm recessed floor lighting.',
            img: 'assets/workstation_zone.jpg',
            hasVr: false
        },
        reception: {
            badge: 'ZONE D // CHILL OUT AREA',
            title: 'Chill Out Area',
            desc: 'Sculptural reception desk inspired by jet engine turbine intake, back-lit logo wall, polished concrete floor with subtle gold inlay lines, and lounge core.',
            img: 'assets/reception_zone.jpg',
            hasVr: false
        },
        briefing: {
            badge: 'ZONE E // MANAGERS CABIN 2',
            title: 'Managers Cabin 2',
            desc: 'Integrated telemetry displays, long aerodynamic executive boardroom table, plush cognac leather seating, and electrochromic privacy glass.',
            img: 'assets/briefing_zone.jpg',
            hasVr: false
        },
        corridor: {
            badge: 'ZONE F // INSTILATION',
            title: 'Instilation',
            desc: 'A dynamic passage ceiling installation comprised of translucent, ruby-red geometric bird-like sculptures suspended at varying heights along the main executive corridor.',
            img: 'assets/corridor_birds_zone.jpg',
            hasVr: false
        }
    };

    let activeZoneKey = 'amphitheater';

    // ----------------------------------------------------------------------
    // 4. CLEAN ARCHITECTURAL ZONE LIGHTBOX MODAL MANAGER
    // ----------------------------------------------------------------------
    const zoneImageModal = document.getElementById('zone-image-modal');
    const zoneModalImg = document.getElementById('zone-modal-img');
    const cleanZoneHeading = document.getElementById('clean-zone-heading');
    const cleanZoneSubheading = document.getElementById('clean-zone-subheading');

    const closeZoneModalBtn = document.getElementById('close-zone-modal');
    const zoneMediaWrapper = document.getElementById('zone-media-wrapper');

    function openZoneImageModal(zoneKey) {
        const data = zoneData[zoneKey] || zoneData[activeZoneKey];
        if (!data) return;

        if (zoneModalImg) zoneModalImg.src = data.img;
        if (cleanZoneHeading) cleanZoneHeading.textContent = data.title;
        if (cleanZoneSubheading) cleanZoneSubheading.textContent = `${data.badge} // SARATH MANOJ INTERIOR DESIGN`;

        if (zoneImageModal) {
            zoneImageModal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeZoneImageModal() {
        if (zoneImageModal) {
            zoneImageModal.classList.add('hidden');
            document.body.style.overflow = 'auto';
        }
    }

    // Click handler for Zone Details image
    if (zoneMediaWrapper) {
        zoneMediaWrapper.addEventListener('click', () => {
            const currentZoneImg = document.getElementById('zone-image');
            if (currentZoneImg && currentZoneImg.style.display !== 'none') {
                openZoneImageModal(activeZoneKey);
            }
        });
    }

    // Click handler for Zone Gallery card images
    document.querySelectorAll('.clickable-gallery-img').forEach(box => {
        box.addEventListener('click', (e) => {
            if (e.target.closest('.card-vr-launch-btn')) return;

            const zoneKey = box.getAttribute('data-zone-key') || 'amphitheater';
            openZoneImageModal(zoneKey);
        });
    });

    if (closeZoneModalBtn) closeZoneModalBtn.addEventListener('click', closeZoneImageModal);

    if (zoneImageModal) {
        zoneImageModal.addEventListener('click', (e) => {
            if (e.target === zoneImageModal) closeZoneImageModal();
        });
    }


    // ----------------------------------------------------------------------
    // 5. INTERACTIVE FLOOR PLAN ZONE MANAGER & 360° VR TOGGLE
    // ----------------------------------------------------------------------
    const zoneBadge = document.getElementById('zone-badge');
    const zoneTitle = document.getElementById('zone-title');
    const zoneDesc = document.getElementById('zone-desc');
    const zoneImage = document.getElementById('zone-image');

    const vrToggleGroup = document.getElementById('vr-toggle-group');
    const toggle2dView = document.getElementById('toggle-2d-view');
    const toggleVrView = document.getElementById('toggle-vr-view');
    const vrIframeContainer = document.getElementById('vr-iframe-container');
    const vrEnscapeIframe = document.getElementById('vr-enscape-iframe');
    const mediaTypeTag = document.getElementById('media-type-tag');

    function switchActiveZone(zoneKey) {
        const data = zoneData[zoneKey];
        if (!data) return;

        activeZoneKey = zoneKey;

        document.querySelectorAll('.zone-tab').forEach(tab => {
            tab.classList.toggle('active', tab.getAttribute('data-zone') === zoneKey);
        });

        // Show VR Toggle buttons only for Zone A (Amphitheater)
        if (vrToggleGroup) {
            if (data.hasVr) {
                vrToggleGroup.style.display = 'flex';
            } else {
                vrToggleGroup.style.display = 'none';
                switchTo2DView();
            }
        }

        const detailsCard = document.getElementById('zone-details-card');
        if (detailsCard) {
            detailsCard.style.opacity = '0.4';
            detailsCard.style.transform = 'translateY(10px)';
        }

        setTimeout(() => {
            if (zoneBadge) zoneBadge.textContent = data.badge;
            if (zoneTitle) zoneTitle.textContent = data.title;
            if (zoneDesc) zoneDesc.textContent = data.desc;
            if (zoneImage) zoneImage.src = data.img;

            if (detailsCard) {
                detailsCard.style.opacity = '1';
                detailsCard.style.transform = 'translateY(0)';
            }
        }, 150);
    }

    function switchTo2DView() {
        if (toggle2dView) toggle2dView.classList.add('active');
        if (toggleVrView) toggleVrView.classList.remove('active');
        if (vrIframeContainer) vrIframeContainer.classList.add('hidden');
        if (zoneImage) zoneImage.style.display = 'block';
        if (mediaTypeTag) mediaTypeTag.textContent = 'ARCHITECTURAL INTERIOR RENDER';
    }

    function switchToVRView() {
        if (toggleVrView) toggleVrView.classList.add('active');
        if (toggle2dView) toggle2dView.classList.remove('active');
        if (zoneImage) zoneImage.style.display = 'none';
        
        if (vrEnscapeIframe && !vrEnscapeIframe.src) {
            vrEnscapeIframe.src = VR_AUDITORIUM_URL;
        }

        if (vrIframeContainer) vrIframeContainer.classList.remove('hidden');
        if (mediaTypeTag) mediaTypeTag.textContent = '360° INTERACTIVE VR PANORAMA';
    }

    if (toggle2dView) toggle2dView.addEventListener('click', (e) => {
        e.stopPropagation();
        switchTo2DView();
    });
    if (toggleVrView) toggleVrView.addEventListener('click', (e) => {
        e.stopPropagation();
        switchToVRView();
    });

    document.querySelectorAll('.zone-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const zoneKey = tab.getAttribute('data-zone');
            switchActiveZone(zoneKey);
        });
    });


    // ----------------------------------------------------------------------
    // 6. HIGH-TECH VR SHOWCASE CARD SWITCHER CONTROLLER (CHILL OUT AREA DEFAULT)
    // ----------------------------------------------------------------------
    const mainVrShowcaseIframe = document.getElementById('main-vr-showcase-iframe');
    const vrShowcaseTitleTag = document.getElementById('vr-showcase-title-tag');
    const vrTabTheater = document.getElementById('vr-tab-theater');
    const vrTabChillout = document.getElementById('vr-tab-chillout');
    const btnFullscreenShowcaseVr = document.getElementById('btn-fullscreen-showcase-vr');

    function switchVrShowcasePanorama(type) {
        if (type === 'chillout') {
            activeVrShowcaseUrl = VR_CHILLOUT_URL;
            activeVrShowcaseTitle = 'CHILL OUT AREA // INTERACTIVE 360° VR PANORAMA';
            if (vrTabChillout) vrTabChillout.classList.add('active');
            if (vrTabTheater) vrTabTheater.classList.remove('active');
        } else {
            activeVrShowcaseUrl = VR_AUDITORIUM_URL;
            activeVrShowcaseTitle = 'FLIGHT AMPHITHEATER // INTERACTIVE 360° VR PANORAMA';
            if (vrTabTheater) vrTabTheater.classList.add('active');
            if (vrTabChillout) vrTabChillout.classList.remove('active');
        }

        if (mainVrShowcaseIframe) {
            mainVrShowcaseIframe.src = activeVrShowcaseUrl;
        }
        if (vrShowcaseTitleTag) {
            const span = vrShowcaseTitleTag.querySelector('span:last-child');
            if (span) span.textContent = activeVrShowcaseTitle;
        }
    }

    if (vrTabChillout) vrTabChillout.addEventListener('click', () => switchVrShowcasePanorama('chillout'));
    if (vrTabTheater) vrTabTheater.addEventListener('click', () => switchVrShowcasePanorama('theater'));

    if (btnFullscreenShowcaseVr) {
        btnFullscreenShowcaseVr.addEventListener('click', () => {
            openVrModal(activeVrShowcaseUrl, activeVrShowcaseTitle);
        });
    }


    // ----------------------------------------------------------------------
    // 7. FULLSCREEN 360° VR PANORAMA MODAL MANAGER
    // ----------------------------------------------------------------------
    const vrModal = document.getElementById('vr-modal');
    const modalIframe = document.getElementById('modal-enscape-iframe');
    const closeVrModalBtn = document.getElementById('close-vr-modal');
    const vrModalHeadingTitle = document.getElementById('vr-modal-heading-title');
    
    const btnHeroVrModal = document.getElementById('btn-hero-vr-modal');
    const launchAuditoriumVrBtn = document.getElementById('launch-auditorium-vr-btn');

    function openVrModal(vrUrl, titleText) {
        if (modalIframe) {
            modalIframe.src = vrUrl || VR_CHILLOUT_URL;
        }
        if (vrModalHeadingTitle) {
            vrModalHeadingTitle.textContent = titleText || '360° INTERACTIVE VR PANORAMA';
        }
        if (vrModal) {
            vrModal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeVrModal() {
        if (vrModal) {
            vrModal.classList.add('hidden');
            document.body.style.overflow = 'auto';
        }
    }

    if (btnHeroVrModal) btnHeroVrModal.addEventListener('click', () => {
        openVrModal(VR_AUDITORIUM_URL, 'FLIGHT AMPHITHEATER // 360° VR PANORAMA');
    });

    if (launchAuditoriumVrBtn) launchAuditoriumVrBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openVrModal(VR_AUDITORIUM_URL, 'FLIGHT AMPHITHEATER // 360° VR PANORAMA');
    });

    if (closeVrModalBtn) closeVrModalBtn.addEventListener('click', closeVrModal);

    if (vrModal) {
        vrModal.addEventListener('click', (e) => {
            if (e.target === vrModal) {
                closeVrModal();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeVrModal();
            closeFloorplanModal();
            closeZoneImageModal();
        }
    });
});
