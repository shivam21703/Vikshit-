const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelectorAll(".site-nav a");
const contactForm = document.getElementById("contactForm");
const newsletterForm = document.getElementById("newsletterForm");
const contactFeedback = document.getElementById("contactFeedback");
const newsletterFeedback = document.getElementById("newsletterFeedback");
const revealItems = document.querySelectorAll(".reveal");

function setFeedback(element, message, type) {
  if (!element) return;
  element.textContent = message;
  element.className = "form-feedback";
  if (type) {
    element.classList.add(type);
  }
}

if (menuToggle) {
  menuToggle.addEventListener("click", () => {
    document.body.classList.toggle("menu-open");
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    document.body.classList.remove("menu-open");
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  { threshold: 0.14 },
);

revealItems.forEach((item) => observer.observe(item));

if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const payload = Object.fromEntries(new FormData(contactForm).entries());
    setFeedback(contactFeedback, "", "");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to submit your request.");
      }

      contactForm.reset();
      setFeedback(
        contactFeedback,
        "Your message has been submitted successfully.",
        "success",
      );
    } catch (error) {
      setFeedback(
        contactFeedback,
        error.message || "Something went wrong. Please try again.",
        "error",
      );
    }
  });
}

if (newsletterForm) {
  newsletterForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const payload = Object.fromEntries(new FormData(newsletterForm).entries());
    setFeedback(newsletterFeedback, "", "");

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to subscribe right now.");
      }

      newsletterForm.reset();
      setFeedback(
        newsletterFeedback,
        result.message || "Subscribed successfully.",
        "success",
      );
    } catch (error) {
      setFeedback(
        newsletterFeedback,
        error.message || "Something went wrong. Please try again.",
        "error",
      );
    }
  });
}
