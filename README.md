# Moonfing — Browser Homepage

Стартовая страница для браузера: часы и приветствие, поиск (Google / Yandex / DuckDuckGo), погода, новости, быстрые ссылки и переключатель тем.

Стек: React 19, Vite, TypeScript, Tailwind CSS 4. Сборка — один HTML-файл (`vite-plugin-singlefile`).

## Запуск

```bash
npm install
npm run dev
```

## Сборка

```bash
npm run build
```

Готовый файл появится в `dist/index.html`.

## Публикация на GitHub Pages

1. Создайте репозиторий и загрузите проект в ветку `main`.
2. В репозитории откройте **Settings → Pages** и в поле **Source** выберите **GitHub Actions**.
3. После пуша workflow `.github/workflows/deploy.yml` соберёт и опубликует сайт сам.
