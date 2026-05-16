const pages = document.querySelectorAll(".page");
const navButtons = document.querySelectorAll("[data-go-to]");
const revealItems = document.querySelectorAll(".reveal");
const playToggle = document.querySelector(".play-toggle");
const loveSong = document.querySelector("#love-song");
const photoModal = document.querySelector("#photo-modal");
const modalTitle = document.querySelector("#modal-photo-title");
const modalNote = document.querySelector("#modal-photo-note");
const modalPhoto = document.querySelector(".modal-photo-large");
const photoButtons = document.querySelectorAll(".polaroid");
let isTransitioning = false;

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      }
    });
  },
  { threshold: 0.16 }
);

revealItems.forEach((item) => revealObserver.observe(item));

function setMusicState(isPlaying) {
  const discPage = document.querySelector(".page-disc");

  discPage?.classList.toggle("is-playing", isPlaying);
  playToggle?.setAttribute(
    "aria-label",
    isPlaying ? "Pausar disco" : "Reproducir disco"
  );
}

async function playSong() {
  if (!loveSong) {
    setMusicState(true);
    return;
  }

  try {
    await loveSong.play();
    setMusicState(true);
  } catch {
    setMusicState(false);
  }
}

function pauseSong() {
  if (loveSong) {
    loveSong.pause();
  }

  setMusicState(false);
}

function showPage(pageId) {
  pages.forEach((page) => {
    const isTarget = page.id === pageId;
    page.classList.toggle("is-active", isTarget);
    page.setAttribute("aria-hidden", String(!isTarget));
  });

  const activeReveals = document.querySelectorAll(`#${pageId} .reveal`);

  activeReveals.forEach((item, index) => {
    item.classList.toggle("is-visible", index === 0);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });

  if (pageId === "carta") {
    playSong();
  }
}

navButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (isTransitioning) {
      return;
    }

    if (button.dataset.transition === "envelope") {
      isTransitioning = true;
      button.classList.add("is-opening");

      window.setTimeout(() => {
        showPage(button.dataset.goTo);
        button.classList.remove("is-opening");
        isTransitioning = false;
      }, 1180);

      return;
    }

    showPage(button.dataset.goTo);
  });
});

if (playToggle) {
  playToggle.addEventListener("click", () => {
    if (loveSong && !loveSong.paused) {
      pauseSong();
      return;
    }

    playSong();
  });
}

function openPhotoModal(photoButton) {
  if (!photoModal) {
    return;
  }

  modalTitle.textContent = photoButton.dataset.photoTitle || "Momento";
  modalNote.textContent =
    photoButton.dataset.photoNote || "Escribe aquí la mini carta de este recuerdo.";
  modalPhoto.style.backgroundImage = getComputedStyle(
    photoButton.querySelector(".photo-placeholder")
  ).backgroundImage;

  photoModal.classList.add("is-open");
  photoModal.setAttribute("aria-hidden", "false");
}

function closePhotoModal() {
  if (!photoModal) {
    return;
  }

  photoModal.classList.remove("is-open");
  photoModal.setAttribute("aria-hidden", "true");
}

photoButtons.forEach((button) => {
  button.addEventListener("click", () => openPhotoModal(button));
});

document.querySelectorAll("[data-close-modal]").forEach((button) => {
  button.addEventListener("click", closePhotoModal);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closePhotoModal();
  }
});
