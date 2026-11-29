/* 小何 · 个人主页 — 导航、滚动高亮、入场动画与记忆翻牌小游戏 */

(function () {
  "use strict";

  // 标记 JavaScript 已启用；无 JS 时入场动画自动降级为直接显示。
  document.documentElement.classList.add("js");

  var header = document.querySelector(".site-header");
  var menuToggle = document.getElementById("menu-toggle");
  var navLinks = document.getElementById("nav-links");
  var navItems = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ticking = false;

  function closeMenu() {
    if (!navLinks.classList.contains("is-open")) return;
    navLinks.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "打开导航菜单");
  }

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function () {
      var isOpen = navLinks.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "关闭导航菜单" : "打开导航菜单");
    });

    navItems.forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", function (event) {
      if (
        navLinks.classList.contains("is-open") &&
        !navLinks.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });
  }

  function updateActiveLink() {
    var probe = window.scrollY + window.innerHeight * 0.36;
    var activeId = "home";

    sections.forEach(function (section) {
      if (section.offsetTop <= probe) activeId = section.id;
    });

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      activeId = "contact";
    }

    navItems.forEach(function (link) {
      var isActive = link.getAttribute("href") === "#" + activeId;
      link.classList.toggle("is-active", isActive);

      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 8);

    if (!ticking) {
      window.requestAnimationFrame(function () {
        updateActiveLink();
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  updateActiveLink();

  // 头像加载失败时，显示圆形首字母占位。
  var avatarImage = document.querySelector(".avatar img");
  if (avatarImage) {
    avatarImage.addEventListener("error", function () {
      avatarImage.classList.add("is-hidden");
      avatarImage.setAttribute("aria-hidden", "true");
    });
  }

  // 页面滚动进入视口时，元素轻柔上浮出现。
  var revealItems = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  revealItems.forEach(function (item, index) {
    if (item.closest(".hero")) {
      item.style.setProperty("--delay", 90 + index * 80 + "ms");
    }
  });

  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  // 占位社交链接不触发页面跳转。
  document.querySelectorAll('.social-link[href="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
    });
  });

  // ---------- 记忆翻牌小游戏 ----------
  var memoryBoard = document.getElementById("memory-board");

  if (memoryBoard) {
    var movesElement = document.getElementById("game-moves");
    var pairsElement = document.getElementById("game-pairs");
    var bestElement = document.getElementById("game-best");
    var statusElement = document.getElementById("game-status");
    var resetButton = document.getElementById("game-reset");
    var bestScoreKey = "xiaoe-memory-best";
    var flippedCards = [];
    var lockBoard = false;
    var flipTimeout = null;
    var moves = 0;
    var matchedPairs = 0;

    function memoryIcon(content) {
      return (
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        content +
        "</svg>"
      );
    }

    var memorySymbols = [
      {
        key: "sun",
        name: "太阳",
        theme: "sun",
        icon: memoryIcon(
          '<circle cx="12" cy="12" r="4"/>' +
            '<path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41"/>'
        ),
      },
      {
        key: "moon",
        name: "月亮",
        theme: "moon",
        icon: memoryIcon(
          '<path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1z"/>'
        ),
      },
      {
        key: "star",
        name: "星星",
        theme: "star",
        icon: memoryIcon(
          '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.8-5.4 2.8 1-6.1-4.4-4.3 6.1-.9L12 3z"/>'
        ),
      },
      {
        key: "leaf",
        name: "树叶",
        theme: "leaf",
        icon: memoryIcon(
          '<path d="M20.5 3.5C14 3.2 7.4 6.5 5.1 12.1c-1.4 3.5.4 6.7 3.8 7.2 5.9.9 10.4-5.2 11.6-15.8z"/>' +
            '<path d="M3.5 20.5c2.7-5.6 6.1-9.1 11.2-11.7"/>'
        ),
      },
      {
        key: "heart",
        name: "爱心",
        theme: "heart",
        icon: memoryIcon(
          '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z"/>'
        ),
      },
      {
        key: "cloud",
        name: "云朵",
        theme: "cloud",
        icon: memoryIcon(
          '<path d="M17.5 19H7a5 5 0 1 1 1.2-9.9A6 6 0 0 1 19.5 12a3.5 3.5 0 0 1-2 7z"/>'
        ),
      },
    ];

    var totalPairs = memorySymbols.length;
    var bestScore = readBestScore();

    function readBestScore() {
      try {
        var stored = window.localStorage.getItem(bestScoreKey);
        var parsed = stored === null ? null : parseInt(stored, 10);
        return parsed !== null && !isNaN(parsed) && parsed > 0 ? parsed : null;
      } catch (error) {
        return null;
      }
    }

    function saveBestScore(score) {
      try {
        window.localStorage.setItem(bestScoreKey, String(score));
      } catch (error) {
        // 浏览器禁用本地存储时，最佳成绩仅在当前页面有效。
      }
    }

    function updateBestDisplay() {
      bestElement.textContent = bestScore === null ? "—" : String(bestScore);
    }

    function setGameStatus(message, state) {
      statusElement.textContent = message;
      statusElement.className = "game-status" + (state ? " is-" + state : "");
    }

    function setCardLabel(card, state) {
      var position = card.getAttribute("data-position");
      var name = card.getAttribute("data-name");

      if (state === "hidden") {
        card.setAttribute("aria-label", "第 " + position + " 张卡片，未翻开");
      } else if (state === "matched") {
        card.setAttribute("aria-label", "第 " + position + " 张卡片，" + name + "，已配对");
      } else {
        card.setAttribute("aria-label", "第 " + position + " 张卡片，" + name);
      }
    }

    function shuffle(cards) {
      for (var i = cards.length - 1; i > 0; i -= 1) {
        var j = Math.floor(Math.random() * (i + 1));
        var temp = cards[i];
        cards[i] = cards[j];
        cards[j] = temp;
      }
      return cards;
    }

    function updateStats() {
      movesElement.textContent = String(moves);
      pairsElement.textContent = matchedPairs + " / " + totalPairs;
    }

    function buildBoard() {
      var deck = shuffle(memorySymbols.concat(memorySymbols));
      memoryBoard.innerHTML = "";

      deck.forEach(function (symbol, index) {
        var card = document.createElement("button");
        card.type = "button";
        card.className = "memory-card memory-card--" + symbol.theme;
        card.setAttribute("data-pair", symbol.key);
        card.setAttribute("data-name", symbol.name);
        card.setAttribute("data-position", String(index + 1));
        card.innerHTML =
          '<span class="memory-card-inner">' +
          '<span class="memory-card-face memory-card-back" aria-hidden="true">' +
          '<span class="memory-card-mark">✦</span>' +
          "</span>" +
          '<span class="memory-card-face memory-card-front" aria-hidden="true">' +
          symbol.icon +
          "</span>" +
          "</span>";
        setCardLabel(card, "hidden");
        card.addEventListener("click", handleCardClick);
        memoryBoard.appendChild(card);
      });
    }

    function completeGame() {
      lockBoard = true;
      var isNewBest = bestScore === null || moves < bestScore;

      if (isNewBest) {
        bestScore = moves;
        saveBestScore(bestScore);
        updateBestDisplay();
      }

      setGameStatus(
        "全部配对成功！你用了 " + moves + " 步" + (isNewBest ? "，刷新了最佳成绩。" : "。"),
        "success"
      );
    }

    function handleCardClick(event) {
      var card = event.currentTarget;

      if (
        lockBoard ||
        card.classList.contains("is-flipped") ||
        card.classList.contains("is-matched")
      ) {
        return;
      }

      card.classList.add("is-flipped");
      setCardLabel(card, "flipped");
      flippedCards.push(card);

      if (flippedCards.length === 1) {
        setGameStatus("已翻开一张，再选一张。");
        return;
      }

      moves += 1;
      updateStats();

      var firstCard = flippedCards[0];
      var secondCard = flippedCards[1];

      if (firstCard.getAttribute("data-pair") === secondCard.getAttribute("data-pair")) {
        matchedPairs += 1;
        firstCard.classList.add("is-matched");
        secondCard.classList.add("is-matched");
        firstCard.setAttribute("aria-disabled", "true");
        secondCard.setAttribute("aria-disabled", "true");
        setCardLabel(firstCard, "matched");
        setCardLabel(secondCard, "matched");
        flippedCards = [];
        updateStats();

        if (matchedPairs === totalPairs) {
          completeGame();
        } else {
          setGameStatus("配对成功，还剩 " + (totalPairs - matchedPairs) + " 对。");
        }

        return;
      }

      lockBoard = true;
      setGameStatus("没有配对，再记一下位置。");

      flipTimeout = window.setTimeout(function () {
        firstCard.classList.remove("is-flipped");
        secondCard.classList.remove("is-flipped");
        setCardLabel(firstCard, "hidden");
        setCardLabel(secondCard, "hidden");
        flippedCards = [];
        lockBoard = false;
        flipTimeout = null;
      }, 760);
    }

    function resetGame() {
      if (flipTimeout !== null) {
        window.clearTimeout(flipTimeout);
        flipTimeout = null;
      }

      flippedCards = [];
      lockBoard = false;
      moves = 0;
      matchedPairs = 0;
      updateStats();
      updateBestDisplay();
      buildBoard();
      setGameStatus("新的一局开始了，共 " + totalPairs + " 对卡片，点击任意一张开始。");
    }

    if (resetButton) {
      resetButton.addEventListener("click", resetGame);
    }

    resetGame();
  }
})();
