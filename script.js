document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.querySelector(".menu-toggle");
  const mainNav = document.querySelector(".main-nav");
  const navLinks = document.querySelectorAll(".main-nav a");
  const cartPanel = document.querySelector(".cart-panel");
  const cartOverlay = document.querySelector(".cart-overlay");
  const cartButton = document.querySelector(".cart-button");
  const cartClose = document.querySelector(".cart-close");
  const cartCount = document.querySelector(".cart-count");
  const cartItems = document.querySelector(".cart-items");
  const cartTotal = document.querySelector("#cart-total");
  const toast = document.querySelector(".toast");
  const cart = [];
  let toastTimer;

  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  };

  menuToggle.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  const openCart = () => {
    cartPanel.classList.add("open");
    cartOverlay.classList.add("open");
    cartPanel.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  };
  const closeCart = () => {
    cartPanel.classList.remove("open");
    cartOverlay.classList.remove("open");
    cartPanel.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  };
  cartButton.addEventListener("click", openCart);
  cartClose.addEventListener("click", closeCart);
  cartOverlay.addEventListener("click", closeCart);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeCart();
  });

  const renderCart = () => {
    const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    cartCount.textContent = totalQuantity;
    cartTotal.textContent = `₱${total.toLocaleString()}`;
    if (!cart.length) {
      cartItems.innerHTML = '<p class="cart-empty">No services added yet.</p>';
      return;
    }
    cartItems.innerHTML = cart.map((item, index) => `
      <div class="cart-item">
        <strong>${item.name}</strong>
        <span>${item.quantity} × ₱${item.price.toLocaleString()}</span>
        <button type="button" data-remove="${index}" aria-label="Remove ${item.name}">Remove</button>
      </div>
    `).join("");
  };

  document.querySelectorAll(".quantity-control").forEach((control) => {
    const quantity = control.querySelector(".quantity");
    control.querySelector(".quantity-minus").addEventListener("click", () => {
      quantity.textContent = Math.max(1, Number(quantity.textContent) - 1);
    });
    control.querySelector(".quantity-plus").addEventListener("click", () => {
      quantity.textContent = Math.min(10, Number(quantity.textContent) + 1);
    });
  });

  document.querySelectorAll(".add-button").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".service-card");
      const quantity = Number(card.querySelector(".quantity").textContent);
      const name = button.dataset.service;
      const price = Number(button.dataset.price);
      const existing = cart.find((item) => item.name === name);
      if (existing) existing.quantity += quantity;
      else cart.push({ name, price, quantity });
      renderCart();
      showToast(`${quantity} × ${name} added`);
    });
  });

  cartItems.addEventListener("click", (event) => {
    const removeButton = event.target.closest("[data-remove]");
    if (!removeButton) return;
    cart.splice(Number(removeButton.dataset.remove), 1);
    renderCart();
  });

  document.querySelector(".cart-checkout").addEventListener("click", () => {
    closeCart();
    document.querySelector("#contact").scrollIntoView({ behavior: "smooth" });
  });

  const searchInput = document.querySelector("#service-search");
  const filterButtons = document.querySelectorAll(".filter-button");
  const serviceCards = document.querySelectorAll(".service-card");
  const emptyMessage = document.querySelector(".empty-message");
  let activeFilter = "all";

  const filterServices = () => {
    const search = searchInput.value.trim().toLowerCase();
    let visibleCount = 0;
    serviceCards.forEach((card) => {
      const categoryMatch = activeFilter === "all" || card.dataset.category === activeFilter;
      const searchMatch = card.dataset.name.includes(search);
      const visible = categoryMatch && searchMatch;
      card.classList.toggle("hidden", !visible);
      if (visible) visibleCount += 1;
    });
    emptyMessage.hidden = visibleCount !== 0;
  };

  searchInput.addEventListener("input", filterServices);
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      filterButtons.forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      filterServices();
    });
  });

  const carouselTrack = document.querySelector(".carousel-track");
  const carouselSlides = document.querySelectorAll(".carousel-slide");
  let carouselIndex = 0;
  const moveCarousel = () => {
    const slideWidth = carouselSlides[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(carouselTrack).gap) || 0;
    carouselTrack.style.transform = `translateX(-${carouselIndex * (slideWidth + gap)}px)`;
  };
  document.querySelector(".carousel-next").addEventListener("click", () => {
    carouselIndex = (carouselIndex + 1) % carouselSlides.length;
    moveCarousel();
  });
  document.querySelector(".carousel-prev").addEventListener("click", () => {
    carouselIndex = (carouselIndex - 1 + carouselSlides.length) % carouselSlides.length;
    moveCarousel();
  });
  window.addEventListener("resize", moveCarousel);

  const testimonials = [
    {
      text: "“The most consistent cut I've had. They take the time to understand what I want and never rush the details.”",
      name: "Miguel R.",
      meta: "Local guide · 3 years as a client"
    },
    {
      text: "“Calm atmosphere, thoughtful advice, and an excellent beard shape. It feels like a proper barbershop again.”",
      name: "Andre L.",
      meta: "Verified client · 8 visits"
    },
    {
      text: "“The Cut + Beard Ritual is worth every minute. I left feeling polished without looking overdone.”",
      name: "Paolo S.",
      meta: "Verified client · 2 visits"
    }
  ];
  const testimonialText = document.querySelector("#testimonial-text");
  const testimonialName = document.querySelector("#testimonial-name");
  const testimonialMeta = document.querySelector("#testimonial-meta");
  document.querySelectorAll(".testimonial-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      const item = testimonials[Number(dot.dataset.index)];
      testimonialText.textContent = item.text;
      testimonialName.textContent = item.name;
      testimonialMeta.textContent = item.meta;
      document.querySelectorAll(".testimonial-dot").forEach((button) => button.classList.remove("active"));
      dot.classList.add("active");
    });
  });

  const submitForm = (form, successMessage) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const status = form.querySelector(".form-status");
      status.textContent = successMessage;
      form.reset();
      showToast(successMessage);
    });
  };
  submitForm(document.querySelector("#feedback-form"), "Thank you — your feedback has been recorded.");
  submitForm(document.querySelector("#inquiry-form"), "Request sent — we'll contact you shortly.");

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

  const sections = document.querySelectorAll("main section[id]");
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: "-40% 0px -55%" });
  sections.forEach((section) => sectionObserver.observe(section));

  document.querySelector("#year").textContent = new Date().getFullYear();
  renderCart();
});
