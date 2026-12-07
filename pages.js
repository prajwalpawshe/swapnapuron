const menuButton = document.querySelector(".menu-btn");
const closeButton = document.querySelector(".close-btn");
const navigation = document.querySelector(".navlist");

if (menuButton && closeButton && navigation) {
    const setNavigationOpen = (isOpen) => {
        navigation.classList.toggle("active", isOpen);
        menuButton.setAttribute("aria-expanded", String(isOpen));
    };

    menuButton.addEventListener("click", () => setNavigationOpen(true));
    closeButton.addEventListener("click", () => setNavigationOpen(false));
    navigation.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setNavigationOpen(false));
    });
}

document.querySelectorAll("[data-amenity-filter]").forEach((filterButton) => {
    filterButton.addEventListener("click", () => {
        const selectedCategory = filterButton.dataset.amenityFilter;

        document.querySelectorAll("[data-amenity-filter]").forEach((button) => {
            button.setAttribute("aria-pressed", String(button === filterButton));
        });

        document.querySelectorAll("[data-amenity-card]").forEach((card) => {
            card.hidden = selectedCategory !== "all" && card.dataset.category !== selectedCategory;
        });
    });
});

document.querySelectorAll("[data-gallery-filter]").forEach((filterButton) => {
    filterButton.addEventListener("click", () => {
        const selectedCategory = filterButton.dataset.galleryFilter;

        document.querySelectorAll("[data-gallery-filter]").forEach((button) => {
            button.setAttribute("aria-pressed", String(button === filterButton));
        });

        document.querySelectorAll("[data-gallery-card]").forEach((card) => {
            card.hidden = selectedCategory !== "all" && card.dataset.category !== selectedCategory;
        });
    });
});

document.querySelectorAll(".plan-tabs [role='tab'], .tab-header [role='tab']").forEach((tab) => {
    tab.addEventListener("click", () => {
        const tablist = tab.closest("[role='tablist']");
        const isInnerPlan = tablist.classList.contains("plan-tabs");

        tablist.querySelectorAll("[role='tab']").forEach((item) => {
            const isSelected = item === tab;
            item.classList.toggle("active", isSelected);
            item.setAttribute("aria-selected", String(isSelected));
        });

        tablist.parentElement.querySelectorAll(isInnerPlan ? ".plan-panel" : ".tab-box").forEach((panel) => {
            const isSelected = panel.id === tab.getAttribute("aria-controls");
            if (isInnerPlan) {
                panel.hidden = !isSelected;
            } else {
                panel.classList.toggle("active", isSelected);
            }
        });
    });
});

document.querySelectorAll(".image-dialog").forEach((dialog) => {
    const preview = dialog.querySelector("img");
    const caption = dialog.querySelector("p");
    const closeButton = dialog.querySelector("[data-dialog-close]");

    document.querySelectorAll("[data-lightbox]").forEach((trigger) => {
        trigger.addEventListener("click", () => {
            const image = trigger.matches("img") ? trigger : trigger.querySelector("img");
            if (!image) return;

            preview.src = image.currentSrc || image.src;
            preview.alt = image.alt;
            caption.textContent = trigger.dataset.caption || image.alt;
            dialog.showModal();
        });
    });

    closeButton.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
    });
});

document.querySelectorAll("[data-email-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;

        const fields = new FormData(form);
        const body = Array.from(fields.entries())
            .map(([label, value]) => `${label}: ${value}`)
            .join("\n");
        const subject = encodeURIComponent(form.dataset.formSubject || "Swapnapuron enquiry");
        const message = encodeURIComponent(body);
        const status = form.querySelector(".form-status");

        status.textContent = "Opening your email app with this enquiry. This page does not send data to a server.";
        window.location.href = `mailto:sales@nkrealtors.com?subject=${subject}&body=${message}`;
    });
});

if (document.body.classList.contains("home-page")) {
    const progressBar = document.querySelector(".scroll-progress span");
    const heroImage = document.querySelector(".hero-bg");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const revealTargets = document.querySelectorAll(
        ".home-page main > section:not(.hero-section), .home-page .stat-item, .home-page .amenity-card, .home-page .project-img, .home-page .framework-card, .home-page .developer-card"
    );

    revealTargets.forEach((element, index) => {
        element.classList.add("scroll-reveal");
        element.style.setProperty("--reveal-delay", `${(index % 4) * 70}ms`);
    });

    if (reduceMotion || !("IntersectionObserver" in window)) {
        revealTargets.forEach((element) => element.classList.add("is-visible"));
    } else {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });

        revealTargets.forEach((element) => revealObserver.observe(element));
    }

    let updateScheduled = false;
    const updateScrollEffects = () => {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const progress = maxScroll > 0 ? Math.min(window.scrollY / maxScroll, 1) : 0;
        progressBar.style.transform = `scaleX(${progress})`;

        if (!reduceMotion && heroImage) {
            const offset = Math.min(window.scrollY * 0.06, 42);
            heroImage.style.setProperty("--hero-scroll-offset", `${offset}px`);
        }

        updateScheduled = false;
    };

    const scheduleScrollEffects = () => {
        if (updateScheduled) return;
        updateScheduled = true;
        window.requestAnimationFrame(updateScrollEffects);
    };

    window.addEventListener("scroll", scheduleScrollEffects, { passive: true });
    window.addEventListener("resize", scheduleScrollEffects);
    updateScrollEffects();
}
