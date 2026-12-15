const PAYSTACK_PUBLIC_KEY = "pk_live_c39beca9f9682fec72c5ce26a9cfebcbd70dbf6e";
const GOAL = 110000;

let donors = [
  { name: "Anonymous", amount: 250, time: "2 hours ago" },
  { name: "Sarah M.", amount: 100, time: "5 hours ago" },
  { name: "Anonymous", amount: 500, time: "1 day ago" },
  { name: "James K.", amount: 50, time: "1 day ago" },
  { name: "Anonymous", amount: 1000, time: "2 days ago" },
  { name: "Amina R.", amount: 75, time: "3 days ago" }
];

function updateProgress() {
  const total = donors.reduce((sum, d) => sum + d.amount, 0);
  const percent = Math.min((total / GOAL) * 100, 100);
  document.getElementById("progressFill").style.width = percent + "%";
  document.getElementById("raisedAmount").textContent = "$" + total.toLocaleString();
  document.getElementById("supporterCount").textContent = donors.length;
}

function renderDonations(tab = "recent") {
  const list = document.getElementById("donationsList");
  let sorted = [...donors];
  if (tab === "top") {
    sorted.sort((a, b) => b.amount - a.amount);
  } else {
    sorted.reverse();
  }
  list.innerHTML = sorted.slice(0, 8).map(d => `
    <li>
      <span class="name">${d.name}</span>
      <span class="amount">$${d.amount.toLocaleString()}</span>
    </li>
  `).join("");
}

document.querySelectorAll(".amount-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".amount-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("amount").value = btn.dataset.amount;
  });
});

document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    renderDonations(tab.dataset.tab);
  });
});

document.getElementById("donationForm").addEventListener("submit", function(e) {
  e.preventDefault();
  const amount = parseFloat(document.getElementById("amount").value);
  const nameInput = document.getElementById("name").value.trim();
  const isAnonymous = document.getElementById("anonymous").checked;
  const donorName = isAnonymous || !nameInput ? "Anonymous" : nameInput;

  if (!amount || amount < 1) {
    alert("Please enter a valid amount.");
    return;
  }

  const handler = PaystackPop.setup({
    key: PAYSTACK_PUBLIC_KEY,
    email: "donor@goldenfoundation.org",
    amount: amount * 100,
    currency: "USD",
    metadata: {
      custom_fields: [
        { display_name: "Donor Name", variable_name: "donor_name", value: donorName }
      ]
    },
    callback: function(response) {
      donors.unshift({ name: donorName, amount: amount, time: "Just now" });
      updateProgress();
      renderDonations(document.querySelector(".tab.active").dataset.tab);
      alert("Thank you for your generous donation! Your support changes lives.");
      document.getElementById("donationForm").reset();
      document.querySelectorAll(".amount-btn").forEach(b => b.classList.remove("active"));
    },
    onClose: function() {}
  });
  handler.openIframe();
});

updateProgress();
renderDonations("recent");

document.querySelector(".menu-toggle")?.addEventListener("click", () => {
  const links = document.querySelector(".nav-links");
  if (links) links.style.display = links.style.display === "flex" ? "none" : "flex";
});

const track = document.getElementById("sliderTrack");
const slides = document.querySelectorAll(".slide");
const dotsContainer = document.getElementById("sliderDots");
const prevBtn = document.querySelector(".slider-btn.prev");
const nextBtn = document.querySelector(".slider-btn.next");

if (track && slides.length) {
  let current = 0;
  const total = slides.length;

  for (let i = 0; i < total; i++) {
    const dot = document.createElement("span");
    if (i === 0) dot.classList.add("active");
    dot.addEventListener("click", () => goTo(i));
    dotsContainer.appendChild(dot);
  }
  const dots = dotsContainer.querySelectorAll("span");

  function goTo(index) {
    current = (index + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle("active", i === current));
  }

  prevBtn.addEventListener("click", () => goTo(current - 1));
  nextBtn.addEventListener("click", () => goTo(current + 1));

  let auto = setInterval(() => goTo(current + 1), 6000);
  track.parentElement.addEventListener("mouseenter", () => clearInterval(auto));
  track.parentElement.addEventListener("mouseleave", () => {
    auto = setInterval(() => goTo(current + 1), 6000);
  });
}
