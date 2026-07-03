/* ==========================================================================
   Shaik Siraaj Portfolio - Core Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // --- State & Sound Configuration ---
    const state = {
        isMuted: true,
        activeTheme: 'dark',
        activeAccent: 'cyan',
        accentColor: '',
        accentRgb: '',
        sandboxMode: 'grav' // grav or repel
    };

    function updateAccentState() {
        const style = getComputedStyle(document.body);
        state.accentColor = style.getPropertyValue('--accent').trim();
        state.accentRgb = style.getPropertyValue('--accent-rgb').trim();
    }
    updateAccentState();

    // Synthesize premium UI feedback sounds using Web Audio API
    let audioCtx = null;
    function playBeep(freq, type = 'sine', duration = 0.08, volume = 0.05) {
        if (state.isMuted) return;
        try {
            if (!audioCtx) {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            
            osc.type = type;
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
            
            gain.gain.setValueAtTime(volume, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + duration);
            
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            
            osc.start();
            osc.stop(audioCtx.currentTime + duration);
        } catch (e) {
            console.warn("Audio Context error:", e);
        }
    }

    // Sound Helpers
    const sounds = {
        click: () => playBeep(600, 'triangle', 0.05, 0.08),
        toggle: () => { playBeep(440, 'sine', 0.06); setTimeout(() => playBeep(880, 'sine', 0.08), 50); },
        success: () => { playBeep(523.25, 'sine', 0.1); setTimeout(() => playBeep(659.25, 'sine', 0.1), 80); setTimeout(() => playBeep(783.99, 'sine', 0.2), 160); },
        hover: () => playBeep(1200, 'sine', 0.02, 0.01)
    };

    // Attach hover sound to navigation links and buttons
    document.querySelectorAll('a, button, .accent-dot, .tab-btn').forEach(el => {
        el.addEventListener('mouseenter', () => {
            if (!state.isMuted) sounds.hover();
        });
        el.addEventListener('click', () => {
            if (!state.isMuted) sounds.click();
        });
    });

    // --- Ambient Background Canvas Particles ---
    const bgCanvas = document.getElementById('ambient-canvas');
    const bgCtx = bgCanvas.getContext('2d');
    let bgParticles = [];

    function resizeBgCanvas() {
        bgCanvas.width = window.innerWidth;
        bgCanvas.height = window.innerHeight;
    }
    resizeBgCanvas();
    window.addEventListener('resize', resizeBgCanvas);

    class BgParticle {
        constructor() {
            this.x = Math.random() * bgCanvas.width;
            this.y = Math.random() * bgCanvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.vx = (Math.random() - 0.5) * 0.3;
            this.vy = (Math.random() - 0.5) * 0.3;
            this.alpha = Math.random() * 0.5 + 0.2;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < 0 || this.x > bgCanvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > bgCanvas.height) this.vy *= -1;
        }
        draw() {
            bgCtx.beginPath();
            bgCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            bgCtx.fillStyle = `rgba(${state.accentRgb || "0, 229, 255"}, ${this.alpha})`;
            bgCtx.fill();
        }
    }

    function initBgParticles() {
        bgParticles = [];
        const count = Math.min(60, Math.floor((bgCanvas.width * bgCanvas.height) / 25000));
        for (let i = 0; i < count; i++) {
            bgParticles.push(new BgParticle());
        }
    }
    initBgParticles();
    window.addEventListener('resize', initBgParticles);

    function animateBg() {
        bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
        
        // Draw links between particles close to each other
        const maxDist = 120;
        const rgb = state.accentRgb || "0, 229, 255";
        
        for (let i = 0; i < bgParticles.length; i++) {
            bgParticles[i].update();
            bgParticles[i].draw();
            
            for (let j = i + 1; j < bgParticles.length; j++) {
                const dx = bgParticles[i].x - bgParticles[j].x;
                const dy = bgParticles[i].y - bgParticles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < maxDist) {
                    const alpha = (1 - dist / maxDist) * 0.08;
                    bgCtx.beginPath();
                    bgCtx.moveTo(bgParticles[i].x, bgParticles[i].y);
                    bgCtx.lineTo(bgParticles[j].x, bgParticles[j].y);
                    bgCtx.strokeStyle = `rgba(${rgb}, ${alpha})`;
                    bgCtx.lineWidth = 0.8;
                    bgCtx.stroke();
                }
            }
        }
        requestAnimationFrame(animateBg);
    }
    animateBg();

    // --- Typing Terminal Simulation (Hero) ---
    const termLines = [
        { cmd: 'whoami', resp: 'Shaik Siraaj' },
        { cmd: 'education', resp: 'B.Tech IT Undergraduate @ ANITS College' },
        { cmd: 'focus', resp: 'Python Scripting, Flask Backend, SQL, Modern Frontend' },
        { cmd: 'active_work', resp: 'Exam Seating Arrangement & PDF Reporting Portal' },
        { cmd: 'interests', resp: 'Constraint Satisfaction Algorithms & AI Educational Aids' }
    ];
    
    const typedTextTarget = document.getElementById('typed-text-target');
    const termBody = document.getElementById('term-body');
    let lineIdx = 0;
    
    async function typeText(text, delay = 60) {
        for (let i = 0; i < text.length; i++) {
            typedTextTarget.textContent += text[i];
            await new Promise(r => setTimeout(r, delay));
        }
    }
    
    async function backspaceText(delay = 30) {
        let text = typedTextTarget.textContent;
        while (text.length > 0) {
            text = text.slice(0, -1);
            typedTextTarget.textContent = text;
            await new Promise(r => setTimeout(r, delay));
        }
    }

    function appendTerminalOutput(cmd, resp) {
        const cmdLine = document.createElement('div');
        cmdLine.className = 'terminal-line';
        cmdLine.innerHTML = `<span class="terminal-prompt">$</span> <span style="color:var(--text-primary)">${cmd}</span>`;
        
        const respLine = document.createElement('div');
        respLine.className = 'terminal-line';
        respLine.style.color = 'var(--text-secondary)';
        respLine.style.marginBottom = '1.2rem';
        respLine.textContent = resp;
        
        // Append before typing line
        const targetLine = typedTextTarget.parentElement;
        termBody.insertBefore(cmdLine, targetLine);
        termBody.insertBefore(respLine, targetLine);
        
        // Auto scroll
        termBody.scrollTop = termBody.scrollHeight;
    }

    async function runTerminalLoop() {
        // Clear past entries if wrapped
        if (lineIdx === 0) {
            const lines = termBody.querySelectorAll('.terminal-line');
            lines.forEach(l => {
                if (!l.contains(typedTextTarget)) l.remove();
            });
        }

        const current = termLines[lineIdx];
        await new Promise(r => setTimeout(r, 800));
        await typeText(current.cmd, 80);
        await new Promise(r => setTimeout(r, 600));
        
        appendTerminalOutput(current.cmd, current.resp);
        typedTextTarget.textContent = '';
        
        lineIdx = (lineIdx + 1) % termLines.length;
        setTimeout(runTerminalLoop, 1500);
    }
    setTimeout(runTerminalLoop, 1000);

    // --- Header Scroll Progress & Scrollspy ---
    const header = document.getElementById('app-header');
    const scrollProgress = document.getElementById('scroll-progress-indicator');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');

    window.addEventListener('scroll', () => {
        // Progress Line
        const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        scrollProgress.style.width = scrolled + '%';

        // Blur background styling on scroll
        if (winScroll > 50) {
            header.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)';
        } else {
            header.style.boxShadow = 'none';
        }

        // Scrollspy Navigation Focus
        let currentSectionId = '';
        sections.forEach(sec => {
            const sectionTop = sec.offsetTop - 150;
            const sectionHeight = sec.clientHeight;
            if (winScroll >= sectionTop && winScroll < sectionTop + sectionHeight) {
                currentSectionId = sec.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });

        // Scroll to top button visibility
        const scrollTopBtn = document.getElementById('scroll-to-top');
        if (winScroll > 300) {
            scrollTopBtn.style.display = 'flex';
        } else {
            scrollTopBtn.style.display = 'none';
        }
    });

    const scrollTopBtn = document.getElementById('scroll-to-top');
    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // --- Settings Panel Drawer & Accent Toggler ---
    const settingsToggleBtn = document.getElementById('settings-toggle-btn');
    const settingsPanel = document.getElementById('custom-settings-panel');
    const accentDots = document.querySelectorAll('.accent-dot');
    const soundToggleBtn = document.getElementById('sound-toggle-btn');

    settingsToggleBtn.addEventListener('click', () => {
        settingsPanel.classList.toggle('open');
        playBeep(500, 'sine', 0.1);
    });

    // Close settings if click outside
    document.addEventListener('click', (e) => {
        if (!settingsPanel.contains(e.target) && !settingsToggleBtn.contains(e.target)) {
            settingsPanel.classList.remove('open');
        }
    });

    accentDots.forEach(dot => {
        dot.addEventListener('click', () => {
            accentDots.forEach(d => d.classList.remove('active'));
            dot.classList.add('active');
            const color = dot.getAttribute('data-color');
            document.body.setAttribute('data-accent', color);
            state.activeAccent = color;
            updateAccentState();
            
            // Short tone match color frequency
            const freqs = { cyan: 523.25, purple: 659.25, emerald: 783.99, orange: 880 };
            playBeep(freqs[color] || 440, 'triangle', 0.1);
        });
    });

    soundToggleBtn.addEventListener('click', () => {
        state.isMuted = !state.isMuted;
        if (state.isMuted) {
            soundToggleBtn.textContent = 'Muted 🔊';
            soundToggleBtn.classList.remove('btn-primary');
            soundToggleBtn.classList.add('btn-secondary');
        } else {
            soundToggleBtn.textContent = 'Active 🔊';
            soundToggleBtn.classList.remove('btn-secondary');
            soundToggleBtn.classList.add('btn-primary');
            sounds.toggle();
        }
    });

    // --- Dark & Light Mode Toggle ---
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const sunIcon = themeToggleBtn.querySelector('.sun-icon');
    const moonIcon = themeToggleBtn.querySelector('.moon-icon');

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = document.body.getAttribute('data-theme');
        const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.body.setAttribute('data-theme', nextTheme);
        state.activeTheme = nextTheme;

        if (nextTheme === 'light') {
            sunIcon.style.display = 'block';
            moonIcon.style.display = 'none';
        } else {
            sunIcon.style.display = 'none';
            moonIcon.style.display = 'block';
        }
        sounds.toggle();
    });

    // --- Mobile Hamburger Menu ---
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const navMenu = document.getElementById('nav-menu-list');

    mobileMenuToggle.addEventListener('click', () => {
        mobileMenuToggle.classList.toggle('open');
        navMenu.classList.toggle('open');
    });

    navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenuToggle.classList.remove('open');
            navMenu.classList.remove('open');
        });
    });

    // --- Experience / Education Tabs ---
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');
            
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            const targetContent = document.getElementById(targetTab);
            targetContent.classList.add('active');
            
            // Trigger skill meter filling animations if core stack tab clicked
            if (targetTab === 'tab-skills') {
                setTimeout(() => {
                    const bars = targetContent.querySelectorAll('.skill-progress-bar');
                    bars.forEach(bar => {
                        const width = bar.getAttribute('data-width');
                        bar.style.width = width;
                    });
                }, 50);
            }
        });
    });

    // --- Projects Grid Filter ---
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-filter');

            projectCards.forEach(card => {
                const category = card.getAttribute('data-category');
                
                // Animated fade out and hide
                if (filter === 'all' || category === filter) {
                    card.style.display = 'flex';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 250);
                }
            });
        });
    });

    // --- Interactive Physics Constellation Sandbox ---
    const sandboxCanvas = document.getElementById('sandbox-canvas');
    const sbCtx = sandboxCanvas.getContext('2d');
    let sbParticles = [];
    let mouse = { x: null, y: null };

    function resizeSandbox() {
        const container = sandboxCanvas.parentElement;
        sandboxCanvas.width = container.clientWidth;
        sandboxCanvas.height = container.clientHeight;
    }
    resizeSandbox();
    window.addEventListener('resize', resizeSandbox);

    class SandboxParticle {
        constructor(x, y, vx, vy) {
            this.x = x || Math.random() * sandboxCanvas.width;
            this.y = y || Math.random() * sandboxCanvas.height;
            this.vx = vx || (Math.random() - 0.5) * 1.5;
            this.vy = vy || (Math.random() - 0.5) * 1.5;
            this.size = Math.random() * 3 + 1.5;
            this.color = state.accentColor;
            this.maxSpeed = 3;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Bounce off boundaries
            if (this.x < 0 || this.x > sandboxCanvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > sandboxCanvas.height) this.vy *= -1;

            // Constrain positions
            this.x = Math.max(0, Math.min(sandboxCanvas.width, this.x));
            this.y = Math.max(0, Math.min(sandboxCanvas.height, this.y));

            // Mouse interaction physics
            if (mouse.x !== null && mouse.y !== null) {
                const dx = mouse.x - this.x;
                const dy = mouse.y - this.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const maxRange = 120;

                if (dist < maxRange) {
                    const force = (maxRange - dist) / maxRange;
                    const angle = Math.atan2(dy, dx);
                    const pushX = Math.cos(angle) * force * 0.15;
                    const pushY = Math.sin(angle) * force * 0.15;

                    if (state.sandboxMode === 'grav') {
                        // Attract to mouse
                        this.vx += pushX;
                        this.vy += pushY;
                    } else {
                        // Repel from mouse
                        this.vx -= pushX;
                        this.vy -= pushY;
                    }
                }
            }

            // Apply friction/drag limit
            const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
            if (speed > this.maxSpeed) {
                this.vx = (this.vx / speed) * this.maxSpeed;
                this.vy = (this.vy / speed) * this.maxSpeed;
            }
        }
        draw() {
            sbCtx.beginPath();
            sbCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            sbCtx.fillStyle = state.accentColor || "#00e5ff";
            sbCtx.fill();
        }
    }

    // Seed initial nodes
    function seedSandbox(count = 35) {
        sbParticles = [];
        for (let i = 0; i < count; i++) {
            sbParticles.push(new SandboxParticle());
        }
    }
    seedSandbox();

    // Mouse listeners for playground canvas
    sandboxCanvas.addEventListener('mousemove', (e) => {
        const rect = sandboxCanvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    sandboxCanvas.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    sandboxCanvas.addEventListener('click', (e) => {
        const rect = sandboxCanvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;

        // Spawn pulse of 10 nodes on click
        for (let i = 0; i < 12; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 2 + 1;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            sbParticles.push(new SandboxParticle(clickX, clickY, vx, vy));
        }

        // Clean excess particles to prevent memory lag
        if (sbParticles.length > 120) {
            sbParticles.splice(0, sbParticles.length - 120);
        }

        playBeep(800, 'sawtooth', 0.12, 0.02);
    });

    // Controls for sandbox
    const btnGrav = document.getElementById('sandbox-btn-grav');
    const btnRepel = document.getElementById('sandbox-btn-repel');
    const btnClear = document.getElementById('sandbox-btn-clear');

    btnGrav.addEventListener('click', () => {
        state.sandboxMode = 'grav';
        btnGrav.classList.add('active');
        btnRepel.classList.remove('active');
    });

    btnRepel.addEventListener('click', () => {
        state.sandboxMode = 'repel';
        btnRepel.classList.add('active');
        btnGrav.classList.remove('active');
    });

    btnClear.addEventListener('click', () => {
        sbParticles = [];
        playBeep(200, 'triangle', 0.15);
    });

    // Sandbox draw loop
    function animateSandbox() {
        sbCtx.clearRect(0, 0, sandboxCanvas.width, sandboxCanvas.height);
        
        // Connections range
        const maxDist = 70;
        const rgb = state.accentRgb || "0, 229, 255";
        
        for (let i = 0; i < sbParticles.length; i++) {
            sbParticles[i].update();
            sbParticles[i].draw();

            for (let j = i + 1; j < sbParticles.length; j++) {
                const dx = sbParticles[i].x - sbParticles[j].x;
                const dy = sbParticles[i].y - sbParticles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < maxDist) {
                    const alpha = (1 - dist / maxDist) * 0.25;
                    sbCtx.beginPath();
                    sbCtx.moveTo(sbParticles[i].x, sbParticles[i].y);
                    sbCtx.lineTo(sbParticles[j].x, sbParticles[j].y);
                    sbCtx.strokeStyle = `rgba(${rgb}, ${alpha})`;
                    sbCtx.lineWidth = 0.8;
                    sbCtx.stroke();
                }
            }
        }
        requestAnimationFrame(animateSandbox);
    }
    animateSandbox();

    // --- Contact Form & Simulated Local Storage Inbox ---
    const contactForm = document.getElementById('portfolio-contact-form');
    const inboxCount = document.getElementById('inbox-count');
    const inboxList = document.getElementById('inbox-messages-list');
    const inboxPlaceholder = document.getElementById('inbox-placeholder');

    function loadInboxMessages() {
        const messages = JSON.parse(localStorage.getItem('siraaj_portfolio_messages') || '[]');
        inboxCount.textContent = messages.length;

        if (messages.length > 0) {
            inboxPlaceholder.style.display = 'none';
            // Clear existing elements other than placeholder
            const items = inboxList.querySelectorAll('.inbox-item');
            items.forEach(it => {
                if (it !== inboxPlaceholder) it.remove();
            });

            // Display from newest to oldest
            messages.slice().reverse().forEach(msg => {
                const item = document.createElement('div');
                item.className = 'inbox-item';
                item.innerHTML = `
                    <span class="inbox-time">${msg.time}</span>
                    <div class="inbox-name">${msg.name} <span style="font-weight:400; color:var(--text-muted); font-size:0.75rem;">(${msg.email})</span></div>
                    <div style="margin-top:0.25rem; word-break:break-all;">${msg.message}</div>
                `;
                inboxList.appendChild(item);
            });
        } else {
            inboxPlaceholder.style.display = 'block';
        }
    }
    loadInboxMessages();

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const nameInput = document.getElementById('contact-name');
        const emailInput = document.getElementById('contact-email');
        const messageInput = document.getElementById('contact-message');

        const now = new Date();
        const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' + now.toLocaleDateString([], { month: 'short', day: 'numeric' });

        const newMessage = {
            name: nameInput.value.replace(/</g, "&lt;").replace(/>/g, "&gt;"),
            email: emailInput.value.replace(/</g, "&lt;").replace(/>/g, "&gt;"),
            message: messageInput.value.replace(/</g, "&lt;").replace(/>/g, "&gt;"),
            time: timeString
        };

        // Save to LocalStorage
        const messages = JSON.parse(localStorage.getItem('siraaj_portfolio_messages') || '[]');
        messages.push(newMessage);
        localStorage.setItem('siraaj_portfolio_messages', JSON.stringify(messages));

        // Reload UI
        loadInboxMessages();
        sounds.success();

        // Clear Inputs
        nameInput.value = '';
        emailInput.value = '';
        messageInput.value = '';
        
        // Quick visual success alerts
        const btn = document.getElementById('contact-submit-btn');
        const origText = btn.innerHTML;
        btn.innerHTML = 'Sent Successfully! ✔';
        btn.style.background = 'rgb(16, 185, 129)';
        btn.style.boxShadow = '0 0 15px rgba(16, 185, 129, 0.4)';
        
        setTimeout(() => {
            btn.innerHTML = origText;
            btn.style.background = '';
            btn.style.boxShadow = '';
        }, 3000);
    });

    // --- Stats Count-up Animation ---
    function animateStats() {
        const stats = document.querySelectorAll('.stat-number');

        stats.forEach(stat => {
            const target = parseInt(stat.textContent);
            const suffix = stat.textContent.replace(/[0-9]/g, '');
            let count = 0;
            const duration = 2000; // 2 seconds
            const increment = target / (duration / 16); // 60fps

            const updateCount = () => {
                if (count < target) {
                    count += increment;
                    stat.textContent = Math.floor(count) + suffix;
                    requestAnimationFrame(updateCount);
                } else {
                    stat.textContent = target + suffix;
                }
            };
            updateCount();
        });
    }

    const statsSection = document.querySelector('.about-stats');
    if (statsSection) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateStats();
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        observer.observe(statsSection);
    }
});
