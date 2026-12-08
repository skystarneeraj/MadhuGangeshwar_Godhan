(() => {
  const UPI_ID = "saart81262448@barodampay";
  // Exact signed payload from the Bank of Baroda merchant QR. UPI apps reject unsigned
  // links to merchant VPAs, and editing any field (e.g. adding am=) breaks the signature.
  const UPI_LINK = "upi://pay?pa=saart81262448@barodampay&pn=SAARTHI%20FAUNDATION%20TRUST&mc=&tn=Verified%20Merchant&am=&cu=INR&url=&mode=02&orgid=159012&mid=&msid=&mtid=&sign=MEYCIQCvle7COpFXG5HjEW+871Y4Cxx0ohAAAhxGtAV+HD2mVgIhAM+O9VgJX9tXISK5kuTAxzXzqBsUao2kb11q1RMbOCfQ";
  const WHATSAPP = "919557000381";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Toast
  const toast = $("#toast");
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-show"), 2600);
  }

  // Header shadow + mobile menu
  const header = $("#header");
  const burger = $("#burger");
  const nav = $("#nav");
  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  burger.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  $$("a", nav).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  window.addEventListener("scroll", () => header.classList.toggle("is-scrolled", scrollY > 10), { passive: true });

  // Active nav link
  const links = $$('.nav a:not(.btn)');
  const sections = links.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => navObserver.observe(s));

  // Reveal on scroll
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); revealObserver.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  $$(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
    revealObserver.observe(el);
  });

  // Donation builder
  const form = $("#donorForm");
  const custom = $("#customAmount");
  const payBtn = $("#upiPay");
  const payAmt = $("#payAmt");
  const receipt = $("#receiptLink");
  const fmt = (n) => "₹" + Number(n).toLocaleString("en-IN");

  function currentAmount() {
    const c = parseInt(custom.value, 10);
    if (c > 0) return c;
    const r = $('input[name="amount"]:checked', form);
    return r ? parseInt(r.value, 10) : 0;
  }
  function currentPurpose() {
    return $('input[name="purpose"]:checked', form).value;
  }
  function updatePay() {
    const amt = currentAmount();
    const purpose = currentPurpose();
    payBtn.href = UPI_LINK;
    payAmt.textContent = amt > 0 ? fmt(amt) : "";
    receipt.href = `https://wa.me/${WHATSAPP}?text=` + encodeURIComponent(
      `Jai Gau Mata 🙏\nI have donated ${amt > 0 ? fmt(amt) : ""} for ${purpose} to Madhu Gangeshwar Gaudham. Sharing the payment screenshot.`
    );
  }
  form.addEventListener("change", (e) => {
    if (e.target.name === "amount") custom.value = "";
    updatePay();
  });
  custom.addEventListener("input", () => {
    if (custom.value) $$('input[name="amount"]', form).forEach((r) => (r.checked = false));
    updatePay();
  });
  payBtn.addEventListener("click", (e) => {
    if (currentAmount() <= 0) { e.preventDefault(); custom.focus(); showToast("Please choose an amount"); return; }
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (!isMobile) {
      e.preventDefault();
      $(".qrcard").scrollIntoView({ behavior: "smooth", block: "center" });
      showToast(`Scan the QR with any UPI app and enter ${fmt(currentAmount())}`);
      return;
    }
    showToast(`Enter ${fmt(currentAmount())} in your UPI app to complete the donation`);
  });
  updatePay();

  // Seva card shortcuts -> preselect in donate form
  $$(".card__link").forEach((btn) => btn.addEventListener("click", () => {
    const p = $(`input[name="purpose"][value="${btn.dataset.purpose}"]`, form);
    const a = $(`input[name="amount"][value="${btn.dataset.amount}"]`, form);
    if (p) p.checked = true;
    if (a) { a.checked = true; custom.value = ""; }
    updatePay();
    $("#donate").scrollIntoView({ behavior: "smooth" });
  }));

  // Copy UPI ID
  $("#copyUpi").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID);
    } catch {
      const t = document.createElement("textarea");
      t.value = UPI_ID; document.body.appendChild(t); t.select();
      document.execCommand("copy"); t.remove();
    }
    showToast("UPI ID copied ✓");
  });

  // Volunteer form -> WhatsApp
  $("#volunteerForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target.elements;
    const err = $("#vError");
    const name = f.name.value.trim();
    const phone = f.phone.value.trim();
    [f.name, f.phone].forEach((i) => i.classList.remove("is-invalid"));
    if (!name) { f.name.classList.add("is-invalid"); err.textContent = "Please enter your name."; f.name.focus(); return; }
    if (!/^[+\d][\d\s-]{7,}$/.test(phone)) { f.phone.classList.add("is-invalid"); err.textContent = "Please enter a valid phone number."; f.phone.focus(); return; }
    err.textContent = "";
    const msg = [
      "Jai Gau Mata 🙏 I would like to volunteer at Madhu Gangeshwar Gaudham.",
      `Name: ${name}`,
      `Phone: ${phone}`,
      f.city.value.trim() && `City: ${f.city.value.trim()}`,
      `Interest: ${f.interest.value}`,
      f.message.value.trim() && `Message: ${f.message.value.trim()}`,
    ].filter(Boolean).join("\n");
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });

  // Lightbox
  const lb = $("#lightbox");
  const lbImg = $("img", lb);
  const lbCap = $("figcaption", lb);
  let lastFocus;
  $$(".g-item[data-full]").forEach((item) => item.addEventListener("click", () => {
    lastFocus = item;
    lbImg.src = item.dataset.full;
    lbImg.alt = item.dataset.caption;
    lbCap.textContent = item.dataset.caption;
    lb.hidden = false;
    $(".lightbox__close", lb).focus();
  }));
  const closeLb = () => { lb.hidden = true; lastFocus && lastFocus.focus(); };
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.closest(".lightbox__close")) closeLb(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !lb.hidden) closeLb(); });

  // Hide mobile donate bar while the donate section is on screen
  const mbar = $("#mbar");
  new IntersectionObserver(([en]) => mbar.classList.toggle("is-hidden", en.isIntersecting), { threshold: 0.2 })
    .observe($("#donate"));

  $("#year").textContent = new Date().getFullYear();
})();
