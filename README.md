# Shizu

> *С наступающим, странник.*

Официальный сайт визуальной новеллы **Shizu** — истории о друзьях из **MavAlliance** и **Движников DBD**, чья обычная встреча в общем чате оборачивается загадкой.

- **Сайт:** https://soldaze.github.io/shizu/
- **Скачать игру:** [GitHub Releases](https://github.com/Soldaze/shizu/releases/latest)

## О сайте

Статический сайт для GitHub Pages, оформленный в стиле **Material 3 Expressive**:

- Интерактивный зимний фон с реакцией на курсор (`assets/winter-background.js`)
- Векторная анимация сакуры на базе Lottie (`assets/sakura.json`, `assets/vendor/lottie.min.js`)
- Живые профили участников из Discord через Cloudflare Worker (с запасным списком `members.json`)
- Секция скачивания актуального релиза для Windows

## Структура

```text
├── index.html                    # Главная страница
├── members.json                  # Запасной список участников
├── .nojekyll                     # Отключение Jekyll для GitHub Pages
└── assets/
    ├── shizu.css                 # Стили
    ├── shizu.js                  # Логика страницы и конфигурация ссылок
    ├── winter-background.js      # Интерактивный фон
    ├── background-LICENSE.txt    # Лицензия фона (GPL-3.0)
    ├── sakura.json               # Анимация сакуры (Lottie)
    ├── sakura-theme.js           # Палитра анимации
    ├── soldaze-github.jpg        # Аватар разработчика
    ├── brand/                    # Иконки сайта
    └── vendor/lottie.min.js      # Локальный lottie-web 5.12.2
```

## Лицензии и благодарности

- Автор проекта: **Sol daze`** ([GitHub](https://github.com/Soldaze))
- Интерактивный фон адаптирован на основе `refact0r/www` (`AsciiField.svelte`) и распространяется под лицензией **GPL-3.0** — см. [`assets/background-LICENSE.txt`](assets/background-LICENSE.txt).
