// 1. ФУНКЦИИ
function startApp() {
    console.log("Приложение запущено!");

    // Загружаем избранное из памяти
    loadFavorites();

    // Настраиваем все кнопки
    setupAllButtons();

    // Обновляем счетчик стран
    updateCountryCount();
}

// 2. LOCALSTORAGE - работа с памятью браузера
function loadFavorites() {
    // Получаем сохраненные избранные страны
    let saved = localStorage.getItem("favoriteCountries");

    if (saved) {
        // Если что-то сохранено, загружаем
        let favoriteIds = JSON.parse(saved);

        // Для каждого ID делаем сердечко красным
        favoriteIds.forEach(id => {
            let card = document.querySelector(`.country-card[data-id="${id}"]`);
            if (card) {
                let heartBtn = card.querySelector(".favorite-btn");
                if (heartBtn) {
                    heartBtn.classList.add("active");
                    let heartIcon = document.createElement("i");
                    heartIcon.className = "fas fa-heart";
                    heartBtn.innerHTML = '';
                    heartBtn.appendChild(heartIcon);
                }
            }
        });

        // Обновляем счетчик
        updateFavoriteCount(favoriteIds.length);
    }
}

function saveToFavorites(id) {
    // Получаем текущие избранные
    let saved = localStorage.getItem("favoriteCountries");
    let favorites = [];

    if (saved) {
        favorites = JSON.parse(saved);
    }

    // Проверяем, есть ли уже эта страна в избранном
    let index = favorites.indexOf(id);

    if (index === -1) {
        // Добавляем если нет
        favorites.push(id);
    } else {
        // Удаляем если есть
        favorites.splice(index, 1);
    }

    // Сохраняем обратно
    localStorage.setItem("favoriteCountries", JSON.stringify(favorites));

    // Обновляем счетчик
    updateFavoriteCount(favorites.length);
}

function updateFavoriteCount(count) {
    let counter = document.getElementById("favoritesCount");
    if (counter) {
        counter.textContent = count;
    }
}

// 3. НАСТРОЙКА ВСЕХ КНОПОК
function setupAllButtons() {
    // Кнопки избранного (сердечки)
    let heartButtons = document.querySelectorAll(".favorite-btn");
    heartButtons.forEach(btn => {
        btn.addEventListener("click", handleFavoriteClick);
    });

    // Кнопки фильтров
    let filterButtons = document.querySelectorAll(".filter-btn");
    filterButtons.forEach(btn => {
        btn.addEventListener("click", handleFilterClick);
    });

    // Кнопки "Подробнее"
    let detailButtons = document.querySelectorAll(".details-btn");
    detailButtons.forEach(btn => {
        btn.addEventListener("click", handleDetailsClick);
    });

    // Кнопка сортировки
    let sortBtn = document.getElementById("sortByPrice");
    if (sortBtn) {
        sortBtn.addEventListener("click", handleSortClick);
    }

    // Кнопка сброса
    let resetBtn = document.getElementById("resetSort");
    if (resetBtn) {
        resetBtn.addEventListener("click", handleResetClick);
    }

    // Форма добавления страны
    let form = document.getElementById("countryForm");
    if (form) {
        form.addEventListener("submit", handleFormSubmit);
    }

    // Кнопка загрузки стран
    let loadBtn = document.getElementById("loadCountriesBtn");
    if (loadBtn) {
        loadBtn.addEventListener("click", handleLoadClick);
    }
}

// 4. избранное - клик по сердечку
function handleFavoriteClick(event) {
    let button = event.currentTarget;
    let card = button.closest(".country-card");
    let countryId = card.getAttribute("data-id");

    // Меняем внешний вид кнопки
    if (button.classList.contains("active")) {
        button.classList.remove("active");
        let heartIcon = document.createElement("i");
        heartIcon.className = "far fa-heart";
        button.innerHTML = '';
        button.appendChild(heartIcon);
    } else {
        button.classList.add("active");
        let heartIcon = document.createElement("i");
        heartIcon.className = "fas fa-heart";
        button.innerHTML = '';
        button.appendChild(heartIcon);
    }

    // Сохраняем в память
    saveToFavorites(countryId);
}

// 5. ФИЛЬТРЫ - клик по кнопке фильтра
function handleFilterClick(event) {
    let button = event.currentTarget;
    let filterType = button.getAttribute("data-filter");

    // Убираем активный класс у всех кнопок
    let allButtons = document.querySelectorAll(".filter-btn");
    allButtons.forEach(btn => {
        btn.classList.remove("active");
    });

    // Делаем нажатую кнопку активной
    button.classList.add("active");

    // Обновляем текст фильтра в статистике
    let filterText = document.getElementById("currentFilter");
    if (filterText) {
        let filterNames = {
            "all": "Все",
            "tech": "Технологии",
            "nature": "Природа",
            "culture": "Культура",
            "budget": "Бюджет"
        };
        filterText.textContent = filterNames[filterType];
    }

    // Фильтруем карточки
    let allCards = document.querySelectorAll(".country-card");

    allCards.forEach(card => {
        if (filterType === "all") {
            // Показываем все
            card.style.display = "block";
        } else {
            // Проверяем теги карточки
            let cardTags = card.getAttribute("data-tags");
            if (cardTags.includes(filterType)) {
                card.style.display = "block";
            } else {
                card.style.display = "none";
            }
        }
    });

    // Обновляем счетчик
    updateCountryCount();
}

// 6. ФОРМА - добавление новой страны
function handleFormSubmit(event) {
    event.preventDefault(); // Останавливаем отправку формы

    // Получаем данные из формы
    let name = document.getElementById("countryName").value;
    let flag = document.getElementById("countryFlag").value;
    let description = document.getElementById("countryDescription").value;
    let price = document.getElementById("countryPrice").value;
    let tagsSelect = document.getElementById("countryTags");

    // Проверяем, что все заполнено
    if (!name || !flag || !description) {
        alert("Заполните все поля!");
        return;
    }

    // Получаем выбранные теги
    let selectedTags = [];
    for (let i = 0; i < tagsSelect.options.length; i++) {
        if (tagsSelect.options[i].selected) {
            selectedTags.push(tagsSelect.options[i].value);
        }
    }

    // Создаем новую карточку
    createCountryCard(name, flag, description, price, selectedTags);

    // Очищаем форму
    document.getElementById("countryForm").reset();

    alert("Страна успешно добавлена!");
}

// 7. создаем новую карточку
function createCountryCard(name, flag, description, price, tags) {
    let grid = document.querySelector(".countries-grid");

    // Создаем новую карточку
    let newCard = document.createElement("div");
    newCard.className = "country-card";

    // Генерируем уникальный ID
    let existingCards = document.querySelectorAll(".country-card");
    let newId = existingCards.length + 1;
    newCard.setAttribute("data-id", newId);
    newCard.setAttribute("data-price", getPriceValue(price));
    newCard.setAttribute("data-tags", tags.join(" "));

    // Создаем рейтинг
    let rankDiv = document.createElement("div");
    rankDiv.className = "rank";
    rankDiv.textContent = newId;

    // Создаем кнопку избранного
    let favoriteBtn = document.createElement("button");
    favoriteBtn.className = "favorite-btn";
    let heartIcon = document.createElement("i");
    heartIcon.className = "far fa-heart";
    favoriteBtn.appendChild(heartIcon);

    // Создаем изображение
    let img = document.createElement("img");
    img.className = "country-img";
    img.src = "https://images.unsplash.com/photo-1518837695005-2083093ee35b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";
    img.alt = name;

    // Создаем контент карточки
    let cardContent = document.createElement("div");
    cardContent.className = "card-content";

    // Заголовок с флагом
    let title = document.createElement("h3");
    let titleText = document.createTextNode(name + " ");
    title.appendChild(titleText);
    let flagSpan = document.createElement("span");
    flagSpan.className = "flag";
    flagSpan.textContent = flag;
    title.appendChild(flagSpan);

    // Теги
    let tagsDiv = document.createElement("div");
    tagsDiv.className = "tags";

    // Добавляем теги
    tags.forEach(tag => {
        let tagName = {
            "tech": "Технологии",
            "nature": "Природа",
            "culture": "Культура",
            "budget": "Бюджет"
        }[tag];

        if (tagName) {
            let tagSpan = document.createElement("span");
            tagSpan.className = `tag ${tag}`;
            tagSpan.textContent = tagName;
            tagsDiv.appendChild(tagSpan);
        }
    });

    // Бейдж цены
    let priceBadge = document.createElement("span");
    priceBadge.className = "price-badge";
    priceBadge.textContent = price;
    tagsDiv.appendChild(priceBadge);

    // Описание
    let descP = document.createElement("p");
    descP.textContent = description;

    // Информационный блок
    let infoDiv = document.createElement("div");
    infoDiv.className = "info";

    // Первый пункт информации
    let infoItem1 = document.createElement("div");
    infoItem1.className = "info-item";
    let calendarIcon = document.createElement("i");
    calendarIcon.className = "fas fa-calendar-alt";
    let calendarSpan = document.createElement("span");
    let calendarText = document.createTextNode("Добавлено: ");
    calendarSpan.appendChild(calendarText);
    let calendarStrong = document.createElement("strong");
    calendarStrong.textContent = "Сегодня";
    calendarSpan.appendChild(calendarStrong);
    infoItem1.appendChild(calendarIcon);
    infoItem1.appendChild(calendarSpan);

    // Второй пункт информации
    let infoItem2 = document.createElement("div");
    infoItem2.className = "info-item";
    let walletIcon = document.createElement("i");
    walletIcon.className = "fas fa-wallet";
    let walletSpan = document.createElement("span");
    let walletText = document.createTextNode("Уровень цен: ");
    walletSpan.appendChild(walletText);
    let walletStrong = document.createElement("strong");
    walletStrong.textContent = price;
    walletSpan.appendChild(walletStrong);
    infoItem2.appendChild(walletIcon);
    infoItem2.appendChild(walletSpan);

    // Добавляем пункты в info
    infoDiv.appendChild(infoItem1);
    infoDiv.appendChild(infoItem2);

    // Кнопка "Подробнее"
    let detailsBtn = document.createElement("button");
    detailsBtn.className = "details-btn";
    let infoIcon = document.createElement("i");
    infoIcon.className = "fas fa-info-circle";
    detailsBtn.appendChild(infoIcon);
    detailsBtn.appendChild(document.createTextNode(" Подробнее"));

    // Собираем карточку
    newCard.appendChild(rankDiv);
    newCard.appendChild(favoriteBtn);
    newCard.appendChild(img);
    newCard.appendChild(cardContent);

    // Собираем контент карточки
    cardContent.appendChild(title);
    cardContent.appendChild(tagsDiv);
    cardContent.appendChild(descP);
    cardContent.appendChild(infoDiv);
    cardContent.appendChild(detailsBtn);

    // Добавляем в сетку
    grid.appendChild(newCard);

    // Настраиваем кнопки на новой карточке
    favoriteBtn.addEventListener("click", handleFavoriteClick);
    detailsBtn.addEventListener("click", handleDetailsClick);

    // Обновляем счетчики
    updateCountryCount();
}

function getPriceValue(price) {
    // Переводим $ в число для сортировки
    if (price === "$") return 1;
    if (price === "$$") return 2;
    if (price === "$$$") return 3;
    return 4;
}

// 8. сорт по цене
function handleSortClick() {
    let grid = document.querySelector(".countries-grid");
    let cards = Array.from(grid.querySelectorAll(".country-card"));

    // сортируем карточки по цене
    cards.sort((a, b) => {
        let priceA = parseInt(a.getAttribute("data-price"));
        let priceB = parseInt(b.getAttribute("data-price"));
        return priceA - priceB; // От дешевых к дорогим
    });

    // удаляем все карточки
    cards.forEach(card => {
        grid.removeChild(card);
    });

    // добавляем обратно в отсортированном порядке
    cards.forEach(card => {
        grid.appendChild(card);
    });

    alert("Страны отсортированы по цене!");
}

// 9. сброс фильтров
function handleResetClick() {
    // сбрасываем активные фильтры
    let filterButtons = document.querySelectorAll(".filter-btn");
    filterButtons.forEach(btn => {
        btn.classList.remove("active");
        if (btn.getAttribute("data-filter") === "all") {
            btn.classList.add("active");
        }
    });

    // показываем все карточки
    let allCards = document.querySelectorAll(".country-card");
    allCards.forEach(card => {
        card.style.display = "block";
    });

    // обновляем статистику
    let filterText = document.getElementById("currentFilter");
    if (filterText) {
        filterText.textContent = "Все";
    }

    updateCountryCount();

    alert("Фильтры сброшены!");
}

// 10. подгружаем новые страны (имитация Fetch API)
function handleLoadClick() {
    let loadBtn = document.getElementById("loadCountriesBtn");
    let loading = document.getElementById("loadingIndicator");

    // показываем индикатор загрузки
    loadBtn.style.display = "none";
    loading.style.display = "block";

    // имитируем загрузку с сервера через 2 секунды
    setTimeout(() => {
        // создаем новые страны
        let newCountries = [
            {
                name: "Исландия",
                flag: "🇮🇸",
                desc: "Страна льдов и вулканов. Новые туры по ледникам.",
                price: "$$$",
                tags: ["nature"]
            },
            {
                name: "Италия",
                flag: "🇮🇹",
                desc: "Культурное наследие и гастрономические туры.",
                price: "$$",
                tags: ["culture", "budget"]
            }
        ];

        // добавляем новые страны
        newCountries.forEach(country => {
            createCountryCard(country.name, country.flag, country.desc, country.price, country.tags);
        });

        // скрываем индикатор, показываем кнопку
        loading.style.display = "none";
        loadBtn.style.display = "inline-flex";

        alert("Загружено 2 новые страны!");
    }, 2000);
}

// 11. кнопка подробнее
function handleDetailsClick(event) {
    let button = event.currentTarget;
    let card = button.closest(".country-card");
    let countryName = card.querySelector("h3").textContent;

    alert(`Вы выбрали: ${countryName}\nЗдесь будет подробная информация о стране!`);
}

// 12. обновка счетчика стран
function updateCountryCount() {
    let visibleCards = document.querySelectorAll('.country-card[style="display: block"], .country-card:not([style])');
    let totalElement = document.getElementById("totalCountries");

    if (totalElement) {
        totalElement.textContent = visibleCards.length;
    }
}

// 13. запуск приложухи
document.addEventListener("DOMContentLoaded", startApp);