// ===== DOM CACHE =====
const DOM = {
    header: null,
    init() {
        this.header = document.querySelector('.site-header, .header');
    }
};

const HEADER_SCROLL_OFFSET = 80;
const CONTENT_VISIBILITY_SECTIONS = '.library, .about, .faq';

function getHeaderScrollOffset() {
    return DOM.header?.offsetHeight || HEADER_SCROLL_OFFSET;
}

function revealAnchorTarget(target) {
    const lazySection = target.closest(CONTENT_VISIBILITY_SECTIONS);
    if (lazySection) {
        lazySection.style.contentVisibility = 'visible';
    }
}

function getAnchorScrollTop(target) {
    revealAnchorTarget(target);
    return Math.max(
        0,
        target.getBoundingClientRect().top + window.pageYOffset - getHeaderScrollOffset()
    );
}

let cancelScrollCorrections = () => {};

function scrollToAnchorTarget(target, behavior = 'smooth', updateHash = true) {
    if (!target) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) behavior = 'auto';
    const targetId = target.id;

    const scroll = (scrollBehavior) => {
        window.scrollTo({
            top: getAnchorScrollTop(target),
            behavior: scrollBehavior
        });
    };

    scroll(behavior);

    if (updateHash && targetId) {
        history.pushState(null, '', `#${targetId}`);
    }

    // Correct for late layout changes from deferred content and lazy media, but
    // stop as soon as the reader takes over: the page must never pull them back.
    cancelScrollCorrections();
    const controller = new AbortController();
    let lastTop = null;
    const correct = () => {
        // Input events miss a dragged scrollbar, so also compare positions.
        if (lastTop !== null && Math.abs(window.scrollY - lastTop) > 2) {
            cancelScrollCorrections();
            return;
        }
        scroll('instant');
        lastTop = window.scrollY;
    };
    const timers = [350, 900, 1600].map(delay => setTimeout(correct, delay));
    cancelScrollCorrections = () => {
        timers.forEach(clearTimeout);
        controller.abort();
    };
    setTimeout(() => controller.abort(), 1700);
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(type => {
        window.addEventListener(type, () => cancelScrollCorrections(), { passive: true, signal: controller.signal });
    });
}

function getTargetFromHash(hash) {
    if (!hash || hash.length <= 1) return null;

    try {
        return document.getElementById(decodeURIComponent(hash.slice(1)));
    } catch (error) {
        return null;
    }
}

// Smooth scroll behavior for navigation links with offset for sticky header
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        if (this.classList.contains('skip-link')) return;
        const href = this.getAttribute('href');
        const targetId = href ? decodeURIComponent(href.slice(1)) : '';
        const target = targetId ? document.getElementById(targetId) : null;

        if (!target) return;

        e.preventDefault();
        scrollToAnchorTarget(target);
    });
});

window.addEventListener('hashchange', () => {
    const target = getTargetFromHash(window.location.hash);
    if (target) {
        requestAnimationFrame(() => scrollToAnchorTarget(target, 'auto', false));
    }
});

// Consolidated scroll handler to batch DOM reads and writes
let scrollTicking = false;

const handleScroll = () => {
    const currentScrollY = window.scrollY;
    
    if (DOM.header) {
        if (currentScrollY > 50) {
            DOM.header.classList.add('scrolled');
        } else {
            DOM.header.classList.remove('scrolled');
        }
    }
    
    scrollTicking = false;
};

window.addEventListener('scroll', () => {
    if (!scrollTicking) {
        requestAnimationFrame(handleScroll);
        scrollTicking = true;
    }
}, { passive: true });

// Enhanced Scroll Reveal Animation with performance optimization
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    // Use requestAnimationFrame to batch visual updates
    requestAnimationFrame(() => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    });
}, observerOptions);

// Initialize Features
document.addEventListener('DOMContentLoaded', () => {
    // PERFORMANCE: Minimize critical path - only do essential work here
    
    // 0. Initialize DOM Cache
    DOM.init();

    const hashTarget = getTargetFromHash(window.location.hash);
    if (hashTarget) {
        requestAnimationFrame(() => scrollToAnchorTarget(hashTarget, 'auto', false));
    }

    // 2. Defer Scroll Observer - only observe above-fold elements initially
    requestAnimationFrame(() => {
        const revealElements = document.querySelectorAll('.hero-content');
        revealElements.forEach(el => {
            el.classList.add('reveal');
            observer.observe(el);
        });
        
        // Observe other elements after a delay
        setTimeout(() => {
            const otherElements = document.querySelectorAll('.section-title');
            otherElements.forEach(el => {
                el.classList.add('reveal');
                observer.observe(el);
            });
        }, 500);
    });
    
    // Use requestIdleCallback for non-critical initializations to minimize main-thread work
    const idleInit = () => {
        // 6. Initialize Audio (defer - not needed immediately)
        initAudio();

        // 8. Initialize Particle Effect (disabled for performance)
        initFlowers();
        
        // 9. Initialize FAQ Accordion (defer - below fold)
        initFAQ();
    };

    if ('requestIdleCallback' in window) {
        requestIdleCallback(idleInit, { timeout: 3000 });
    } else {
        setTimeout(idleInit, 1000); // Increased timeout to further defer
    }
    
});

// --- Audio Logic ---
const initAudio = () => {
    const audioBtn = document.getElementById('audio-toggle');
    const audio = document.getElementById('temple-audio');
    if (!audioBtn || !audio) return;

    const updateAudioButton = (isPlaying) => {
        const label = audioBtn.querySelector('.audio-toggle-label');
        const isCompactHeader = window.matchMedia('(max-width: 768px)').matches;
        audioBtn.classList.toggle('playing', isPlaying);
        audioBtn.setAttribute('data-state', isPlaying ? 'playing' : 'paused');
        audioBtn.setAttribute('aria-label', isPlaying ? 'Pause temple ambience' : 'Play temple ambience');
        audioBtn.setAttribute('title', isPlaying ? 'Pause temple ambience' : 'Play temple ambience');
        if (label) {
            label.textContent = isCompactHeader
                ? (isPlaying ? 'Pause' : 'Music')
                : (isPlaying ? 'Pause Music' : 'Play Music');
        }
    };

    const source = audio.currentSrc || audio.getAttribute('src') || audio.querySelector('source')?.getAttribute('src');
    if (!source) {
        audioBtn.disabled = true;
        audioBtn.setAttribute('aria-label', 'Temple Ambience Unavailable');
        return;
    }

    // Set initial volume low
    audio.volume = 0.4;
    updateAudioButton(false);

    audioBtn.addEventListener('click', async () => {
        if (!audio.paused) {
            audio.pause();
        } else {
            try {
                await audio.play();
            } catch (err) {
                console.log('Audio play failed:', err);
                updateAudioButton(false);
            }
        }
    });

    audio.addEventListener('play', () => updateAudioButton(true));
    audio.addEventListener('pause', () => updateAudioButton(false));
    audio.addEventListener('ended', () => updateAudioButton(false));
    window.addEventListener('resize', () => updateAudioButton(!audio.paused), { passive: true });
};

// Add loading state for external links
document.querySelectorAll('a[target="_blank"]').forEach(link => {
    link.addEventListener('click', function() {
        this.style.opacity = '0.6';
        setTimeout(() => {
            this.style.opacity = '1';
        }, 300);
    });
});

// --- Hibiscus Flowers for Hero Section ---
// Ma Kali's flower drifting from the top of the hero to the bottom.
const initFlowers = () => {
    const container = document.querySelector('.particles-container');
    if (!container) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const hero = container.closest('.hero') || container;
    const width = window.innerWidth;
    const flowerCount = width < 480 ? 12 : width < 900 ? 16 : 22;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < flowerCount; i++) {
        const flower = document.createElement('span');
        flower.className = 'hibiscus';
        flower.setAttribute('aria-hidden', 'true');

        const size = 14 + Math.random() * 18;
        const duration = 13 + Math.random() * 9;

        flower.style.setProperty('--flower-left', (4 + Math.random() * 92).toFixed(2) + '%');
        flower.style.setProperty('--flower-size', size.toFixed(1) + 'px');
        flower.style.setProperty('--fall-duration', duration.toFixed(1) + 's');
        flower.style.setProperty('--fall-delay', (-Math.random() * duration).toFixed(1) + 's');
        flower.style.setProperty('--flower-sway', ((Math.random() * 2 - 1) * 38).toFixed(1) + 'px');
        flower.style.setProperty('--flower-opacity', (0.5 + Math.random() * 0.4).toFixed(2));

        fragment.appendChild(flower);
    }

    container.appendChild(fragment);

    const setFallDistance = () => {
        container.style.setProperty('--fall-distance', Math.round(container.clientHeight * 1.15) + 'px');
    };
    setFallDistance();
    window.addEventListener('resize', setFallDistance, { passive: true });

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(([entry]) => {
            container.classList.toggle('flowers-paused', !entry.isIntersecting);
        }, { threshold: 0 });
        observer.observe(hero);
    }
};

// --- FAQ Accordion Animation ---
const initFAQ = () => {
    const faqBlocks = document.querySelectorAll('.faq-block');
    
    faqBlocks.forEach(block => {
        const summary = block.querySelector('summary');
        const content = block.querySelector('.faq-content');
        
        if (!summary || !content) return;

        // Wrap content if not already wrapped for smooth transition
        if (!content.querySelector('.faq-content-inner')) {
            const inner = document.createElement('div');
            inner.className = 'faq-content-inner';
            while (content.firstChild) {
                inner.appendChild(content.firstChild);
            }
            content.appendChild(inner);
        }

        // Handle click for smooth animation
        summary.addEventListener('click', (e) => {
            e.preventDefault();
            
            const isOpen = block.hasAttribute('open');
            
            if (isOpen) {
                // Closing animation
                // 1. Read current height
                const contentHeight = content.scrollHeight;
                
                // 2. Batch writes in RAF
                requestAnimationFrame(() => {
                    content.style.maxHeight = contentHeight + 'px';
                    
                    requestAnimationFrame(() => {
                        content.style.maxHeight = '0';
                    });
                });
                
                setTimeout(() => {
                    block.removeAttribute('open');
                    content.style.maxHeight = '';
                }, 400);
            } else {
                // Opening animation
                // Close other open FAQs - Batch reads first to avoid forced reflows
                const openBlocks = Array.from(document.querySelectorAll('.faq-block[open]')).filter(b => b !== block);
                const openData = openBlocks.map(openBlock => {
                    const openContent = openBlock.querySelector('.faq-content');
                    return {
                        block: openBlock,
                        content: openContent,
                        height: openContent.scrollHeight
                    };
                });

                openData.forEach(data => {
                    requestAnimationFrame(() => {
                        data.content.style.maxHeight = data.height + 'px';
                        
                        requestAnimationFrame(() => {
                            data.content.style.maxHeight = '0';
                        });
                    });
                    
                    setTimeout(() => {
                        data.block.removeAttribute('open');
                        data.content.style.maxHeight = '';
                    }, 400);
                });

                // Open current block
                block.setAttribute('open', '');
                
                // Wait for next frame to read height of newly opened content
                requestAnimationFrame(() => {
                    const contentHeight = content.scrollHeight;
                    content.style.maxHeight = '0';
                    
                    requestAnimationFrame(() => {
                        content.style.maxHeight = contentHeight + 'px';
                    });
                });
                
                setTimeout(() => {
                    content.style.maxHeight = 'none';
                }, 400);
            }
        });
    });
};
