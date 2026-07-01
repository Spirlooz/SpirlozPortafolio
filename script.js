document.addEventListener('DOMContentLoaded', () => {

    // ==========================================================================
    // 1. CURSOR PERSONALIZADO (Cero saltos de renderizado)
    // ==========================================================================
    const cursor = document.querySelector('.custom-cursor');
    const cursorDot = document.querySelector('.custom-cursor-dot');
    const interactiveElements = document.querySelectorAll('a, button, .contact-card, .skill-tag');

    if (cursor && cursorDot) {
        document.addEventListener('mousemove', (e) => {
            window.requestAnimationFrame(() => {
                cursor.style.left = `${e.clientX}px`;
                cursor.style.top = `${e.clientY}px`;
                
                cursorDot.style.left = `${e.clientX}px`;
                cursorDot.style.top = `${e.clientY}px`;
            });
        });

        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => cursor.classList.add('hovered'));
            el.addEventListener('mouseleave', () => cursor.classList.remove('hovered'));
        });
    }

    // ==========================================================================
    // 2. NAVBAR SCROLL EFFECT
    // ==========================================================================
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (navbar) {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }
    }, { passive: true });

    // ==========================================================================
    // 3. MENÚ RESPONSIVE MÓVIL (Fix de cierre automático)
    // ==========================================================================
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            menuToggle.classList.toggle('open');
            navMenu.classList.toggle('open');
        });

        // Cerrar menú al hacer clic fuera de él
        document.addEventListener('click', (e) => {
            if (!navMenu.contains(e.target) && !menuToggle.contains(e.target)) {
                menuToggle.classList.remove('open');
                navMenu.classList.remove('open');
            }
        });

        // Cerrar menú al hacer clic en un link de la navegación
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('open');
                navMenu.classList.remove('open');
            });
        });
    }

    // ==========================================================================
    // 4. ANIMACIÓN AL HACER SCROLL & CONTADORES INTEGRADOS
    // ==========================================================================
    const revealElements = document.querySelectorAll('.reveal');
    let countersAnimated = false;

    const animateCounters = () => {
        if (countersAnimated) return;
        const counters = document.querySelectorAll('.stat-number');
        
        counters.forEach(counter => {
            const target = +counter.getAttribute('data-target');
            if (!target) return;
            
            const speed = target / 20; 
            const updateCount = () => {
                const current = +counter.innerText.replace('+', '');
                if (current < target) {
                    counter.innerText = Math.ceil(current + speed);
                    setTimeout(updateCount, 30);
                } else {
                    counter.innerText = `${target}+`;
                }
            };
            updateCount();
        });
        countersAnimated = true;
    };

    if ('IntersectionObserver' in window && revealElements.length > 0) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    // Si la sección visible contiene los contadores, los dispara
                    if (entry.target.querySelector('.stat-number') || entry.target.classList.contains('stat-card')) {
                        animateCounters();
                    }
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });

        revealElements.forEach(element => revealObserver.observe(element));
    } else {
        // Fallback en caso de navegadores antiguos desactualizados
        revealElements.forEach(element => element.classList.add('active'));
        animateCounters();
    }

    // ==========================================================================
    // 5. DETECCIÓN DE SECCIÓN ACTIVA EN NAVBAR
    // ==========================================================================
    const sections = document.querySelectorAll('section');
    window.addEventListener('scroll', () => {
        let currentSectionId = '';
        const scrollPosition = window.scrollY + 250;

        sections.forEach(section => {
            if (scrollPosition >= section.offsetTop) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    }, { passive: true });

    // ==========================================================================
    // 6. CONTROL EFECTO PARALLAX PREMIUM (Suave y sin tirones)
    // ==========================================================================
    const parallaxTarget = document.querySelector('.parallax-target');
    if (parallaxTarget) {
        window.addEventListener('scroll', () => {
            window.requestAnimationFrame(() => {
                let scrolled = window.scrollY;
                if (scrolled < window.innerHeight) {
                    parallaxTarget.style.transform = `translateY(${scrolled * 0.15}px)`;
                    parallaxTarget.style.opacity = `${1 - (scrolled * 0.002)}`;
                }
            });
        }, { passive: true });
    }

    // ==========================================================================
    // 7. INTERACTIVIDAD 3D CARD (Tilt Effect con Ratio Limpio)
    // ==========================================================================
    const floatingCards = document.querySelectorAll('.floating-card');
    
    floatingCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const xc = rect.width / 2;
            const yc = rect.height / 2;
            
            const angleX = (yc - y) / 15; 
            const angleY = (x - xc) / 15;
            
            window.requestAnimationFrame(() => {
                card.style.transform = `perspective(800px) rotateX(${angleX}deg) rotateY(${angleY}deg) translateY(-4px)`;
            });
        });
        
        card.addEventListener('mouseleave', () => {
            window.requestAnimationFrame(() => {
                card.style.transform = `perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)`;
            });
        });
    });

    // ==========================================================================
    // 8. COPIAR AL PORTAPAPELES (Fix Asíncrono + Fallback Alternativo)
    // ==========================================================================
    const contactCards = document.querySelectorAll('.contact-card');
    
    contactCards.forEach(card => {
        card.addEventListener('click', async () => {
            const textToCopy = card.getAttribute('data-copy');
            const buttonText = card.querySelector('.btn-copy');
            if (!textToCopy || !buttonText) return;
            
            const executeFeedback = () => {
                card.classList.add('copied');
                const originalHTML = buttonText.innerHTML;
                buttonText.innerHTML = '¡Copiado! <i class="fas fa-check"></i>';
                
                setTimeout(() => {
                    card.classList.remove('copied');
                    buttonText.innerHTML = originalHTML;
                }, 2000);
            };

            if (navigator.clipboard && window.isSecureContext) {
                try {
                    await navigator.clipboard.writeText(textToCopy);
                    executeFeedback();
                } catch (err) {
                    console.error('Error usando Clipboard API, usando fallback:', err);
                }
            } else {
                // Fallback para navegadores antiguos o entornos HTTP locales sin SSL seguro
                const textArea = document.createElement('textarea');
                textArea.value = textToCopy;
                textArea.style.position = 'fixed'; 
                document.body.appendChild(textArea);
                textArea.focus();
                textArea.select();
                try {
                    document.execCommand('copy');
                    executeFeedback();
                } catch (err) {
                    console.error('Fallo el comando de copia alternativo', err);
                }
                document.body.removeChild(textArea);
            }
        });
    });

    // ==========================================================================
    // 9. BOTÓN SCROLL TO TOP
    // ==========================================================================
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    if (scrollTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 400) {
                scrollTopBtn.classList.add('show');
            } else {
                scrollTopBtn.classList.remove('show');
            }
        }, { passive: true });

        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
});