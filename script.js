// 주요 메뉴: 현재 페이지 표시와 모바일 메뉴 열기·닫기
const menuButton = document.querySelector("#menuButton");
const mainMenu = document.querySelector("#mainMenu");
const menuLinks = document.querySelectorAll("#mainMenu a");
const rawPage = location.pathname.split("/").pop() || "index.html";
const currentPage = rawPage.includes(".") ? rawPage : rawPage + ".html";
const hasMatchingLink = Array.from(menuLinks).some(function (link) {
    return link.getAttribute("href") === currentPage;
});

if (hasMatchingLink) {
    menuLinks.forEach(function (link) {
        if (link.getAttribute("href") === currentPage) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

// 메뉴 표시 상태, 버튼 문구, aria-expanded를 함께 바꾸는 함수
function setMenuOpen(isOpen) {
    mainMenu.classList.toggle("is-open", isOpen);
    menuButton.textContent = isOpen ? "메뉴 닫기" : "메뉴 열기";
    menuButton.setAttribute("aria-expanded", String(isOpen));
}

menuButton.addEventListener("click", function () {
    setMenuOpen(!mainMenu.classList.contains("is-open"));
});

menuLinks.forEach(function (link) {
    link.addEventListener("click", function () {
        setMenuOpen(false);
    });
});

// 모바일 메뉴가 열린 상태에서 Escape 키로 닫고 버튼으로 초점 복귀
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !document.body.classList.contains("is-modal-open") && mainMenu.classList.contains("is-open")) {
        setMenuOpen(false);
        if (menuButton.offsetParent !== null) {
            menuButton.focus();
        }
    }
});

// 상태 메시지의 문구, 스타일, ARIA 역할을 함께 갱신하는 함수
function setStatusMessage(element, type, text) {
    if (!element) {
        return;
    }
    element.classList.remove("is-error", "is-success");
    element.textContent = text;
    if (!text) {
        element.setAttribute("role", "status");
        return;
    }
    if (type === "error") {
        element.classList.add("is-error");
        element.setAttribute("role", "alert");
    } else if (type === "success") {
        element.classList.add("is-success");
        element.setAttribute("role", "status");
    } else {
        element.setAttribute("role", "status");
    }
}

// ==================================================
// 재사용 UI 컴포넌트 1: 탭 (Tabs)
// ==================================================
function initTabs(container) {
    const tablist = container.querySelector('[role="tablist"]');
    const tabs = Array.from(container.querySelectorAll('[role="tab"]'));
    const panels = Array.from(container.querySelectorAll('[role="tabpanel"]'));
    const statusElement = container.querySelector("[data-tabs-status]");

    if (!tablist || tabs.length === 0 || panels.length === 0) {
        return;
    }

    function activateTab(targetTab, shouldFocus) {
        const targetPanelId = targetTab.getAttribute("aria-controls");
        let activePanel = null;

        tabs.forEach(function (tab) {
            const isSelected = tab === targetTab;
            tab.classList.toggle("is-active", isSelected);
            tab.setAttribute("aria-selected", String(isSelected));
            tab.tabIndex = isSelected ? 0 : -1;
        });

        panels.forEach(function (panel) {
            const isTarget = panel.id === targetPanelId;
            panel.hidden = !isTarget;
            if (isTarget) {
                activePanel = panel;
            }
        });

        if (statusElement) {
            const label = targetTab.textContent.trim();
            const itemCount = activePanel ? activePanel.querySelectorAll("li").length : 0;
            statusElement.textContent = itemCount > 0
                ? "현재 선택된 종류: " + label + " (" + itemCount + "개 메뉴)"
                : "현재 선택된 탭: " + label;
        }

        if (shouldFocus) {
            targetTab.focus();
        }
    }

    tablist.addEventListener("click", function (event) {
        const tab = event.target.closest('[role="tab"]');
        if (tab && tabs.includes(tab)) {
            activateTab(tab, false);
        }
    });

    tablist.addEventListener("keydown", function (event) {
        const currentTab = event.target.closest('[role="tab"]');
        if (!currentTab || !tabs.includes(currentTab)) {
            return;
        }
        const currentIndex = tabs.indexOf(currentTab);
        let nextIndex = -1;

        if (event.key === "ArrowRight") {
            nextIndex = (currentIndex + 1) % tabs.length;
        } else if (event.key === "ArrowLeft") {
            nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        } else if (event.key === "Home") {
            nextIndex = 0;
        } else if (event.key === "End") {
            nextIndex = tabs.length - 1;
        }

        if (nextIndex !== -1) {
            event.preventDefault();
            activateTab(tabs[nextIndex], true);
        }
    });

    const initialTab = tabs.find(function (tab) {
        return tab.getAttribute("aria-selected") === "true";
    }) || tabs[0];
    activateTab(initialTab, false);
}

// ==================================================
// 재사용 UI 컴포넌트 2: 아코디언 (Accordion)
// ==================================================
function initAccordion(container) {
    const triggers = Array.from(container.querySelectorAll(".accordion-trigger"));
    const statusElement = container.querySelector("[data-accordion-status]");

    if (triggers.length === 0) {
        return;
    }

    function updateStatus() {
        if (!statusElement) {
            return;
        }
        const openCount = triggers.filter(function (trigger) {
            return trigger.getAttribute("aria-expanded") === "true";
        }).length;
        statusElement.textContent = "전체 " + triggers.length + "개 질문 중 " + openCount + "개 열림";
    }

    function setItemOpen(trigger, isOpen) {
        const item = trigger.closest(".accordion-item");
        const stateBadge = trigger.querySelector(".accordion-state");
        const panelId = trigger.getAttribute("aria-controls");
        const panel = panelId ? document.getElementById(panelId) : null;

        trigger.setAttribute("aria-expanded", String(isOpen));
        if (item) {
            item.classList.toggle("is-open", isOpen);
        }
        if (stateBadge) {
            stateBadge.textContent = isOpen ? "− 접기" : "+ 펼치기";
        }
        if (panel) {
            panel.hidden = !isOpen;
        }
        updateStatus();
    }

    container.addEventListener("click", function (event) {
        const trigger = event.target.closest(".accordion-trigger");
        if (!trigger || !triggers.includes(trigger)) {
            return;
        }
        const isOpen = trigger.getAttribute("aria-expanded") === "true";
        setItemOpen(trigger, !isOpen);
    });

    container.addEventListener("keydown", function (event) {
        const trigger = event.target.closest(".accordion-trigger");
        if (!trigger || !triggers.includes(trigger)) {
            return;
        }
        const currentIndex = triggers.indexOf(trigger);
        let nextIndex = -1;

        if (event.key === "ArrowDown") {
            nextIndex = (currentIndex + 1) % triggers.length;
        } else if (event.key === "ArrowUp") {
            nextIndex = (currentIndex - 1 + triggers.length) % triggers.length;
        } else if (event.key === "Home") {
            nextIndex = 0;
        } else if (event.key === "End") {
            nextIndex = triggers.length - 1;
        }

        if (nextIndex !== -1) {
            event.preventDefault();
            triggers[nextIndex].focus();
        }
    });

    triggers.forEach(function (trigger) {
        setItemOpen(trigger, trigger.getAttribute("aria-expanded") === "true");
    });
}

// ==================================================
// 재사용 UI 컴포넌트 3: 모달 (Modal)
// ==================================================
function createModalController(modalElement) {
    if (!modalElement) {
        return null;
    }

    const dialog = modalElement.querySelector(".modal-dialog");
    const titleElement = modalElement.querySelector("#modalTitle");
    const descriptionElement = modalElement.querySelector("#modalDescription");
    const detailElement = modalElement.querySelector("#modalDetail");
    const cancelButton = modalElement.querySelector("#modalCancelButton");
    const confirmButton = modalElement.querySelector("#modalConfirmButton");
    const focusableSelector = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    let lastFocusedElement = null;
    let fallbackFocusElement = null;
    let onConfirmCallback = null;

    function getBackgroundElements() {
        return Array.from(document.body.children).filter(function (element) {
            return element !== modalElement && element.tagName !== "SCRIPT";
        });
    }

    function getFocusableElements() {
        return Array.from(dialog.querySelectorAll(focusableSelector)).filter(function (element) {
            return !element.hidden && element.offsetParent !== null;
        });
    }

    function isOpen() {
        return !modalElement.hidden;
    }

    function close(options) {
        if (!isOpen()) {
            return;
        }
        const settings = options || {};
        const shouldRestoreFocus = settings.restoreFocus !== false;
        const restoreTarget = lastFocusedElement;
        const fallbackTarget = fallbackFocusElement;

        modalElement.hidden = true;
        document.body.classList.remove("is-modal-open");
        getBackgroundElements().forEach(function (element) {
            element.inert = false;
        });

        lastFocusedElement = null;
        fallbackFocusElement = null;
        onConfirmCallback = null;

        if (shouldRestoreFocus) {
            if (restoreTarget && document.body.contains(restoreTarget) && restoreTarget.offsetParent !== null) {
                restoreTarget.focus();
            } else if (fallbackTarget && document.body.contains(fallbackTarget)) {
                fallbackTarget.focus();
            }
        }
    }

    function open(config) {
        const options = config || {};
        lastFocusedElement = options.triggerElement || document.activeElement;
        fallbackFocusElement = options.fallbackFocus || null;
        onConfirmCallback = typeof options.onConfirm === "function" ? options.onConfirm : null;

        titleElement.textContent = options.title || "";
        descriptionElement.textContent = options.description || "";

        detailElement.textContent = "";
        if (Array.isArray(options.details) && options.details.length > 0) {
            options.details.forEach(function (entry) {
                const term = document.createElement("dt");
                const value = document.createElement("dd");
                term.textContent = entry.label;
                value.textContent = entry.value;
                detailElement.appendChild(term);
                detailElement.appendChild(value);
            });
            detailElement.hidden = false;
        } else {
            detailElement.hidden = true;
        }

        cancelButton.textContent = options.cancelText || "닫기";

        if (options.confirmText) {
            confirmButton.textContent = options.confirmText;
            confirmButton.hidden = false;
            confirmButton.classList.toggle("is-danger", Boolean(options.isDanger));
        } else {
            confirmButton.textContent = "";
            confirmButton.hidden = true;
            confirmButton.classList.remove("is-danger");
        }

        getBackgroundElements().forEach(function (element) {
            element.inert = true;
        });
        modalElement.hidden = false;
        document.body.classList.add("is-modal-open");

        // 파괴적 확인 동작의 오작동을 막기 위해 안전한 취소/닫기 버튼으로 초점 이동
        cancelButton.focus();
    }

    modalElement.addEventListener("click", function (event) {
        if (event.target.closest("[data-modal-close]")) {
            close({ restoreFocus: true });
        }
    });

    confirmButton.addEventListener("click", function () {
        const callback = onConfirmCallback;
        close({ restoreFocus: false });
        if (callback) {
            callback();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (!isOpen()) {
            return;
        }

        if (event.key === "Escape") {
            event.preventDefault();
            close({ restoreFocus: true });
            return;
        }

        if (event.key === "Tab") {
            const focusable = getFocusableElements();
            if (focusable.length === 0) {
                event.preventDefault();
                dialog.focus();
                return;
            }
            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (event.shiftKey) {
                if (document.activeElement === first || !dialog.contains(document.activeElement)) {
                    event.preventDefault();
                    last.focus();
                }
            } else if (document.activeElement === last || !dialog.contains(document.activeElement)) {
                event.preventDefault();
                first.focus();
            }
        }
    });

    return {
        open: open,
        close: close,
        isOpen: isOpen
    };
}

// 공통 UI 컴포넌트 일괄 초기화
document.querySelectorAll("[data-tabs]").forEach(initTabs);
document.querySelectorAll("[data-accordion]").forEach(initAccordion);
const recordModal = createModalController(document.querySelector("#recordModal"));

// 필요한 요소 선택
const recommendForm = document.querySelector("#recommend-form");
const categorySelect = document.querySelector("#category");
const spicySelect = document.querySelector("#spicy");
const categoryHint = document.querySelector("#categoryHint");
const spicyHint = document.querySelector("#spicyHint");
const categorySummary = document.querySelector("#categorySummary");
const spicySummary = document.querySelector("#spicySummary");
const completedSummary = document.querySelector("#completedSummary");
const recommendMessage = document.querySelector("#recommendMessage");
const noResultMessage = document.querySelector("#noResultMessage");
const flowPanels = document.querySelectorAll(".flow-panel");
const steps = document.querySelectorAll("#input .steps li");
const emailForm = document.querySelector("#email-form");
const emailInput = document.querySelector("#email");
const emailHint = document.querySelector("#emailHint");
const emailButton = document.querySelector("#emailButton");
const emailMessage = document.querySelector("#emailMessage");
const favoriteButton = document.querySelector("#favoriteButton");
const favoriteMessage = document.querySelector("#favoriteMessage");
const favoritesTitle = document.querySelector("#favoritesTitle");
const favoriteCount = document.querySelector("#favoriteCount");
const favoriteList = document.querySelector("#favoriteList");
const emptyFavorites = document.querySelector("#emptyFavorites");
const favoritesMessage = document.querySelector("#favoritesMessage");
const storageMessage = document.querySelector("#storageMessage");
const favoriteStorageKey = "today-menu-favorites";
let currentStep = 0;
let currentRecommendation = null;
let favorites = [];

// 종류별 추천 메뉴와 매운맛 정보
const menus = {
    korean: [
        { name: "김치찌개", spicy: "hot" },
        { name: "된장찌개", spicy: "mild" },
        { name: "순두부찌개", spicy: "hot" },
        { name: "비빔밥", spicy: "mild" },
        { name: "제육볶음", spicy: "hot" }
    ],
    western: [
        { name: "파스타", spicy: "mild" },
        { name: "피자", spicy: "mild" },
        { name: "햄버거", spicy: "mild" },
        { name: "돈가스", spicy: "mild" },
        { name: "오므라이스", spicy: "mild" }
    ],
    japanese: [
        { name: "초밥", spicy: "mild" },
        { name: "우동", spicy: "mild" },
        { name: "소바", spicy: "mild" },
        { name: "규동", spicy: "mild" },
        { name: "매운 라멘", spicy: "hot" }
    ],
    snack: [
        { name: "떡볶이", spicy: "hot" },
        { name: "김밥", spicy: "mild" },
        { name: "라면", spicy: "hot" },
        { name: "순대", spicy: "mild" },
        { name: "튀김", spicy: "mild" }
    ]
};
const categoryNames = {
    all: "상관없음",
    korean: "한식",
    western: "양식",
    japanese: "일식",
    snack: "분식"
};
const spicyNames = {
    all: "상관없음",
    mild: "매운 음식 제외",
    hot: "매운 음식 선호"
};

// 선택한 음식 종류와 매운맛에 맞는 메뉴를 돌려주는 함수
function getFoods(category, spicy) {
    let foods = menus[category];

    if (category === "all") {
        foods = menus.korean.concat(menus.western, menus.japanese, menus.snack);
    }

    return foods.filter(function (food) {
        return spicy === "all" || food.spicy === spicy;
    });
}

// 현재 단계의 화면과 진행 표시를 바꾸고 제목으로 이동하는 함수
function showStep(step) {
    currentStep = step;

    flowPanels.forEach(function (panel, index) {
        panel.hidden = index !== step;
    });

    steps.forEach(function (item, index) {
        if (index === step) {
            item.setAttribute("aria-current", "step");
        } else {
            item.removeAttribute("aria-current");
        }
    });

    flowPanels[step].querySelector("h3").focus();
}

// 필수 선택이 빠지면 항목 아래에 수정 방법을 표시하는 함수
function validateSelection(select, hint, errorMessage) {
    const isValid = select.value !== "";
    select.classList.toggle("is-invalid", !isValid);
    if (isValid) {
        select.removeAttribute("aria-invalid");
    } else {
        select.setAttribute("aria-invalid", "true");
    }
    hint.textContent = isValid ? "" : errorMessage;
    hint.hidden = isValid;
    return isValid;
}

// 두 항목을 모두 선택했을 때만 확인 화면으로 이동하는 함수
function handleSubmit(event) {
    event.preventDefault();
    if (currentStep !== 1) {
        return;
    }

    const categoryValid = validateSelection(categorySelect, categoryHint, "[오류] 음식 종류를 선택해 주세요.");
    const spicyValid = validateSelection(spicySelect, spicyHint, "[오류] 매운맛 선호를 선택해 주세요.");

    if (!categoryValid) {
        categorySelect.focus();
        return;
    }
    if (!spicyValid) {
        spicySelect.focus();
        return;
    }

    categorySummary.textContent = categoryNames[categorySelect.value];
    spicySummary.textContent = spicyNames[spicySelect.value];
    noResultMessage.hidden = true;
    showStep(2);
}

// 조건에 맞는 메뉴가 있으면 하나를 골라 완료 화면에 표시하는 함수
function handleRecommend() {
    if (currentStep !== 2) {
        return;
    }

    const foods = getFoods(categorySelect.value, spicySelect.value);
    if (foods.length === 0) {
        noResultMessage.hidden = false;
        document.querySelector("#editButton").focus();
        return;
    }

    const index = Math.floor(Math.random() * foods.length);
    currentRecommendation = {
        name: foods[index].name,
        category: categorySelect.value,
        spicy: spicySelect.value
    };
    completedSummary.textContent = "선택한 취향: " + categoryNames[categorySelect.value] + " · " + spicyNames[spicySelect.value];
    recommendMessage.textContent = "오늘의 추천 메뉴는 \"" + foods[index].name + "\"입니다.";
    setStatusMessage(favoriteMessage, "info", "");
    updateFavoriteButton();
    showStep(3);
}

// 다시 시작하면 현재 추천만 초기화하고 찜 목록은 유지하는 함수
function handleRestart() {
    recommendForm.reset();
    emailForm.reset();
    handleEmailInput();
    categorySelect.classList.remove("is-invalid");
    spicySelect.classList.remove("is-invalid");
    categorySelect.removeAttribute("aria-invalid");
    spicySelect.removeAttribute("aria-invalid");
    categoryHint.textContent = "";
    spicyHint.textContent = "";
    categoryHint.hidden = true;
    spicyHint.hidden = true;
    noResultMessage.hidden = true;
    categorySummary.textContent = "";
    spicySummary.textContent = "";
    completedSummary.textContent = "";
    recommendMessage.textContent = "";
    currentRecommendation = null;
    setStatusMessage(favoriteMessage, "info", "");
    updateFavoriteButton();
    showStep(0);
}

// 브라우저에 저장한 찜 목록을 읽고 메뉴와 선택값이 올바른지 확인하는 함수
function loadFavorites() {
    try {
        const savedFavorites = JSON.parse(localStorage.getItem(favoriteStorageKey) || "[]");
        const isValid = Array.isArray(savedFavorites) && savedFavorites.every(function (favorite) {
            return favorite !== null &&
                Object.keys(categoryNames).includes(favorite.category) &&
                Object.keys(spicyNames).includes(favorite.spicy) &&
                getFoods(favorite.category, favorite.spicy).some(function (food) {
                    return food.name === favorite.name;
                });
        });
        if (!isValid) {
            throw new Error("저장한 메뉴 정보가 올바르지 않습니다.");
        }
        favorites = savedFavorites;
    } catch (error) {
        storageMessage.textContent = "[오류] 찜 목록을 불러오지 못했어요. 새로고침하거나 메뉴를 다시 찜해 주세요.";
        storageMessage.hidden = false;
    }
}

// 저장에 성공했을 때만 찜 목록을 바꾸는 함수
function saveFavorites(nextFavorites) {
    try {
        localStorage.setItem(favoriteStorageKey, JSON.stringify(nextFavorites));
        favorites = nextFavorites;
        storageMessage.textContent = "";
        storageMessage.hidden = true;
        return true;
    } catch (error) {
        storageMessage.textContent = "[오류] 변경 내용을 저장하지 못했어요. 브라우저 저장 설정을 확인하고 다시 눌러 주세요.";
        storageMessage.hidden = false;
        return false;
    }
}

// 같은 메뉴는 한 번만 찜할 수 있도록 버튼 상태를 바꾸는 함수
function updateFavoriteButton() {
    const isSaved = currentRecommendation !== null && favorites.some(function (favorite) {
        return favorite.name === currentRecommendation.name;
    });
    favoriteButton.disabled = currentRecommendation === null || isSaved;
    favoriteButton.textContent = isSaved ? "이미 찜한 메뉴" : "이 메뉴 찜하기";
}

// 찜 목록과 개수를 갱신하고, 비어 있으면 추천 시작을 안내하는 함수
function renderFavorites() {
    if (!favoriteList) {
        return;
    }
    favoriteList.textContent = "";
    favoriteList.hidden = false;
    favoriteCount.textContent = favorites.length;
    emptyFavorites.hidden = favorites.length !== 0;

    favorites.forEach(function (favorite) {
        const item = document.createElement("li");
        const title = document.createElement("h3");
        const summary = document.createElement("p");
        const buttons = document.createElement("div");
        const viewButton = document.createElement("button");
        const removeButton = document.createElement("button");

        title.textContent = favorite.name;
        summary.textContent = "선택한 취향: " + categoryNames[favorite.category] + " · " + spicyNames[favorite.spicy];
        buttons.className = "flow-buttons";
        viewButton.type = "button";
        viewButton.textContent = "다시 보기";
        viewButton.setAttribute("aria-label", favorite.name + " 상세 모달 열기");
        viewButton.addEventListener("click", function () {
            showFavoriteModal(favorite, viewButton);
        });
        removeButton.type = "button";
        removeButton.className = "secondary";
        removeButton.textContent = "찜 해제";
        removeButton.setAttribute("aria-label", favorite.name + " 찜 해제 확인");
        removeButton.addEventListener("click", function () {
            confirmRemoveFavorite(favorite, removeButton);
        });

        buttons.appendChild(viewButton);
        buttons.appendChild(removeButton);
        item.appendChild(title);
        item.appendChild(summary);
        item.appendChild(buttons);
        favoriteList.appendChild(item);
    });
}

// 추천 결과를 찜 목록에 추가하고 저장 결과를 안내하는 함수
function handleFavorite() {
    if (currentStep !== 3 || currentRecommendation === null) {
        return;
    }
    const isSaved = favorites.some(function (favorite) {
        return favorite.name === currentRecommendation.name;
    });
    if (isSaved) {
        setStatusMessage(favoriteMessage, "info", "[안내] 이미 찜한 메뉴예요. '찜한 메뉴 보기'에서 다시 볼 수 있어요.");
        return;
    }
    if (!saveFavorites(favorites.concat(currentRecommendation))) {
        setStatusMessage(favoriteMessage, "info", "");
        return;
    }
    updateFavoriteButton();
    setStatusMessage(favoriteMessage, "success", "[완료] \"" + currentRecommendation.name + "\" 메뉴를 찜했어요. '찜한 메뉴 보기'에서 확인해 주세요.");
    document.querySelector("#viewFavoritesButton").focus();
}

// 공통 모달로 찜할 당시의 메뉴와 선택값을 보여주는 함수
function showFavoriteModal(favorite, triggerButton) {
    if (!recordModal) {
        return;
    }
    setStatusMessage(favoritesMessage, "info", "");
    recordModal.open({
        title: favorite.name,
        description: "찜할 때 선택한 취향 정보예요.",
        details: [
            { label: "음식 종류", value: categoryNames[favorite.category] },
            { label: "매운맛 선호", value: spicyNames[favorite.spicy] }
        ],
        cancelText: "닫기",
        triggerElement: triggerButton,
        fallbackFocus: favoritesTitle
    });
}

// 공통 모달로 찜 해제 전 확인을 받는 함수
function confirmRemoveFavorite(favorite, triggerButton) {
    if (!recordModal) {
        removeFavorite(favorite.name);
        return;
    }
    recordModal.open({
        title: "찜 해제 확인",
        description: "\"" + favorite.name + "\" 메뉴를 찜한 목록에서 해제할까요?",
        details: [
            { label: "선택한 취향", value: categoryNames[favorite.category] + " · " + spicyNames[favorite.spicy] }
        ],
        cancelText: "취소",
        confirmText: "찜 해제하기",
        isDanger: true,
        triggerElement: triggerButton,
        fallbackFocus: favoritesTitle,
        onConfirm: function () {
            removeFavorite(favorite.name);
        }
    });
}

// 찜한 메뉴를 해제하고 완료 화면의 찜 버튼도 함께 갱신하는 함수
function removeFavorite(name) {
    const nextFavorites = favorites.filter(function (favorite) {
        return favorite.name !== name;
    });
    if (!saveFavorites(nextFavorites)) {
        favoritesTitle.focus();
        return;
    }
    renderFavorites();
    setStatusMessage(favoritesMessage, "success", "[완료] \"" + name + "\" 찜을 해제했어요.");
    favoritesTitle.focus();
}

// 이메일 형식을 검사하고 안내 문구와 버튼 상태를 바꾸는 함수
function handleEmailInput() {
    const isEmpty = emailInput.value.trim() === "";
    const isValid = emailInput.validity.valid;
    emailInput.classList.toggle("is-invalid", !isEmpty && !isValid);
    emailHint.classList.toggle("is-invalid", !isEmpty && !isValid);
    if (!isEmpty && !isValid) {
        emailInput.setAttribute("aria-invalid", "true");
    } else {
        emailInput.removeAttribute("aria-invalid");
    }
    emailHint.hidden = isEmpty || isValid;
    emailHint.textContent = (isEmpty || isValid)
        ? ""
        : "[오류] 이메일 형식이 올바르지 않아요. 예: name@example.com 형식으로 입력해 주세요.";
    emailButton.disabled = false;
    emailButton.textContent = "이메일로 추천받기";
    setStatusMessage(emailMessage, "info", "");
}

// 이메일 신청을 처리하는 함수
function handleEmailSubmit(event) {
    event.preventDefault();
    if (currentStep !== 3) {
        return;
    }
    const trimmed = emailInput.value.trim();
    if (trimmed === "" || !emailInput.validity.valid) {
        emailHint.hidden = false;
        emailHint.textContent = trimmed === ""
            ? "[오류] 이메일 주소를 입력해 주세요. 예: name@example.com"
            : "[오류] 이메일 형식이 올바르지 않아요. 예: name@example.com 형식으로 입력해 주세요.";
        emailHint.classList.add("is-invalid");
        emailInput.classList.add("is-invalid");
        emailInput.setAttribute("aria-invalid", "true");
        emailInput.focus();
        return;
    }

    emailHint.textContent = "";
    emailHint.hidden = true;
    const summaryText = categoryNames[categorySelect.value] + " · " + spicyNames[spicySelect.value];
    setStatusMessage(
        emailMessage,
        "success",
        "[완료] " + trimmed + " 주소로 '" + summaryText + "' 취향 추천 신청이 접수되었어요."
    );
    emailButton.textContent = "신청 완료";
    emailButton.disabled = true;
    document.querySelector("#restartButton").focus();
}

// 메뉴 추천 페이지(recommend.html)
if (recommendForm) {
    emailInput.addEventListener("input", handleEmailInput);
    favoriteButton.addEventListener("click", handleFavorite);
    emailForm.addEventListener("submit", handleEmailSubmit);
    recommendForm.addEventListener("submit", handleSubmit);
    document.querySelector("#startButton").addEventListener("click", function () {
        showStep(1);
    });
    document.querySelector("#previousButton").addEventListener("click", function () {
        showStep(0);
    });
    document.querySelector("#editButton").addEventListener("click", function () {
        noResultMessage.hidden = true;
        showStep(1);
    });
    document.querySelector("#recommendButton").addEventListener("click", handleRecommend);
    document.querySelector("#restartButton").addEventListener("click", handleRestart);
    categorySelect.addEventListener("change", function () {
        validateSelection(categorySelect, categoryHint, "[오류] 음식 종류를 선택해 주세요.");
    });
    spicySelect.addEventListener("change", function () {
        validateSelection(spicySelect, spicyHint, "[오류] 매운맛 선호를 선택해 주세요.");
    });
    loadFavorites();
    updateFavoriteButton();
}

// 내 기록 페이지(my.html)의 찜한 메뉴
if (favoriteList) {
    loadFavorites();
    renderFavorites();
}

// 오늘의 식사 기록에 필요한 요소 선택
const mealForm = document.querySelector("#meal-form");
const mealStartButton = document.querySelector("#mealStartButton");
const mealViewButton = document.querySelector("#mealViewButton");
const mealRecordsPanel = document.querySelector("#mealRecordsPanel");
const mealCancelButton = document.querySelector("#mealCancelButton");
const mealRecordsTitle = document.querySelector("#mealRecordsTitle");
const mealSteps = document.querySelectorAll(".meal-steps li");
const mealNameInput = document.querySelector("#mealName");
const mealNameError = document.querySelector("#mealNameError");
const mealRatingField = document.querySelector("#mealRating");
const mealRatingError = document.querySelector("#mealRatingError");
const mealRatingInputs = document.querySelectorAll("input[name=mealRating]");
const mealNameStatus = document.querySelector("#mealNameStatus");
const mealReasonStatus = document.querySelector("#mealReasonStatus");
const mealReasonArea = document.querySelector("#mealReasonArea");
const mealReasonInput = document.querySelector("#mealReason");
const mealReasonError = document.querySelector("#mealReasonError");
const mealSubmitButton = document.querySelector("#mealSubmitButton");
const mealResetButton = document.querySelector("#mealResetButton");
const mealMessage = document.querySelector("#mealMessage");
const mealRecordsList = document.querySelector("#mealRecords");
const emptyMeals = document.querySelector("#emptyMeals");
const mealCount = document.querySelector("#mealCount");
const mealFilterButtons = document.querySelectorAll(".filter");
const mealStorageKey = "today-meal-records";
const mealDraftKey = "today-meal-draft-v1";
const mealDraftStatus = document.querySelector("#mealDraftStatus");
const mealDraftDiscard = document.querySelector("#mealDraftDiscard");
const mealRatingNames = {
    good: "좋았어요",
    normal: "보통이에요",
    bad: "아쉬웠어요"
};
let mealRecords = [];
let isMealSubmitting = false;
let mealFilter = "all";
let currentMealStep = 0;
let mealDraftCleanupPending = false;
let hasKnownMealDraft = false;

// 접근 불가(알 수 없음)와 실제로 읽거나 쓴 복구 가능한 초안을 구분한다.
function readMealDraftData() {
    const raw = sessionStorage.getItem(mealDraftKey);
    hasKnownMealDraft = false;
    const draft = JSON.parse(raw);
    hasKnownMealDraft = Boolean(draft && draft.version === 1 &&
        draft.step !== 0 && draft.step !== 2 &&
        typeof draft.name === "string" && typeof draft.reason === "string");
    return draft;
}

function setMealDraftNotice(message, canDiscard) {
    // 같은 안내를 매 입력마다 다시 읽지 않도록 실제 변경 때만 갱신
    if (mealDraftStatus.textContent !== message) {
        mealDraftStatus.textContent = message;
    }
    mealDraftDiscard.hidden = !canDiscard;
}

function saveMealDraft(pendingRecord) {
    if (currentMealStep !== 1) {
        return true;
    }
    const draft = {
        version: 1,
        name: mealNameInput.value,
        rating: getMealRating(),
        reason: mealReasonInput.value,
        step: currentMealStep
    };
    if (!draft.name && !draft.rating && !draft.reason) {
        return clearMealDraft();
    }
    if (pendingRecord) {
        draft.pendingRecord = pendingRecord;
    }
    try {
        sessionStorage.setItem(mealDraftKey, JSON.stringify(draft));
        hasKnownMealDraft = true;
        setMealDraftNotice("작성 내용을 임시 보관했어요.", true);
        return true;
    } catch (error) {
        setMealDraftNotice("임시 보관하지 못했어요. 새로고침하면 입력이 사라질 수 있어요.", true);
        return false;
    }
}

function readMealDraft() {
    try {
        const draft = readMealDraftData();
        if (!draft || draft.version !== 1 || draft.step === 0 || draft.step === 2) {
            return null;
        }
        if (typeof draft.name !== "string" || typeof draft.reason !== "string") {
            throw new Error("잘못된 임시 내용");
        }
        // 완료 직전 확인표는 기록 형식을 바꾸지 않고 저장/정리의 부분 실패를 구분한다.
        if (draft.pendingRecord) {
            const pending = draft.pendingRecord;
            const saved = readMealRecords()[pending.index];
            if (Number.isInteger(pending.index) && saved &&
                saved.name === pending.name && saved.rating === pending.rating && saved.reason === pending.reason) {
                mealDraftCleanupPending = !clearMealDraft();
                return null;
            }
        }
        return draft;
    } catch (error) {
        setMealDraftNotice("임시 내용을 불러오지 못했어요.", true);
        return null;
    }
}

function restoreMealDraft() {
    const draft = readMealDraft();
    if (!draft) {
        return;
    }
    mealNameInput.value = draft.name;
    mealReasonInput.value = draft.reason;
    mealRatingInputs.forEach(function (input) {
        input.checked = input.value === draft.rating;
    });
    toggleMealReason();
    updateMealStatus(mealNameInput, mealNameStatus, 2, 30);
    updateMealStatus(mealReasonInput, mealReasonStatus, 10, 100);
    // 미완성 입력과 잘못된 단계는 작성 화면에서 수정할 수 있게 한다.
    showMealStep(1, false);
    setMealDraftNotice("작성 중인 내용을 불러왔어요.", true);
}

function clearMealDraft() {
    try {
        readMealDraftData();
    } catch (error) {
        // 읽을 수 없어도 이미 확인한 초안의 존재는 잊지 않는다.
    }
    try {
        sessionStorage.removeItem(mealDraftKey);
        hasKnownMealDraft = false;
        mealDraftCleanupPending = false;
        setMealDraftNotice("", false);
        return true;
    } catch (error) {
        // 삭제만 막힌 경우 값 없는 시작 단계로 덮어써 이전 초안 복구를 막는다.
        try {
            sessionStorage.setItem(mealDraftKey, JSON.stringify({ version: 1, step: 0 }));
            hasKnownMealDraft = false;
            mealDraftCleanupPending = false;
            setMealDraftNotice("임시 보관함 정리를 다시 시도해 주세요.", false);
            return true;
        } catch (writeError) {
            if (!hasKnownMealDraft) {
                // 없는/확인하지 못한 초안 때문에 기존 작성 기능을 막지 않는다.
                setMealDraftNotice("임시 보관하지 못했어요. 새로고침하면 입력이 사라질 수 있어요.", false);
                return true;
            }
            setMealDraftNotice("임시 내용을 지우지 못했어요. 다시 시도해 주세요.", true);
            return false;
        }
    }
}

// 개별 입력 항목 오류 표시를 갱신하는 함수
function setFieldError(target, errorElement, message) {
    const hasError = Boolean(message);
    target.classList.toggle("is-invalid", hasError);
    if (hasError) {
        target.setAttribute("aria-invalid", "true");
    } else {
        target.removeAttribute("aria-invalid");
    }
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.hidden = !hasError;
    }
}

// 시작, 입력, 기록 보기 중 현재 단계에 해당하는 영역만 표시하는 함수
function showMealStep(step, saveDraft = true) {
    currentMealStep = step;
    const isOpen = step === 1;
    mealSteps.forEach(function (item, index) {
        if (index === step) {
            item.setAttribute("aria-current", "step");
        } else {
            item.removeAttribute("aria-current");
        }
    });
    mealForm.hidden = !isOpen;
    mealRecordsPanel.hidden = step !== 2;
    mealViewButton.hidden = step !== 0;
    mealStartButton.hidden = isOpen;
    mealStartButton.setAttribute("aria-expanded", String(isOpen));
    setMealSubmitting(false);
    if (isOpen) {
        mealNameInput.focus();
    } else if (step === 2) {
        mealRecordsTitle.focus();
    } else {
        mealStartButton.focus();
    }
    if (saveDraft && step === 1) {
        saveMealDraft();
    }
}

// 선택한 만족도를 읽는 함수
function getMealRating() {
    const selected = document.querySelector("input[name=mealRating]:checked");
    return selected ? selected.value : "";
}

// 입력 중 글자 수와 충족 여부를 색상뿐 아니라 문구·기호로 함께 표시
function updateMealStatus(input, status, minimum, maximum) {
    const length = input.value.trim().length;
    const isValid = length >= minimum && length <= maximum;
    status.hidden = length === 0;
    status.classList.toggle("is-complete", isValid);
    if (length === 0) {
        status.textContent = "";
    } else if (isValid) {
        status.textContent = "✓ " + length + " / " + maximum + "자 (입력 가능)";
    } else if (length < minimum) {
        status.textContent = length + " / " + maximum + "자 (" + minimum + "자 이상 필요)";
    } else {
        status.textContent = length + " / " + maximum + "자 (" + maximum + "자 이하 필요)";
    }
}

// 저장할 때 입력 길이를 검사하는 함수
function validateMealText(input, errorElement, minimum, maximum, errorText) {
    const length = input.value.trim().length;
    const isValid = length >= minimum && length <= maximum;
    setFieldError(input, errorElement, isValid ? "" : errorText);
    return isValid;
}

// 아쉬웠어요를 선택한 경우에만 이유를 표시하고 입력을 활성화하는 함수
function toggleMealReason() {
    const isBad = getMealRating() === "bad";
    mealReasonArea.hidden = !isBad;
    mealReasonInput.disabled = !isBad;
    if (!isBad) {
        setFieldError(mealReasonInput, mealReasonError, "");
    }
    setFieldError(mealRatingField, mealRatingError, "");
    setStatusMessage(mealMessage, "info", "");
}

// 저장된 식사 기록 중 선택한 만족도에 맞는 것만 텍스트로 표시하는 함수
function renderMealRecords() {
    mealRecordsList.textContent = "";
    let shownCount = 0;
    mealRecords.forEach(function (meal, index) {
        if (mealFilter !== "all" && meal.rating !== mealFilter) {
            return;
        }
        shownCount = shownCount + 1;
        const item = document.createElement("li");
        const title = document.createElement("h4");
        const description = document.createElement("p");
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "ghost";
        deleteButton.textContent = "삭제";
        deleteButton.disabled = isMealSubmitting;
        deleteButton.setAttribute("aria-label", meal.name + " 식사 기록 삭제 확인");
        deleteButton.addEventListener("click", function () {
            confirmRemoveMealRecord(meal, index, deleteButton);
        });
        title.textContent = meal.name;
        description.textContent = mealRatingNames[meal.rating] + (meal.reason ? " · " + meal.reason : "");
        item.appendChild(title);
        item.appendChild(description);
        item.appendChild(deleteButton);
        mealRecordsList.appendChild(item);
    });

    // 전체 기록이 없는 경우와 필터 결과만 없는 경우를 나누어 안내
    if (mealRecords.length === 0) {
        emptyMeals.textContent = "아직 식사 기록이 없어요.";
    } else if (shownCount === 0) {
        emptyMeals.textContent = "‘" + mealRatingNames[mealFilter] + "’ 기록이 없어요.";
    }
    emptyMeals.hidden = shownCount !== 0;
    mealCount.hidden = shownCount === 0;
    mealCount.textContent = "전체 " + mealRecords.length + "개 중 " + shownCount + "개 표시";
}

// 필터 버튼의 선택 표시와 aria-pressed를 바꾸고 목록을 다시 그리는 함수
function handleMealFilter(event) {
    mealFilter = event.currentTarget.dataset.filter;
    mealFilterButtons.forEach(function (button) {
        const isSelected = button.dataset.filter === mealFilter;
        button.classList.toggle("is-active", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
    });
    setStatusMessage(mealMessage, "info", "");
    renderMealRecords();
}

// 공통 모달로 식사 기록 삭제 전 확인을 받는 함수
function confirmRemoveMealRecord(meal, index, triggerButton) {
    if (isMealSubmitting) {
        return;
    }
    if (!recordModal) {
        removeMealRecord(index);
        return;
    }
    const details = [
        { label: "만족도", value: mealRatingNames[meal.rating] }
    ];
    if (meal.reason) {
        details.push({ label: "아쉬웠던 이유", value: meal.reason });
    }
    recordModal.open({
        title: "식사 기록 삭제 확인",
        description: "\"" + meal.name + "\" 식사 기록을 삭제할까요? 삭제한 기록은 복구할 수 없어요.",
        details: details,
        cancelText: "취소",
        confirmText: "기록 삭제하기",
        isDanger: true,
        triggerElement: triggerButton,
        fallbackFocus: mealRecordsTitle,
        onConfirm: function () {
            removeMealRecord(index);
        }
    });
}

// 선택한 기록만 삭제하고 저장에 실패하면 기존 목록을 유지하는 함수
function removeMealRecord(index) {
    if (isMealSubmitting) {
        return;
    }
    // 정리되지 않은 완료 초안의 확인 근거가 삭제되어 다시 복구되는 것을 막는다.
    if (mealDraftCleanupPending && !clearMealDraft()) {
        setStatusMessage(mealMessage, "error", "임시 내용 정리 후 다시 삭제해 주세요.");
        mealRecordsTitle.focus();
        return;
    }
    const nextMeals = mealRecords.filter(function (meal, mealIndex) {
        return mealIndex !== index;
    });
    try {
        localStorage.setItem(mealStorageKey, JSON.stringify(nextMeals));
        const name = mealRecords[index].name;
        mealRecords = nextMeals;
        renderMealRecords();
        setStatusMessage(mealMessage, "success", "[완료] \"" + name + "\" 식사 기록을 삭제했어요.");
        mealRecordsTitle.focus();
    } catch (error) {
        setStatusMessage(mealMessage, "error", "[오류] 삭제하지 못했어요. 기록은 유지됩니다. 브라우저 저장 공간과 설정을 확인한 후 다시 시도해 주세요.");
        mealRecordsTitle.focus();
    }
}

// 새로고침 후에도 식사 기록을 복원하는 함수
function readMealRecords() {
    const savedMeals = JSON.parse(localStorage.getItem(mealStorageKey) || "[]");
    const isValid = Array.isArray(savedMeals) && savedMeals.every(function (meal) {
        return meal !== null && typeof meal.name === "string" &&
            Object.keys(mealRatingNames).includes(meal.rating) &&
            typeof meal.reason === "string";
    });
    if (!isValid) {
        throw new Error("저장 데이터 오류");
    }
    return savedMeals;
}

function loadMealRecords() {
    try {
        mealRecords = readMealRecords();
    } catch (error) {
        setStatusMessage(mealMessage, "error", "[오류] 식사 기록을 불러오지 못했어요. 브라우저 저장 설정을 확인해 주세요.");
    }
    renderMealRecords();
}

// 제출 중 입력과 버튼을 잠가 중복 저장을 막는 함수
function setMealSubmitting(isSubmitting) {
    isMealSubmitting = isSubmitting;
    mealNameInput.disabled = isSubmitting || mealForm.hidden;
    mealRatingField.disabled = isSubmitting || mealForm.hidden;
    mealReasonInput.disabled = isSubmitting || mealForm.hidden || getMealRating() !== "bad";
    mealSubmitButton.disabled = isSubmitting;
    mealResetButton.disabled = isSubmitting;
    mealCancelButton.disabled = isSubmitting;
    mealDraftDiscard.disabled = isSubmitting;
    mealRecordsList.querySelectorAll("button").forEach(function (button) {
        button.disabled = isSubmitting;
    });
    mealSubmitButton.textContent = isSubmitting ? "저장 중…" : "식사 기록 저장";
    mealForm.setAttribute("aria-busy", String(isSubmitting));
}

// 입력 검사 후 브라우저에 저장하고 실패하면 입력값을 유지하는 함수
function handleMealSubmit(event) {
    event.preventDefault();
    if (isMealSubmitting || mealForm.hidden) {
        return;
    }
    const nameValid = validateMealText(
        mealNameInput,
        mealNameError,
        2,
        30,
        "[오류] 먹은 메뉴를 앞뒤 공백 제외 2~30자로 입력해 주세요."
    );
    const ratingValid = getMealRating() !== "";
    setFieldError(
        mealRatingField,
        mealRatingError,
        ratingValid ? "" : "[오류] 오늘 식사의 만족도를 하나 선택해 주세요."
    );
    const reasonValid = getMealRating() !== "bad" || validateMealText(
        mealReasonInput,
        mealReasonError,
        10,
        100,
        "[오류] 아쉬웠던 이유를 앞뒤 공백 제외 10~100자로 입력해 주세요."
    );
    if (!nameValid || !ratingValid || !reasonValid) {
        setStatusMessage(
            mealMessage,
            "error",
            "[오류] 입력하지 않았거나 조건에 맞지 않는 항목이 있어요. 표시된 항목을 수정해 주세요."
        );
        if (!nameValid) {
            mealNameInput.focus();
        } else if (!ratingValid) {
            mealRatingInputs[0].focus();
        } else {
            mealReasonInput.focus();
        }
        return;
    }
    const meal = {
        name: mealNameInput.value.trim(),
        rating: getMealRating(),
        reason: getMealRating() === "bad" ? mealReasonInput.value.trim() : ""
    };
    setMealSubmitting(true);
    setStatusMessage(mealMessage, "info", "[진행 중] 식사 기록을 저장하고 있어요. 잠시 기다려 주세요.");
    // 저장 진행 상태를 확인할 수 있도록 잠시 기다린 뒤 저장
    window.setTimeout(function () {
        try {
            // 읽기 실패/다른 탭의 추가 기록을 빈 목록이나 오래된 목록으로 덮어쓰지 않는다.
            const savedMeals = readMealRecords();
            const pending = { index: savedMeals.length, ...meal };
            if (!saveMealDraft(pending)) {
                try {
                    readMealDraftData();
                } catch (error) {
                    // 저장소가 처음부터 접근 불가였다면 임시 보관 없이 최종 저장한다.
                }
                // 최종 저장 전에 기존 백업을 삭제하지 않는다. 확인표를 남길 수 없는
                // 알려진 초안이 있으면 백업을 보존한 채 재시도를 기다린다.
                if (hasKnownMealDraft) {
                    throw new Error("임시 내용 확인표 저장 실패");
                }
            }
            const nextMeals = savedMeals.concat(meal);
            localStorage.setItem(mealStorageKey, JSON.stringify(nextMeals));
            mealRecords = nextMeals;
        } catch (error) {
            setMealSubmitting(false);
            saveMealDraft();
            setStatusMessage(mealMessage, "error", "[오류] 저장하지 못했어요. 입력 내용은 유지됩니다. 브라우저 저장 공간과 설정을 확인한 후 다시 저장해 주세요.");
            return;
        }
        // 최종 저장 성공 이후의 정리 실패는 저장 실패로 안내하거나 재제출하지 않는다.
        const cleared = clearMealDraft();
        mealDraftCleanupPending = !cleared;
        setMealSubmitting(false);
        resetMealFields();
        showMealStep(2, false);
        renderMealRecords();
        if (!cleared) {
            setMealDraftNotice("기록은 저장됐어요. 임시 내용 정리를 다시 시도해 주세요.", false);
        }
        setStatusMessage(mealMessage, "success", "[완료] \"" + meal.name + "\" 식사를 기록했어요. 아래 목록에서 확인해 주세요.");
    }, 700);
}

// 다시 작성하면 입력값과 안내 문구, 조건부 영역을 함께 초기화하는 함수
function handleMealReset(event) {
    // reset 이벤트는 기본값 복원보다 먼저 발생하므로 직접 초기화하고 재저장을 막는다.
    event.preventDefault();
    if (isMealSubmitting) {
        return;
    }
    startFreshMeal(1);
}

function startFreshMeal(step) {
    if (isMealSubmitting || !clearMealDraft()) {
        return;
    }
    resetMealFields();
    showMealStep(step, false);
}

function resetMealFields() {
    mealNameInput.value = "";
    mealReasonInput.value = "";
    mealRatingInputs.forEach(function (input) {
        input.checked = false;
    });
    setFieldError(mealNameInput, mealNameError, "");
    setFieldError(mealRatingField, mealRatingError, "");
    setFieldError(mealReasonInput, mealReasonError, "");
    mealNameStatus.hidden = true;
    mealReasonStatus.hidden = true;
    mealNameStatus.textContent = "";
    mealReasonStatus.textContent = "";
    mealNameStatus.classList.remove("is-complete");
    mealReasonStatus.classList.remove("is-complete");
    mealReasonArea.hidden = true;
    setMealSubmitting(false);
    mealReasonInput.disabled = true;
    setStatusMessage(mealMessage, "info", "");
}

// 내 기록 페이지(my.html)의 식사 기록
if (mealForm) {
    // 입력을 수정하면 이전 오류만 지우고, 검사는 저장 시 실행
    mealNameInput.addEventListener("input", function () {
        setFieldError(mealNameInput, mealNameError, "");
        setStatusMessage(mealMessage, "info", "");
        updateMealStatus(mealNameInput, mealNameStatus, 2, 30);
    });
    mealReasonInput.addEventListener("input", function () {
        setFieldError(mealReasonInput, mealReasonError, "");
        setStatusMessage(mealMessage, "info", "");
        updateMealStatus(mealReasonInput, mealReasonStatus, 10, 100);
    });
    mealRatingInputs.forEach(function (input) {
        input.addEventListener("change", toggleMealReason);
    });
    mealForm.addEventListener("input", function () {
        if (!isMealSubmitting) {
            saveMealDraft();
        }
    });
    mealForm.addEventListener("change", function () {
        if (!isMealSubmitting) {
            saveMealDraft();
        }
    });
    mealForm.addEventListener("submit", handleMealSubmit);
    mealForm.addEventListener("reset", handleMealReset);
    mealViewButton.addEventListener("click", function () {
        setStatusMessage(mealMessage, "info", "");
        showMealStep(2);
    });
    mealStartButton.addEventListener("click", function () {
        startFreshMeal(1);
    });
    mealCancelButton.addEventListener("click", function () {
        startFreshMeal(0);
    });
    mealDraftDiscard.addEventListener("click", function () {
        startFreshMeal(1);
    });
    mealFilterButtons.forEach(function (button) {
        button.addEventListener("click", handleMealFilter);
    });
    loadMealRecords();
    setMealSubmitting(false);
    restoreMealDraft();
}
