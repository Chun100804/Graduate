(() => {
  const config = window.graduationConfig;
  if (!config) throw new Error("Missing graduationConfig. Check that data.js is loaded before app.js.");

  const { graduate, event, invitation, venue, contact } = config;
  const eventDate = new Date(event.startsAt);
  if (Number.isNaN(eventDate.getTime())) {
    throw new Error("graduationConfig.event.startsAt must be a valid ISO 8601 date.");
  }

  const byId = (id) => {
    const element = document.getElementById(id);
    if (!element) throw new Error(`Missing page element: #${id}`);
    return element;
  };
  const formatDate = (options) =>
    new Intl.DateTimeFormat(event.locale, { ...options, timeZone: event.timeZone });
  const dateParts = {
    weekday: formatDate({ weekday: "long" }).format(eventDate),
    day: formatDate({ day: "2-digit" }).format(eventDate),
    monthYear: formatDate({ month: "long", year: "numeric" }).format(eventDate),
    date: formatDate({ day: "numeric", month: "long", year: "numeric" }).format(eventDate),
    time: formatDate({ hour: "2-digit", minute: "2-digit", hour12: false }).format(eventDate),
  };
  const displayDate = event.displayDate || dateParts.date;
  const displayTime = event.displayTime || dateParts.time;
  const setText = (id, value) => {
    byId(id).textContent = value;
  };

  document.title = `Lễ tốt nghiệp ${graduate.shortName} · ${graduate.classYear}`;
  setText("brand-mark", graduate.initials);
  setText("nav-year", String(graduate.classYear));
  setText("hero-eyebrow", `GRADUATION CEREMONY · ${graduate.classYear}`);
  setText("hero-intro", invitation.heroIntro);
  setText("hero-name", graduate.shortName);
  setText("hero-quote", event.quote);
  setText("hero-footnote", event.heroFootnote);
  setText("tape-class", `CLASS OF '${String(graduate.classYear).slice(-2)}`);
  setText("tape-finally", "finally!");
  setText("card-university", graduate.university);
  setText("card-year", String(graduate.classYear));
  setText("card-ceremony", event.ceremonyType);
  setText("card-name", graduate.fullName);
  setText("card-footer", invitation.cardFooter);
  setText("card-date", `${displayTime} · ${displayDate}`);
  setText("card-venue", venue.name);
  setText("portrait-caption", `${graduate.degree} · ${graduate.university}`);
  const portrait = byId("graduate-portrait");
  portrait.src = graduate.portraitUrl;
  portrait.alt = graduate.portraitAlt;

  setText("letter-salutation", invitation.salutation);
  byId("letter-heading").textContent = invitation.heading;
  invitation.paragraphs.forEach((paragraph) => {
    const element = document.createElement("p");
    element.textContent = paragraph;
    byId("letter-message").append(element);
  });
  setText("letter-signature", `${invitation.signature}\n${invitation.signedBy}`);

  setText("schedule-note", event.scheduleNote);
  setText("date-weekday", dateParts.weekday);
  setText("date-day", dateParts.day);
  setText("date-month-year", dateParts.monthYear);
  setText("date-time", `${displayTime}${event.showTimeZone ? ` · ${event.timeZone}` : ""}`);
  if (!["single", "timeline"].includes(event.scheduleMode)) {
    throw new Error('graduationConfig.event.scheduleMode must be "single" or "timeline".');
  }
  if (!Array.isArray(event.schedule) || event.schedule.length === 0) {
    throw new Error("graduationConfig.event.schedule must contain at least one item.");
  }

  const [featuredSchedule] = event.schedule;
  const scheduleMiniCard = byId("schedule-mini-card");
  const timeline = byId("timeline");
  scheduleMiniCard.hidden = event.scheduleMode !== "single";
  timeline.hidden = event.scheduleMode === "single";
  if (event.scheduleMode === "single") {
    setText("schedule-mini-time", featuredSchedule.time);
    setText("schedule-mini-title", featuredSchedule.title);
    setText("schedule-mini-description", featuredSchedule.description);
  } else {
    event.schedule.forEach((item) => {
      const entry = document.createElement("article");
      entry.className = "timeline-item";
      const time = document.createElement("time");
      time.className = "timeline-time";
      time.textContent = item.time;
      const marker = document.createElement("span");
      marker.className = "timeline-marker";
      marker.setAttribute("aria-hidden", "true");
      const content = document.createElement("div");
      content.className = "timeline-content";
      const title = document.createElement("h3");
      title.textContent = item.title;
      const description = document.createElement("p");
      description.textContent = item.description;
      content.append(title, description);
      entry.append(time, marker, content);
      timeline.append(entry);
    });
  }
  const renderScheduleMascot = (id, reminder) => {
    const container = byId(id);
    if (!reminder) {
      container.hidden = true;
      return;
    }
    const image = document.createElement("img");
    image.src = reminder.image;
    image.alt = "";
    const message = document.createElement("span");
    message.className = "schedule-mascot-bubble";
    message.textContent = reminder.message;
    container.append(image, message);
    container.hidden = false;
  };
  renderScheduleMascot("date-mascot-reminder", event.scheduleMascots?.date);
  renderScheduleMascot("time-mascot-reminder", event.scheduleMascots?.time);
  setText("after-note-text", event.postCeremonyNote);

  setText("venue-name", venue.name);
  setText("venue-address", venue.address);
  setText("venue-note", venue.note);
  setText("map-caption", venue.mapCaption);
  setText("map-coordinates", venue.coordinatesLabel);
  const venuePhoto = byId("venue-photo");
  venuePhoto.src = venue.imageUrl;
  venuePhoto.alt = venue.imageAlt;
  byId("map-coordinates").hidden = !venue.coordinatesLabel;
  [byId("map-link"), byId("map-art-link")].forEach((link) => {
    link.href = venue.mapUrl;
  });

  byId("contact-heading").textContent = contact.heading;
  setText("contact-copy", contact.message);
  setText("footer-brand", graduate.initials);
  setText("footer-thanks", contact.thankYou);
  setText("countdown-kicker", event.countdownKicker);
  setText("countdown-title", event.countdownTitle);
  setText("countdown-title-emphasis", event.countdownTitleEmphasis);
  const contactLinks = [
    { label: contact.emailLabel, value: contact.email, href: `mailto:${contact.email}` },
    { label: contact.phoneLabel, value: contact.phone, href: `tel:${contact.phone.replace(/[^\d+]/g, "")}` },
    { label: contact.instagramLabel, value: "Instagram ↗", href: contact.instagramUrl },
  ].filter(({ value, href }) => value && href);
  contactLinks.forEach(({ label, value, href }) => {
    const link = document.createElement("a");
    link.className = "contact-link";
    link.href = href;
    if (href.startsWith("https:")) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    const linkLabel = document.createElement("span");
    linkLabel.className = "contact-link-label";
    linkLabel.textContent = label;
    const linkValue = document.createElement("span");
    linkValue.className = "contact-link-value";
    linkValue.textContent = value;
    link.append(linkLabel, linkValue);
    byId("contact-links").append(link);
  });
  if (contactLinks.length === 0) {
    byId("contact-links").hidden = true;
    document.querySelector(".contact-layout").classList.add("contact-layout--no-links");
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const snowfallCanvas = byId("snowfall");
  if (config.snowfall && !reducedMotion) {
    const snowContext = snowfallCanvas.getContext("2d");
    if (!snowContext) throw new Error("Could not initialize the snowfall canvas.");

    let width = 0;
    let height = 0;
    let snowflakes = [];
    let snowFrame = 0;
    let previousSnowFrame = 0;
    const snowColor = getComputedStyle(snowfallCanvas).getPropertyValue("--snow-color").trim() || "#3B82F6";
    const resizeSnowfall = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      snowfallCanvas.width = Math.round(width * pixelRatio);
      snowfallCanvas.height = Math.round(height * pixelRatio);
      snowContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      const count = Math.min(80, Math.max(28, Math.round(width / 16)));
      snowflakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 1.6 + Math.random() * 2.9,
        speed: 18 + Math.random() * 30,
        drift: -8 + Math.random() * 16,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI,
        spin: -0.25 + Math.random() * 0.5,
        opacity: 0.35 + Math.random() * 0.15,
      }));
    };
    const animateSnowfall = (timestamp) => {
      snowFrame = 0;
      if (document.hidden) return;
      const elapsed = previousSnowFrame ? Math.min((timestamp - previousSnowFrame) / 1000, 0.05) : 0;
      previousSnowFrame = timestamp;
      snowContext.clearRect(0, 0, width, height);
      snowflakes.forEach((flake) => {
        flake.y += flake.speed * elapsed;
        flake.x += (flake.drift + Math.sin(timestamp * 0.0007 + flake.phase) * 7) * elapsed;
        if (flake.y > height + flake.radius) {
          flake.y = -flake.radius;
          flake.x = Math.random() * width;
        }
        if (flake.x < -flake.radius) flake.x = width + flake.radius;
        else if (flake.x > width + flake.radius) flake.x = -flake.radius;
        flake.rotation += flake.spin * elapsed;
        snowContext.save();
        snowContext.translate(flake.x, flake.y);
        snowContext.rotate(flake.rotation);
        snowContext.globalAlpha = flake.opacity;
        snowContext.strokeStyle = snowColor;
        snowContext.lineWidth = Math.max(0.7, flake.radius * 0.22);
        snowContext.lineCap = "round";
        snowContext.shadowColor = "rgba(59, 130, 246, .25)";
        snowContext.shadowBlur = 3;
        snowContext.beginPath();
        for (let arm = 0; arm < 6; arm += 1) {
          const angle = arm * Math.PI / 3;
          const tipX = Math.cos(angle) * flake.radius;
          const tipY = Math.sin(angle) * flake.radius;
          const branchX = Math.cos(angle) * flake.radius * 0.58;
          const branchY = Math.sin(angle) * flake.radius * 0.58;
          const branchLength = flake.radius * 0.34;
          snowContext.moveTo(0, 0);
          snowContext.lineTo(tipX, tipY);
          for (const side of [-1, 1]) {
            const branchAngle = angle + side * Math.PI / 4;
            snowContext.moveTo(branchX, branchY);
            snowContext.lineTo(
              branchX + Math.cos(branchAngle) * branchLength,
              branchY + Math.sin(branchAngle) * branchLength,
            );
          }
        }
        snowContext.stroke();
        snowContext.restore();
      });
      snowContext.globalAlpha = 1;
      snowFrame = window.requestAnimationFrame(animateSnowfall);
    };
    const stopSnowfall = () => {
      window.cancelAnimationFrame(snowFrame);
      snowFrame = 0;
      previousSnowFrame = 0;
    };
    const startSnowfall = () => {
      if (!document.hidden && !snowFrame) {
        snowFrame = window.requestAnimationFrame(animateSnowfall);
      }
    };

    resizeSnowfall();
    window.addEventListener("resize", resizeSnowfall);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopSnowfall();
      else startSnowfall();
    });
    startSnowfall();
  } else {
    snowfallCanvas.hidden = true;
  }

  const countdownIds = ["count-days", "count-hours", "count-minutes", "count-seconds"];
  const countdownElements = countdownIds.map(byId);
  const countdownFinished = byId("countdown-finished");
  const updateCountdown = () => {
    const remaining = eventDate.getTime() - Date.now();
    if (remaining <= 0) {
      document.querySelector(".countdown").hidden = true;
      countdownFinished.hidden = false;
      countdownFinished.textContent = event.countdownCompleteMessage;
      return;
    }
    const seconds = Math.floor(remaining / 1000);
    const values = [
      Math.floor(seconds / 86400),
      Math.floor((seconds % 86400) / 3600),
      Math.floor((seconds % 3600) / 60),
      seconds % 60,
    ];
    countdownElements.forEach((element, index) => {
      element.textContent = String(values[index]).padStart(2, "0");
    });
  };
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  const actionStatus = byId("action-status");
  byId("calendar-button").addEventListener("click", () => {
    const endDate = new Date(eventDate.getTime() + event.durationMinutes * 60_000);
    const toCalendarDate = (date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const escapeIcs = (value) => value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
    const calendar = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Graduation Invitation//EN",
      "BEGIN:VEVENT",
      `UID:${eventDate.getTime()}-${encodeURIComponent(graduate.initials)}@graduation-invitation`,
      `DTSTAMP:${toCalendarDate(new Date())}`,
      `DTSTART:${toCalendarDate(eventDate)}`,
      `DTEND:${toCalendarDate(endDate)}`,
      `SUMMARY:${escapeIcs(`${event.ceremonyType} · ${graduate.fullName}`)}`,
      `DESCRIPTION:${escapeIcs(`${invitation.heading} ${invitation.paragraphs.join(" ")}`)}`,
      `LOCATION:${escapeIcs(`${venue.name}, ${venue.address}`)}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([calendar], { type: "text/calendar;charset=utf-8" });
    const download = document.createElement("a");
    download.href = URL.createObjectURL(blob);
    download.download = `graduation-${graduate.classYear}.ics`;
    document.body.append(download);
    download.click();
    download.remove();
    window.setTimeout(() => URL.revokeObjectURL(download.href), 1000);
    actionStatus.textContent = "Đã tải lịch hẹn xuống thiết bị của bạn.";
  });

  const copyInvitationLink = async () => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(window.location.href);
      return;
    }
    const input = document.createElement("textarea");
    input.value = window.location.href;
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.append(input);
    input.select();
    const copied = document.execCommand("copy");
    input.remove();
    if (!copied) throw new Error("Your browser could not copy the invitation link.");
  };
  byId("share-button").addEventListener("click", async () => {
    actionStatus.textContent = "";
    if (navigator.share) {
      try {
        await navigator.share({
          title: document.title,
          text: event.invitationTitle,
          url: window.location.href,
        });
        actionStatus.textContent = "Đã mở bảng chia sẻ.";
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }
    try {
      await copyInvitationLink();
      actionStatus.textContent = "Đã sao chép liên kết thiệp mời.";
    } catch (error) {
      actionStatus.textContent = "Không thể sao chép liên kết. Hãy sao chép địa chỉ trang từ trình duyệt.";
      console.error(error);
    }
  });

  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = byId("nav-links");
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    menuToggle.setAttribute("aria-label", isExpanded ? "Mở menu" : "Đóng menu");
    navLinks.classList.toggle("is-open", !isExpanded);
  });
  navLinks.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Mở menu");
      navLinks.classList.remove("is-open");
    }
  });

  const mascotSettings = config.mascots;
  const mascotDock = byId("mascot-dock");
  const mascotToggle = byId("mascot-toggle");
  if (!mascotSettings || mascotSettings.items.length === 0) {
    mascotDock.hidden = true;
    mascotToggle.hidden = true;
    return;
  }

  const mascots = mascotSettings.items.map((item, index) => {
    const button = document.createElement("button");
    button.className = `mascot mascot--${index + 1}`;
    button.type = "button";
    button.setAttribute("aria-label", `${item.name} — nhấn để xem lời chúc`);
    const image = document.createElement("img");
    image.src = item.image;
    image.alt = "";
    image.draggable = false;
    const bubble = document.createElement("span");
    bubble.className = "mascot-bubble";
    bubble.setAttribute("role", "status");
    button.append(image, bubble);
    mascotDock.append(button);
    const direction = index % 2 === 0 ? 1 : -1;
    const maxX = Math.max(12, window.innerWidth - button.offsetWidth - 112);
    const laneMin = index % 2 === 0
      ? 12
      : Math.min(maxX, Math.max(maxX * 0.52, window.innerWidth * 0.5));
    const laneMax = index % 2 === 0
      ? Math.min(maxX, Math.max(laneMin, maxX * 0.48))
      : maxX;
    image.style.setProperty("--mascot-facing", String(direction));
    image.style.setProperty("--mascot-delay", `${-index * 0.23}s`);
    return {
      button,
      image,
      bubble,
      item,
      x: laneMin + (laneMax - laneMin) * (index < 2 ? 0.25 : 0.75),
      direction,
      messageIndex: 0,
      timeout: 0,
      paused: false,
      cheerMotionClass: index === 2 ? "is-running" : "is-hopping",
    };
  });

  let mascotsEnabled = mascotSettings.enabled;
  let animationFrame = 0;
  let previousFrame = 0;
  const updateMascotLabels = () => {
    mascotToggle.textContent = mascotsEnabled ? mascotSettings.hideLabel : mascotSettings.showLabel;
    mascotToggle.setAttribute("aria-pressed", String(mascotsEnabled));
    mascotDock.hidden = !mascotsEnabled;
  };
  const cheer = (mascot) => {
    mascot.bubble.textContent = mascot.item.messages[mascot.messageIndex % mascot.item.messages.length];
    mascot.messageIndex += 1;
    mascot.button.classList.remove("is-cheering", "is-hopping", "is-running");
    window.clearTimeout(mascot.timeout);
    window.requestAnimationFrame(() => {
      mascot.button.classList.add("is-cheering", mascot.cheerMotionClass);
    });
    mascot.timeout = window.setTimeout(() => {
      mascot.button.classList.remove("is-cheering", mascot.cheerMotionClass);
    }, 1900);
  };
  mascots.forEach((mascot) => {
    mascot.button.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") {
        mascot.paused = true;
        cheer(mascot);
      }
    });
    mascot.button.addEventListener("pointerleave", () => {
      mascot.paused = mascot.button.matches(":focus");
    });
    mascot.button.addEventListener("focus", () => {
      mascot.paused = true;
      cheer(mascot);
    });
    mascot.button.addEventListener("blur", () => {
      mascot.paused = false;
    });
    mascot.button.addEventListener("click", () => cheer(mascot));
  });

  const moveMascots = (timestamp) => {
    if (!mascotsEnabled || reducedMotion) {
      animationFrame = 0;
      return;
    }
    const elapsed = previousFrame ? Math.min(timestamp - previousFrame, 50) : 0;
    previousFrame = timestamp;
    mascots.forEach((mascot, index) => {
      if (mascot.paused) return;
      const maxX = Math.max(12, window.innerWidth - mascot.button.offsetWidth - 112);
      const minX = index % 2 === 0
        ? 12
        : Math.min(maxX, Math.max(maxX * 0.52, window.innerWidth * 0.5));
      const laneMax = index % 2 === 0
        ? Math.min(maxX, Math.max(minX, maxX * 0.48))
        : maxX;
      mascot.x = Math.max(minX, Math.min(mascot.x, laneMax));
      mascot.x += mascot.direction * (18 + index * 2) * (elapsed / 1000);
      if (mascot.x >= laneMax || mascot.x <= minX) {
        mascot.x = Math.max(minX, Math.min(mascot.x, laneMax));
        mascot.direction *= -1;
        mascot.image.style.setProperty("--mascot-facing", String(mascot.direction));
      }
      mascot.button.style.left = `${mascot.x}px`;
    });
    animationFrame = window.requestAnimationFrame(moveMascots);
  };
  const startMascotMotion = () => {
    if (!reducedMotion && !animationFrame) {
      previousFrame = 0;
      animationFrame = window.requestAnimationFrame(moveMascots);
    }
  };
  const stopMascotMotion = () => {
    window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
  };

  updateMascotLabels();
  startMascotMotion();
  mascotToggle.addEventListener("click", () => {
    mascotsEnabled = !mascotsEnabled;
    updateMascotLabels();
    if (mascotsEnabled) startMascotMotion();
    else stopMascotMotion();
  });
})();
