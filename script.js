"use strict";

// ========================================
// 60 SERIES GAME URL
// ========================================

const GAME_URLS = {
  survival: "https://vega-game-bit.github.io/SURVIVAL-60/",
  rogue: "https://vega-game-bit.github.io/ROGUE-60/",
  block: "https://vega-game-bit.github.io/BLOCK-60/",
  dungeon: "https://vega-game-bit.github.io/DUNGEON-60/"
};

// ========================================
// SUPABASE SETTINGS
// ========================================

const SUPABASE_URL = "https://gntedyfhzwfzqzoeuopr.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_jQAc3NyMWGNT98nnFXXt4g_qqwAZWnB";

// ========================================
// GAME LINKS + GA4 TRACKING
// ========================================

document.querySelectorAll(".game-link").forEach((link) => {
  const key = link.dataset.game;
  const url = GAME_URLS[key];

  if (url) {
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }

  // GA4 ゲームクリック計測
  link.addEventListener("click", () => {

    if (typeof gtag === "function") {

      gtag("event", "game_click", {
        game_name: key,
        game_url: url
      });

    }

  });
});

// ========================================
// SNS CLICK TRACKING
// ========================================

document.querySelectorAll("[data-sns]").forEach((link) => {

  link.addEventListener("click", () => {

    if (typeof gtag === "function") {

      gtag("event", "sns_click", {
        sns_name: link.dataset.sns
      });

    }

  });

});

// ========================================
// MOBILE MENU
// ========================================

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");

    menuToggle.setAttribute(
      "aria-expanded",
      String(isOpen)
    );
  });

  nav.querySelectorAll("a").forEach((item) => {
    item.addEventListener("click", () => {
      nav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// ========================================
// RANKING SYSTEM
// ========================================

const rankingTabs = document.querySelectorAll(".ranking-tab");
const rankingTitle = document.getElementById("rankingGameTitle");
const rankingStatus = document.getElementById("rankingStatus");
const rankingTable = document.getElementById("rankingTable");
const rankingBody = document.getElementById("rankingBody");
const rankingRefresh = document.getElementById("rankingRefresh");
const rankingUpdated = document.getElementById("rankingUpdated");

const GAME_NAMES = {
  "SURVIVAL-60": "SURVIVAL 60",
  "ROGUE-60": "ROGUE 60",
  "BLOCK60": "BLOCK60",
"DUNGEON-60": "DUNGEON 60"
};

let currentGame = "SURVIVAL-60";

// ========================================
// RANKING DISPLAY
// ========================================

function showRankingStatus(message) {
  rankingStatus.textContent = message;
  rankingStatus.hidden = false;
  rankingTable.hidden = true;
}

// ========================================
// FETCH RANKING DATA
// ========================================

async function loadRanking(gameId = currentGame) {

  if (!rankingBody) return;

  currentGame = gameId;

  rankingTitle.textContent = GAME_NAMES[gameId];

  rankingTabs.forEach((tab) => {
    const isActive = tab.dataset.game === gameId;

    tab.classList.toggle("active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });

  showRankingStatus("RANKING DATA LOADING...");

  rankingRefresh.disabled = true;

  try {

    const params = new URLSearchParams({
      select: "player_name,player_id,score,created_at",
      game_id: `eq.${gameId}`,
      order: "score.desc,created_at.asc",
      limit: "1000"
    });

    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/scores?${params.toString()}`,
      {
        method: "GET",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`
        }
      }
    );

if (!response.ok) {
  const errorText = await response.text();

  throw new Error(
    `HTTP ERROR: ${response.status} - ${errorText}`
  );
}

    const records = await response.json();

const ranking = records.slice(0, 10);

    rankingBody.replaceChildren();

    if (ranking.length === 0) {
      showRankingStatus("まだランキングデータがありません。");
    } else {

      ranking.forEach((record, index) => {

        const row = document.createElement("tr");

const rankCell = document.createElement("td");

if (index === 0) {
  rankCell.textContent = "🥇 1";
} else if (index === 1) {
  rankCell.textContent = "🥈 2";
} else if (index === 2) {
  rankCell.textContent = "🥉 3";
} else {
  rankCell.textContent = index + 1;
}

if (index < 3) {
  row.classList.add(`rank-${index + 1}`);
}

        const playerCell = document.createElement("td");
        playerCell.textContent = record.player_name;

        const scoreCell = document.createElement("td");
        scoreCell.className = "ranking-score";
        scoreCell.textContent =
          Number(record.score).toLocaleString("ja-JP");

        row.appendChild(rankCell);
        row.appendChild(playerCell);
        row.appendChild(scoreCell);

        rankingBody.appendChild(row);

      });

      rankingStatus.hidden = true;
      rankingTable.hidden = false;
    }

    // 最終更新時刻
    const now = new Date();

    rankingUpdated.textContent =
      "LAST UPDATE：" +
      now.toLocaleTimeString("ja-JP", {
        hour: "2-digit",
        minute: "2-digit"
      });

  } catch (error) {

    console.error("Ranking Error:", error);

    showRankingStatus(
      "ランキングを取得できませんでした。時間をおいて再度お試しください。"
    );

  } finally {

    rankingRefresh.disabled = false;

  }

}

// ========================================
// GAME TAB SWITCH
// ========================================

rankingTabs.forEach((tab) => {

  tab.addEventListener("click", () => {

    const gameId = tab.dataset.game;

    loadRanking(gameId);

  });

});

// ========================================
// REFRESH BUTTON
// ========================================

if (rankingRefresh) {

  rankingRefresh.addEventListener("click", () => {
    loadRanking(currentGame);
  });

}

// ========================================
// INITIAL LOAD
// ========================================

if (rankingTabs.length > 0) {
  loadRanking("SURVIVAL-60");
}


