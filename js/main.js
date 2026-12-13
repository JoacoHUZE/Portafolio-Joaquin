/* ==========================================================================
   Portfolio Minimalista — Lógica compartida
   Cabecera, menú móvil, tema claro/oscuro, canvas de constelación, barra
   de progreso, scroll reveal, contadores animados, spotlight y contacto.
   ========================================================================== */

(() => {
  const cfg = window.PORTFOLIO_CONFIG || {};
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Tema claro / oscuro ---------- */
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  function currentTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  /* ---------- 2. Cabecera y Pie de página dinámicos ---------- */
  const navItems = [
    { href: "index.html", label: "Inicio" },
    { href: "sobre-mi.html", label: "Sobre mí" },
    { href: "habilidades.html", label: "Qué sé hacer" },
    { href: "proyectos.html", label: "Proyectos" },
    { href: "valores.html", label: "Qué defiendo" },
    { href: "contacto.html", label: "Contacto", cta: true }
  ];

  const path = window.location.pathname.split("/").pop() || "index.html";

  const headerMount = document.getElementById("site-header");
  if (headerMount) {
    const brand = cfg.brandName || "TuNombre";
    const suffix = cfg.brandSuffix ? `<span class="dot">.</span>${cfg.brandSuffix}` : `<span class="dot">.</span>`;

    const linksHtml = navItems
      .map((item) => {
        const isActive = path === item.href || (path === "" && item.href === "index.html");
        const classes = item.cta ? 'class="nav-cta"' : "";
        const aria = isActive ? 'aria-current="page"' : "";
        return `<li><a href="${item.href}" ${classes} ${aria}>${item.label}</a></li>`;
      })
      .join("");

    headerMount.className = "site-header";
    headerMount.innerHTML = `
      <div class="wrap nav-bar">
        <a class="logo" href="index.html" aria-label="Inicio">${brand}${suffix}</a>
        <div class="nav-right">
          <nav aria-label="Navegación principal">
            <ul class="menu" id="main-menu">${linksHtml}</ul>
          </nav>
          <button class="theme-btn" id="theme-toggle" type="button" aria-label="Cambiar tema" title="Cambiar tema claro/oscuro">
            <span id="theme-icon" aria-hidden="true"></span>
          </button>
          <button class="burger" id="burger-btn" type="button" aria-expanded="false" aria-controls="main-menu">
            Menú
          </button>
        </div>
      </div>
    `;

    // Icono del tema
    const themeIcon = document.getElementById("theme-icon");
    const themeToggle = document.getElementById("theme-toggle");
    const renderThemeIcon = () => {
      const dark = currentTheme() === "dark";
      themeIcon.innerHTML = dark
        ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
        : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    };
    renderThemeIcon();

    themeToggle.addEventListener("click", () => {
      const next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("portfolio-theme", next);
      renderThemeIcon();
    });

    // Menú hamburguesa móvil
    const burger = document.getElementById("burger-btn");
    const menu = document.getElementById("main-menu");
    const closeMenu = () => {
      menu.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    };

    burger.addEventListener("click", () => {
      const open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
    });

    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  const footerMount = document.getElementById("site-footer");
  if (footerMount) {
    const year = new Date().getFullYear();
    const owner = cfg.ownerName || "[Tu Nombre]";
    const role = cfg.roleShort || "[Tu Especialidad]";
    const ghLink = cfg.githubUrl
      ? ` · <a href="${cfg.githubUrl}" target="_blank" rel="noopener noreferrer">GitHub</a>`
      : " · GitHub";
    footerMount.innerHTML = `<div class="wrap">© ${year} ${owner} · ${role}${ghLink}</div>`;
  }

  /* ---------- 3. Barra de progreso de scroll ---------- */
  const progressBar = document.querySelector(".scroll-progress");
  if (progressBar) {
    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
  }

  /* ---------- 4. Scroll Reveal (.rv) ---------- */
  const revealEls = document.querySelectorAll(".rv");
  if (revealEls.length) {
    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("in"));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      revealEls.forEach((el) => io.observe(el));
    }
  }

  /* ---------- 5. Contadores animados ([data-count]) ---------- */
  const countEls = document.querySelectorAll("[data-count]");
  if (countEls.length) {
    const animateCount = (el) => {
      const raw = el.getAttribute("data-count");
      if (raw === "" || raw === null || Number.isNaN(Number(raw))) return;
      const target = Number(raw);
      if (target === 0 || reducedMotion) {
        el.textContent = String(target);
        return;
      }
      const duration = 900;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    if ("IntersectionObserver" in window) {
      const cio = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCount(entry.target);
              cio.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      countEls.forEach((el) => cio.observe(el));
    } else {
      countEls.forEach(animateCount);
    }
  }

  /* ---------- 6. Efecto spotlight al pasar el ratón ---------- */
  document.querySelectorAll(".card.lk, .pj-feature").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      el.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  /* ---------- 7. Botón condicional de CV & Enlaces de contacto ---------- */
  const cvButtons = document.querySelectorAll("[data-cv-btn]");
  if (cvButtons.length && cfg.cvPath) {
    fetch(cfg.cvPath, { method: "HEAD" })
      .then((res) => {
        if (res.ok) {
          cvButtons.forEach((btn) => {
            btn.href = cfg.cvPath;
            btn.hidden = false;
          });
        }
      })
      .catch(() => {
        // Si el archivo no existe o se abre por file://, permanece oculto
      });
  }

  // Rellenar tarjetas de contacto si existen en contacto.html
  const emailSlot = document.getElementById("contact-email-card");
  if (emailSlot) {
    const val = emailSlot.querySelector(".v");
    if (cfg.email) {
      emailSlot.href = `mailto:${cfg.email}`;
      val.textContent = cfg.email;
    } else {
      val.textContent = "[Pendiente de añadir tu correo]";
    }
  }

  const ghSlot = document.getElementById("contact-github-card");
  if (ghSlot) {
    const val = ghSlot.querySelector(".v");
    if (cfg.githubUrl) {
      ghSlot.href = cfg.githubUrl;
      val.textContent = cfg.githubUser || cfg.githubUrl;
    } else {
      val.textContent = "[Pendiente de añadir tu perfil de GitHub]";
    }
  }

  const liSlot = document.getElementById("contact-linkedin-card");
  if (liSlot) {
    if (cfg.linkedinUrl) {
      liSlot.href = cfg.linkedinUrl;
      liSlot.querySelector(".v").textContent = "Ver perfil de LinkedIn";
      liSlot.hidden = false;
    }
  }

  const phoneSlot = document.getElementById("contact-phone-card");
  if (phoneSlot) {
    if (cfg.phone) {
      phoneSlot.href = `tel:${cfg.phone.replace(/\s+/g, "")}`;
      phoneSlot.querySelector(".v").textContent = cfg.phone;
      phoneSlot.hidden = false;
    }
  }

  // Formulario de contacto
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = new FormData(contactForm);

      if (cfg.formEndpoint) {
        formStatus.textContent = "Enviando mensaje…";
        try {
          const res = await fetch(cfg.formEndpoint, {
            method: "POST",
            body: data,
            headers: { Accept: "application/json" }
          });
          if (res.ok) {
            formStatus.textContent = "Mensaje enviado correctamente. ¡Gracias por escribir!";
            contactForm.reset();
            return;
          }
          formStatus.textContent = "No se pudo enviar automáticamente. Revisa tu configuración del formulario.";
        } catch {
          formStatus.textContent = "Error de red al enviar el formulario.";
        }
      } else if (cfg.email) {
        const subject = encodeURIComponent(data.get("subject") || "Contacto desde Portfolio");
        const body = encodeURIComponent(
          `Nombre: ${data.get("name") || ""}\nCorreo: ${data.get("email") || ""}\n\n${data.get("message") || ""}`
        );
        window.location.href = `mailto:${cfg.email}?subject=${subject}&body=${body}`;
        formStatus.textContent = "Abriendo tu aplicación de correo…";
      } else {
        formStatus.textContent =
          "Formulario en modo plantilla: añade tu correo o endpoint en js/config.js para activarlo.";
      }
    });
  }

  /* ---------- 8. Canvas de nodos / constelación (#bg) ---------- */
  const canvas = document.getElementById("bg");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const MAX_NODES = 70;
    const LINK_DIST = 140;
    let width = 0;
    let height = 0;
    let nodes = [];

    const initNodes = () => {
      const count = Math.min(MAX_NODES, Math.max(24, Math.floor((width * height) / 22000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initNodes();
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const rgb = getComputedStyle(root).getPropertyValue("--canvas").trim() || "68, 108, 134";

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (!reducedMotion) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < 0 || a.x > width) a.vx *= -1;
          if (a.y < 0 || a.y > height) a.vy *= -1;
        }

        ctx.fillStyle = `rgba(${rgb}, 0.55)`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 1.8, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < LINK_DIST) {
            const alpha = (1 - dist / LINK_DIST) * 0.25;
            ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      if (!reducedMotion) {
        requestAnimationFrame(drawFrame);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    drawFrame();
  }
})();
