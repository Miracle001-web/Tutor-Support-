document.addEventListener('DOMContentLoaded', () => {

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const HEADER_HEIGHT = 70; // From CSS --header-height

    // --- 1. NEW: Mobile Navigation Menu ---
    const menuToggle = document.getElementById('menu-toggle');
    const menuClose = document.getElementById('menu-close');
    const navPanel = document.getElementById('primary-nav');
    const navLinks = navPanel.querySelectorAll('a');
    const backdrop = document.getElementById('menu-backdrop');
    
    // Focus trapping elements
    const focusableElements = navPanel.querySelectorAll('a[href], button');
    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];

    function openMenu() {
        navPanel.classList.add('is-open');
        backdrop.classList.add('is-open');
        menuToggle.classList.add('is-active');
        menuToggle.setAttribute('aria-expanded', 'true');
        document.body.classList.add('body-scroll-lock');
        
        // Move focus to the close button
        setTimeout(() => firstFocusable.focus(), 10); // Timeout allows transition
    }

    function closeMenu() {
        navPanel.classList.remove('is-open');
        backdrop.classList.remove('is-open');
        menuToggle.classList.remove('is-active');
        menuToggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('body-scroll-lock');
        
        // Return focus to the hamburger button
        menuToggle.focus();
    }

    // Focus Trap
    function handleFocusTrap(e) {
        if (e.key !== 'Tab') return;

        if (e.shiftKey) { // Shift + Tab
            if (document.activeElement === firstFocusable) {
                lastFocusable.focus();
                e.preventDefault();
            }
        } else { // Tab
            if (document.activeElement === lastFocusable) {
                firstFocusable.focus();
                e.preventDefault();
            }
        }
    }

    if (menuToggle && navPanel && menuClose && backdrop) {
        menuToggle.addEventListener('click', () => {
            if (navPanel.classList.contains('is-open')) {
                closeMenu();
            } else {
                openMenu();
            }
        });

        menuClose.addEventListener('click', closeMenu);
        backdrop.addEventListener('click', closeMenu);
        
        // Close on Esc key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navPanel.classList.contains('is-open')) {
                closeMenu();
            }
        });
        
        // Add focus trap listener
        navPanel.addEventListener('keydown', handleFocusTrap);
    }

    // --- 2. NEW: Smooth Scroll & Active Link ---
    const sections = document.querySelectorAll('main section[id]');
    
    // Intersection Observer for Active Link
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Remove active from all links
                navLinks.forEach(link => link.classList.remove('active-link'));
                
                // Add active to the corresponding link
                const id = entry.target.getAttribute('id');
                const activeLink = navPanel.querySelector(`a[href="#${id}"]`);
                if (activeLink) {
                    activeLink.classList.add('active-link');
                }
            }
        });
    }, {
        rootMargin: `-${HEADER_HEIGHT}px 0px 0px 0px`, // Trigger when top of section hits under header
        threshold: 0.1 
    });

    sections.forEach(section => observer.observe(section));

    // Smooth Scroll Handler
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            
            // Check if it's an on-page anchor
            if (href.startsWith('#')) {
                e.preventDefault(); // Stop default jump
                
                const targetId = href.substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - HEADER_HEIGHT;

                    window.scrollTo({
                        top: targetPosition,
                        behavior: prefersReducedMotion ? 'auto' : 'smooth'
                    });

                    // Close menu after click (for mobile)
                    if (navPanel.classList.contains('is-open')) {
                        closeMenu();
                    }
                }
            }
        });
    });

    // --- 3. Dynamic Hero H1 ---
    const heroH1 = document.getElementById('hero-h1');
    if (heroH1 && !prefersReducedMotion) {
        try {
            const phrases = JSON.parse(heroH1.dataset.phrases);
            let currentIndex = 0;

            setInterval(() => {
                currentIndex = (currentIndex + 1) % phrases.length;
                heroH1.style.opacity = '0';
                
                setTimeout(() => {
                    heroH1.textContent = phrases[currentIndex];
                    heroH1.style.opacity = '1';
                }, 700); // Match CSS transition

            }, 4500); // Rotate every 4.5 seconds

        } catch (e) {
            console.error('Failed to parse H1 data-phrases:', e);
        }
    }

    // --- 4. Feedback Carousel ---
    const feedbackItems = document.querySelectorAll('.feedback-item');
    let currentFeedbackIndex = 0;

    function showNextFeedback() {
        if (feedbackItems.length === 0) return;
        feedbackItems[currentFeedbackIndex].classList.remove('active');
        currentFeedbackIndex = (currentFeedbackIndex + 1) % feedbackItems.length;
        feedbackItems[currentFeedbackIndex].classList.add('active');
    }

    if (!prefersReducedMotion) {
        setInterval(showNextFeedback, 5000);
    } else {
        if (feedbackItems.length > 0) {
            feedbackItems[0].classList.add('active');
        }
    }

    // --- 5. Lazy-Load YouTube Video ---
    const videoLoader = document.getElementById('youtube-loader');
    if (videoLoader) {
        videoLoader.addEventListener('click', () => {
            const youtubeId = videoLoader.getAttribute('data-youtube-id');
            if (youtubeId) {
                const iframe = document.createElement('iframe');
                iframe.setAttribute('src', `https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`);
                iframe.setAttribute('frameborder', '0');
                iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
                iframe.setAttribute('allowfullscreen', 'true');
                videoLoader.innerHTML = '';
                videoLoader.appendChild(iframe);
            }
        });
    }

});