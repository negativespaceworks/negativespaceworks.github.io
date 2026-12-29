(function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    document.body.classList.add("reduce-motion");
    return;
  }

  const fadeSeconds = 1.8;

  const isActiveHost = (host) =>
    host.classList.contains("is-live") || host.classList.contains("is-playing");

  const fadeWindow = (video) => {
    const duration = video.duration;
    if (!duration || !Number.isFinite(duration)) {
      return fadeSeconds;
    }
    return Math.min(fadeSeconds + 0.25, Math.max(0.8, duration * 0.35));
  };

  const bindLoopFade = (host, video) => {
    let restarting = false;

    video.addEventListener("timeupdate", () => {
      if (restarting || !isActiveHost(host)) {
        return;
      }
      const duration = video.duration;
      if (!duration || !Number.isFinite(duration)) {
        return;
      }
      if (video.currentTime >= duration - fadeWindow(video)) {
        host.classList.add("is-fading");
      }
    });

    video.addEventListener("ended", () => {
      if (!isActiveHost(host)) {
        return;
      }
      restarting = true;
      host.classList.add("is-fading");
      video.currentTime = 0;
      const start = video.play();
      const resume = () => {
        window.requestAnimationFrame(() => {
          host.classList.remove("is-fading");
          restarting = false;
        });
      };
      if (start && typeof start.then === "function") {
        start.then(resume).catch(() => {
          restarting = false;
        });
      } else {
        resume();
      }
    });
  };

  const hero = document.querySelector(".product-hero");
  const heroVideo = document.querySelector(".product-hero__video");
  if (hero && heroVideo) {
    let shown = false;
    let bound = false;
    const playButton = hero.querySelector("[data-play-preview]");
    const markLive = () => {
      if (shown) {
        return;
      }
      shown = true;
      hero.classList.add("is-live", "is-instant");
      void hero.offsetWidth;
      window.requestAnimationFrame(() => {
        hero.classList.remove("is-instant");
      });
    };
    const startHero = () => {
      if (!heroVideo.getAttribute("src") && heroVideo.dataset.src) {
        heroVideo.src = heroVideo.dataset.src;
      }
      if (!bound) {
        bound = true;
        bindLoopFade(hero, heroVideo);
        heroVideo.addEventListener("playing", markLive);
      }
      const playHero = heroVideo.play();
      if (playHero && typeof playHero.then === "function") {
        playHero.then(markLive).catch(() => {
          if (playButton) {
            playButton.classList.add("is-needed");
          }
        });
      }
    };
    const desktop = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (desktop) {
      startHero();
    } else if (playButton) {
      playButton.addEventListener("click", startHero);
    }
  }
})();
