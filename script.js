const SCENARIOS = {
  "after-hours": {
    before: [
      ["7:14 PM", "A homeowner submits your website quote form after work."],
      ["7:15 PM", "No confirmation arrives. The email sits unread until morning."],
      ["7:22 PM", "They message the next business on Google Maps that replies right away."]
    ],
    beforeOutcome: "Result: Paid traffic and a ready-to-book job go to a competitor.",
    after: [
      ["7:14 PM", "A homeowner submits your website quote form after work."],
      ["7:15 PM", "They receive a polite confirmation with next steps and your morning window."],
      ["8:00 AM", "Your team opens one clean summary with phone, job details, and priority."]
    ],
    afterOutcome: "Result: Customer feels looked after and waits for your morning call."
  },
  "cold-quotes": {
    before: [
      ["Day 1", "You send a detailed estimate by email and move on to the next job."],
      ["Day 4", "The customer gets busy and forgets to reply."],
      ["Day 14", "Nobody on your team remembers to check back in. The quote goes cold."]
    ],
    beforeOutcome: "Result: Hours spent quoting turn into silent lost revenue.",
    after: [
      ["Day 1", "You mark the quote sent in your existing sheet or inbox."],
      ["Day 3", "A short, polite check-in goes out automatically if they have not replied."],
      ["Day 4", "Customer replies to confirm, and automatic reminders stop immediately."]
    ],
    afterOutcome: "Result: More signed quotes without extra admin chasing."
  },
  reviews: {
    before: [
      ["Monday", "A 3-star Google review mentions a small scheduling mix-up."],
      ["Week 2", "Nobody notices because checking Google Business Profile is manual."],
      ["Month 1", "New prospects see an unanswered complaint right at the top of your listing."]
    ],
    beforeOutcome: "Result: High-intent searchers hesitate before calling.",
    after: [
      ["Monday", "Within an hour, you get an alert with a calm, specific reply draft."],
      ["Monday", "You review the wording, tweak one line if needed, and approve."],
      ["Monday", "Future customers see a responsive, trustworthy business owner."]
    ],
    afterOutcome: "Result: Every review gets a human-approved reply in under two minutes."
  }
};

const CURRENCIES = {
  USD: { symbol: "$", locale: "en-US" },
  GBP: { symbol: "\u00a3", locale: "en-GB" },
  EUR: { symbol: "\u20ac", locale: "en-IE" },
  AUD: { symbol: "A$", locale: "en-AU" }
};

function renderScenario(key) {
  const data = SCENARIOS[key];
  if (!data) return;

  const beforeList = document.getElementById("beforeTimeline");
  const afterList = document.getElementById("afterTimeline");
  const beforeOutcome = document.getElementById("beforeOutcome");
  const afterOutcome = document.getElementById("afterOutcome");

  beforeList.innerHTML = data.before
    .map(
      ([time, text]) =>
        `<li><span class="timeline-time">${time}</span><span>${text}</span></li>`
    )
    .join("");

  afterList.innerHTML = data.after
    .map(
      ([time, text]) =>
        `<li><span class="timeline-time">${time}</span><span>${text}</span></li>`
    )
    .join("");

  beforeOutcome.textContent = data.beforeOutcome;
  afterOutcome.textContent = data.afterOutcome;
}

function setupTabs() {
  const tabs = document.querySelectorAll(".tab-item");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      renderScenario(tab.dataset.scenario);
    });
  });
  renderScenario("after-hours");
}

function setupEstimator() {
  const currencySelect = document.getElementById("currencySelect");
  const missedInput = document.getElementById("missedInput");
  const jobValueInput = document.getElementById("jobValueInput");
  const missedValue = document.getElementById("missedValue");
  const jobValueOutput = document.getElementById("jobValueOutput");
  const monthlyLoss = document.getElementById("monthlyLoss");
  const weeklySummary = document.getElementById("weeklySummary");

  function formatMoney(amount, currencyCode) {
    const cfg = CURRENCIES[currencyCode] || CURRENCIES.USD;
    const rounded = Math.round(amount / 10) * 10;
    return `${cfg.symbol}${rounded.toLocaleString(cfg.locale)}`;
  }

  function update() {
    const missed = Number(missedInput.value);
    const jobVal = Number(jobValueInput.value);
    const currency = currencySelect.value;

    // Conservative 30% booking rate across 4.33 weeks/month
    const monthly = missed * 4.33 * jobVal * 0.3;

    missedValue.textContent = String(missed);
    weeklySummary.textContent = String(missed);
    jobValueOutput.textContent = formatMoney(jobVal, currency);
    monthlyLoss.textContent = formatMoney(monthly, currency);
  }

  currencySelect.addEventListener("change", update);
  missedInput.addEventListener("input", update);
  jobValueInput.addEventListener("input", update);
  update();
}

function setupHeaderScroll() {
  const header = document.getElementById("siteHeader");
  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

const GOOGLE_FORM_ACTION =
  "https://docs.google.com/forms/d/e/1FAIpQLSc8TrH0yEgUEUDTlGTm4K3kJIyh0bsIk7gVJvpoEmULbT5A9Q/formResponse";

const GOOGLE_FORM_FIELDS = {
  name: "entry.291389334",
  website: "entry.1646253013",
  email: "entry.646049784",
  leak: "entry.2025054255"
};

function setupAuditForm() {
  const form = document.getElementById("auditForm");
  const submitBtn = document.getElementById("submitAuditBtn");
  const statusEl = document.getElementById("formStatus");
  const copyBtn = document.getElementById("copyRequestBtn");
  let lastBody = "";

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    // Silently ignore automated bot fills on hidden honeypot field
    const honeypot = document.getElementById("companyFax");
    if (honeypot && honeypot.value.trim() !== "") {
      statusEl.textContent = "Received. I will email your 3-minute walkthrough within 48 business hours.";
      form.reset();
      return;
    }

    const name = document.getElementById("ownerName").value.trim();
    const url = document.getElementById("businessUrl").value.trim();
    const email = document.getElementById("ownerEmail").value.trim();
    const leak = document.getElementById("mainLeak").value;

    if (!name || !url || !email) {
      statusEl.textContent = "Please fill in your name, business website, and work email.";
      return;
    }

    lastBody = [
      `Name: ${name}`,
      `Website: ${url}`,
      `Reply email: ${email}`,
      `Main headache: ${leak}`
    ].join("\n");

    const payload = new URLSearchParams();
    payload.append(GOOGLE_FORM_FIELDS.name, name);
    payload.append(GOOGLE_FORM_FIELDS.website, url);
    payload.append(GOOGLE_FORM_FIELDS.email, email);
    payload.append(GOOGLE_FORM_FIELDS.leak, leak);

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";

    try {
      // Google Forms does not send CORS headers, so no-cors submits cleanly without browser errors
      await fetch(GOOGLE_FORM_ACTION, {
        method: "POST",
        mode: "no-cors",
        body: payload
      });
      statusEl.textContent =
        "Received. I will email your private 3-minute walkthrough within 48 business hours.";
      copyBtn.hidden = true;
      form.reset();
    } catch {
      statusEl.textContent =
        "Could not reach the form right now. Copy your details below and email jognokath@gmail.com.";
      copyBtn.hidden = false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Send my audit request";
    }
  });

  copyBtn.addEventListener("click", async () => {
    if (!lastBody) return;
    try {
      await navigator.clipboard.writeText(lastBody);
      copyBtn.textContent = "Copied to clipboard";
    } catch {
      copyBtn.textContent = "Send directly to jognokath@gmail.com";
    }
  });
}

setupTabs();
setupEstimator();
setupHeaderScroll();
setupAuditForm();
