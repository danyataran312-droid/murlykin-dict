// ==== Дневник Мурлыкина: добавление слов с авто-проверкой ====

// Список нежелательных слов (авто-проверка)
const BAD_WORDS = [
    "плохоеслово1",
    "плохоеслово2",
    "дурак",
    "идиот",
    "дура",
    "тупица",
    "заткнись"
];

// Проверка на ссылки (запрещаем http, www, .com, .ru и т.п.)
const LINK_PATTERN = /(https?:\/\/|www\.|\.com|\.ru|\.net|\.org|\.html|\.php|\.zip|\.exe|\.doc|\.pdf|@)/i;

// Имя ключа в localStorage
const STORAGE_KEY = "murlykin_words";

// Элементы
const form = document.getElementById("word-form");
const wordInput = document.getElementById("word-input");
const meaningInput = document.getElementById("meaning-input");
const msg = document.getElementById("form-msg");

// Загружаем добавленные слова пользователя из localStorage
function loadUserWords() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

// Сохраняем слова пользователя
function saveUserWords(words) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(words));
    } catch (e) {
        // localStorage может быть недоступен — молча пропускаем
    }
}

// Добавляет слово пользователя в конец списка на странице
function appendWord(word, meaning) {
    const list = document.getElementById("dict-list");
    const li = document.createElement("li");
    li.className = "dict-item";
    const w = document.createElement("span");
    w.className = "word";
    w.textContent = word;
    li.appendChild(w);
    li.appendChild(document.createTextNode(" — " + meaning));
    list.appendChild(li);
}

// Авто-проверка: возвращает текст ошибки или пустую строку, если всё ок
function validate(word, meaning) {
    const text = (word + " " + meaning);

    if (word.trim() === "" || meaning.trim() === "") {
        return "Заполни и слово, и его значение 😺";
    }

    if (text.length > 200) {
        return "Текст слишком длинный. Сократи до 200 символов.";
    }

    // Проверка на ссылки
    if (LINK_PATTERN.test(text)) {
        return "Ой, похоже тут ссылка или посторонний символ. Ссылки добавлять нельзя 🙅";
    }

    // Проверка на нежелательные слова
    const lower = text.toLowerCase();
    for (const bad of BAD_WORDS) {
        if (lower.indexOf(bad) !== -1) {
            return "Это слово нельзя добавлять. Давай придумаем что-нибудь доброе 🐾";
        }
    }

    return "";
}

form.addEventListener("submit", function (e) {
    e.preventDefault();

    const word = wordInput.value.trim();
    const meaning = meaningInput.value.trim();

    const error = validate(word, meaning);

    if (error) {
        msg.className = "form-msg error";
        msg.textContent = error;
        return;
    }

    // Всё прошло проверку — сохраняем и показываем
    const words = loadUserWords();
    words.push({ word: word, meaning: meaning });
    saveUserWords(words);

    appendWord(word, meaning);
    form.reset();
    msg.className = "form-msg ok";
    msg.textContent = "Добавил! Слово «" + word + "» теперь в твоём словарике 🐱";
});

// При загрузке показываем ранее добавленные слова пользователя
try {
    const saved = loadUserWords();
    if (saved.length > 0) {
        const hint = document.getElementById("dict-hint");
        hint.textContent = "✍️ Твои добавленные слова: " + saved.length;
        saved.forEach(function (item) {
            appendWord(item.word, item.meaning);
        });
    }
} catch (e) {
    // ничего страшного
}
