// File JavaScript utama untuk interaktivitas Personal Portfolio

// ==========================================
// 1. Validasi Formulir Pesan & Pembuka WhatsApp
// ==========================================

// Nomor WhatsApp tujuan pengiriman pesan
// Format: kode negara + nomor tanpa tanda +, spasi, atau strip
const NOMOR_WHATSAPP = "6289690855947";

// Mengambil elemen formulir dan elemen status dari HTML
const pesanForm = document.getElementById("pesanForm");
const formStatus = document.getElementById("formStatus");

if (pesanForm) {
  pesanForm.addEventListener("submit", function (event) {
    // Mencegah halaman melakukan reload saat tombol Kirim ditekan
    event.preventDefault();

    // Mengambil nilai input dan menghapus spasi berlebih di awal/akhir
    const nama = document.getElementById("namaPengirim").value.trim();
    const judul = document.getElementById("judulPesan").value.trim();
    const isi = document.getElementById("isiPesan").value.trim();

    // Validasi: pastikan seluruh kolom wajib diisi
    if (!nama || !judul || !isi) {
      formStatus.textContent = "Harap lengkapi Nama Pengirim, Judul Pesan, dan Isi Pesan.";
      formStatus.className = "form-status error";
      return;
    }

    // Menyusun teks pesan yang rapi untuk dikirim ke WhatsApp
    const teksPesan =
      "Halo, saya " + nama + ".\n" +
      "Judul: " + judul + "\n\n" +
      "Pesan:\n" + isi;

    // Mengkodekan teks agar aman digunakan sebagai parameter URL
    const pesanTerenkode = encodeURIComponent(teksPesan);

    // Membentuk tautan WhatsApp
    const urlWhatsApp = "https://wa.me/" + NOMOR_WHATSAPP + "?text=" + pesanTerenkode;

    // Menampilkan pemberitahuan kepada pengunjung
    formStatus.textContent =
      "Membuka WhatsApp... Pesan baru benar-benar terkirim setelah Anda menekan tombol kirim di aplikasi WhatsApp.";
    formStatus.className = "form-status success";

    // Membuka tautan WhatsApp di tab baru
    window.open(urlWhatsApp, "_blank", "noopener,noreferrer");
  });
}

// ==========================================
// 2. Pengaturan Preferensi Gerakan & Perangkat
// ==========================================

// Memeriksa apakah pengguna mengaktifkan "kurangi gerakan" (prefers-reduced-motion)
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Memeriksa apakah perangkat mendukung kursor hover (desktop/laptop)
const supportsHover = window.matchMedia("(hover: hover)").matches;

// ==========================================
// 3. Animasi Latar Navbar dengan Canvas
// ==========================================

const navbar = document.querySelector(".navbar");
const navbarCanvas = document.getElementById("navbarCanvas");

if (navbar && navbarCanvas && navbarCanvas.getContext) {
  const ctx = navbarCanvas.getContext("2d");
  let particles = [];
  let canvasWidth = 0;
  let canvasHeight = 0;
  let animFrameId = null;

  // Membuat titik-titik sesuai ukuran layar (15 di ponsel, 30 di desktop)
  function createParticles() {
    const count = window.innerWidth <= 600 ? 15 : 30;
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvasWidth,
        y: Math.random() * canvasHeight,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        radius: 1.5 + Math.random() * 1.2
      });
    }
  }

  // Menyesuaikan ukuran canvas dengan navbar dan devicePixelRatio agar tajam
  function resizeNavbarCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvasWidth = navbar.clientWidth;
    canvasHeight = navbar.clientHeight;
    navbarCanvas.width = canvasWidth * dpr;
    navbarCanvas.height = canvasHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createParticles();
    drawNavbarFrame();
  }

  // Menggambar satu frame titik dan garis jaringan
  function drawNavbarFrame() {
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    const maxDistance = 110;

    for (let i = 0; i < particles.length; i++) {
      const p1 = particles[i];

      // Menggambar titik kecil berwarna biru langit transparan senada tema
      ctx.beginPath();
      ctx.arc(p1.x, p1.y, p1.radius, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(56, 189, 248, 0.45)";
      ctx.fill();

      // Menghubungkan dua titik yang berdekatan dengan garis tipis yang memudar
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const dist = Math.hypot(dx, dy);

        if (dist < maxDistance) {
          const alpha = (1 - dist / maxDistance) * 0.35;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = "rgba(56, 189, 248, " + alpha.toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
  }

  // Memperbarui posisi titik tiap frame
  function animateNavbar() {
    if (document.hidden || prefersReducedMotion) {
      return;
    }

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      // Memantul lembut saat menyentuh tepi navbar
      if (p.x < 0 || p.x > canvasWidth) p.vx *= -1;
      if (p.y < 0 || p.y > canvasHeight) p.vy *= -1;
    }

    drawNavbarFrame();
    animFrameId = requestAnimationFrame(animateNavbar);
  }

  resizeNavbarCanvas();

  if (!prefersReducedMotion) {
    animFrameId = requestAnimationFrame(animateNavbar);

    // Hentikan animasi saat tab tidak aktif, jalankan lagi saat kembali aktif
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (animFrameId) {
          cancelAnimationFrame(animFrameId);
          animFrameId = null;
        }
      } else if (!animFrameId) {
        animFrameId = requestAnimationFrame(animateNavbar);
      }
    });
  }

  window.addEventListener("resize", resizeNavbarCanvas);
}

// ==========================================
// 4. Scroll Reveal untuk Setiap Section
// ==========================================

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const revealSections = document.querySelectorAll("main section");

  // Menambahkan class awal lewat JS agar konten tetap terlihat jika JS gagal dimuat
  revealSections.forEach(function (section) {
    section.classList.add("reveal-ready");
  });

  const sectionObserver = new IntersectionObserver(
    function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealSections.forEach(function (section) {
    sectionObserver.observe(section);
  });
}

// ==========================================
// 5. Entrance Animation Kartu Skills (.skill-card-wrap)
// ==========================================

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const skillWraps = document.querySelectorAll(".skill-card-wrap");

  skillWraps.forEach(function (wrap, index) {
    wrap.classList.add("skill-reveal");
    // Jeda bertahap 0.15 detik antarkartu
    wrap.style.transitionDelay = (index * 0.15).toFixed(2) + "s";
  });

  const skillObserver = new IntersectionObserver(
    function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          // Jalankan sekali saja per kartu
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  skillWraps.forEach(function (wrap) {
    skillObserver.observe(wrap);
  });
}

// ==========================================
// 6. Judul Muncul Per Kata (Word Reveal)
// ==========================================

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const animatedTitles = document.querySelectorAll(".home-text h1, .section-title");

  animatedTitles.forEach(function (title) {
    const fullText = title.textContent.trim();
    const words = fullText.split(/\s+/);

    // Menyimpan teks lengkap pada aria-label agar pembaca layar tetap membaca utuh
    title.setAttribute("aria-label", fullText);
    title.textContent = "";

    words.forEach(function (word, index) {
      const span = document.createElement("span");
      span.className = "word-reveal";
      span.setAttribute("aria-hidden", "true");
      span.textContent = word;
      // Jeda bertahap 0.08 detik antar-kata
      span.style.transitionDelay = (index * 0.08).toFixed(2) + "s";
      title.appendChild(span);

      if (index < words.length - 1) {
        title.appendChild(document.createTextNode(" "));
      }
    });
  });

  const titleObserver = new IntersectionObserver(
    function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  animatedTitles.forEach(function (title) {
    titleObserver.observe(title);
  });
}

// ==========================================
// 7. Elemen Masuk Satu Per Satu (Stagger About & Contact)
// ==========================================

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const staggerGroups = [
    ".about-list",
    ".contact-list",
    ".social-buttons"
  ];

  const groupContainers = document.querySelectorAll(staggerGroups.join(", "));

  groupContainers.forEach(function (container) {
    const items = container.querySelectorAll("li, .social-link");

    items.forEach(function (item, index) {
      item.classList.add("stagger-item");
      // Jeda 0.12 detik antar-elemen dalam satu kelompok
      item.style.transitionDelay = (index * 0.12).toFixed(2) + "s";

      // Hapus transitionDelay setelah selesai agar hover/active langsung responsif
      item.addEventListener(
        "transitionend",
        function () {
          item.style.transitionDelay = "";
        },
        { once: true }
      );
    });
  });

  const staggerObserver = new IntersectionObserver(
    function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const items = entry.target.querySelectorAll(".stagger-item");
          items.forEach(function (item) {
            item.classList.add("is-visible");
          });
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  groupContainers.forEach(function (container) {
    staggerObserver.observe(container);
  });
}

// ==========================================
// 8. Latar Belakang Berubah Halus Saat Scroll
// ==========================================

(function () {
  // Palet warna biru-indigo lembut (format RGB) untuk setiap section
  const sectionColors = [
    { id: "home", rgb: [234, 242, 255] },    // #EAF2FF
    { id: "about", rgb: [227, 236, 255] },   // #E3ECFF
    { id: "skills", rgb: [221, 230, 255] },  // #DDE6FF
    { id: "contact", rgb: [228, 230, 255] }, // #E4E6FF
    { id: "pesan", rgb: [234, 231, 255] }    // #EAE7FF
  ];

  let bgTicking = false;

  function updateBackgroundColor() {
    bgTicking = false;

    // Titik acuan di sepertiga atas layar agar transisi terasa natural saat menggulir
    const scrollPos = window.scrollY + window.innerHeight * 0.35;

    let currentIndex = 0;
    for (let i = 0; i < sectionColors.length; i++) {
      const el = document.getElementById(sectionColors[i].id);
      if (el && el.offsetTop <= scrollPos) {
        currentIndex = i;
      }
    }

    const nextIndex = Math.min(currentIndex + 1, sectionColors.length - 1);
    const currentEl = document.getElementById(sectionColors[currentIndex].id);
    const nextEl = document.getElementById(sectionColors[nextIndex].id);

    let r, g, b;
    if (currentIndex === nextIndex || !currentEl || !nextEl) {
      [r, g, b] = sectionColors[currentIndex].rgb;
    } else {
      // Rumus interpolasi linear (lerp):
      // t = (posisiScroll - atasSectionSekarang) / (atasSectionBerikutnya - atasSectionSekarang)
      // Nilai t dijaga di antara 0 dan 1, lalu tiap komponen RGB dihitung: awal + (akhir - awal) * t
      const startTop = currentEl.offsetTop;
      const endTop = nextEl.offsetTop;
      const range = Math.max(endTop - startTop, 1);
      const t = Math.min(Math.max((scrollPos - startTop) / range, 0), 1);

      const c1 = sectionColors[currentIndex].rgb;
      const c2 = sectionColors[nextIndex].rgb;

      r = Math.round(c1[0] + (c2[0] - c1[0]) * t);
      g = Math.round(c1[1] + (c2[1] - c1[1]) * t);
      b = Math.round(c1[2] + (c2[2] - c1[2]) * t);
    }

    document.body.style.backgroundColor = "rgb(" + r + ", " + g + ", " + b + ")";
  }

  // Atur warna awal saat halaman dibuka
  updateBackgroundColor();

  // Gunakan requestAnimationFrame agar perhitungan warna ringan saat scroll
  window.addEventListener("scroll", function () {
    if (!bgTicking) {
      bgTicking = true;
      requestAnimationFrame(updateBackgroundColor);
    }
  });
})();

// ==========================================
// 9. Spotlight Card pada Kartu Skills
// ==========================================

if (supportsHover && !prefersReducedMotion) {
  const skillCards = document.querySelectorAll(".skill-card");

  skillCards.forEach(function (card) {
    card.addEventListener("mousemove", function (event) {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      card.style.setProperty("--x", x + "px");
      card.style.setProperty("--y", y + "px");
    });
  });
}

// ==========================================
// 10. Magnetic Button pada Tombol Ajakan Home
// ==========================================

if (supportsHover && !prefersReducedMotion) {
  const magneticButtons = document.querySelectorAll(".home-actions .btn");
  const maxOffset = 12; // Pergeseran maksimal 12 piksel
  const activationRadius = 80; // Aktif saat kursor berjarak sekitar 80px dari tombol

  document.addEventListener("mousemove", function (event) {
    magneticButtons.forEach(function (btn) {
      const rect = btn.getBoundingClientRect();

      const dx = Math.max(rect.left - event.clientX, 0, event.clientX - rect.right);
      const dy = Math.max(rect.top - event.clientY, 0, event.clientY - rect.bottom);
      const distanceToEdge = Math.hypot(dx, dy);

      if (distanceToEdge <= activationRadius) {
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const halfRangeX = rect.width / 2 + activationRadius;
        const halfRangeY = rect.height / 2 + activationRadius;

        const moveX = ((event.clientX - centerX) / halfRangeX) * maxOffset;
        const moveY = ((event.clientY - centerY) / halfRangeY) * maxOffset;

        btn.style.transform = "translate(" + moveX.toFixed(1) + "px, " + moveY.toFixed(1) + "px)";
      } else {
        btn.style.transform = "";
      }
    });
  });
}

// ==========================================
// 11. Tombol Back to Top (Kembali ke Atas)
// ==========================================

const backToTopBtn = document.getElementById("backToTop");

if (backToTopBtn) {
  window.addEventListener("scroll", function () {
    if (window.scrollY > 300) {
      backToTopBtn.classList.add("show");
    } else {
      backToTopBtn.classList.remove("show");
    }
  });

  backToTopBtn.addEventListener("click", function () {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth"
    });
  });
}
