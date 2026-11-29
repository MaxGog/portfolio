# Content Model

This document defines the planned JSON content contract. Keep catalogue data separate from presentation.

## 1. General rules

- IDs are stable, unique, lowercase slugs.
- Use valid JSON (double quotes, no comments, no trailing commas).
- Use relative asset paths, not machine-specific filesystem paths.
- Do not put HTML markup inside descriptions.
- Keep descriptions concise; detail pages can show longer localized text. Application records may also include localized `features` (an array of localized strings) and `category` metadata. `storeOrder` controls the order of store/download buttons on the application detail page.
- A missing optional link should be omitted or set to an empty string consistently.

## 2. Applications: `data/apps.json`

Suggested shape:

```json
{
  "items": [
    {
      "id": "characterbook",
      "name": {
        "en": "CharacterBook",
        "ru": "CharacterBook"
      },
      "summary": {
        "en": "A tool for organizing original characters.",
        "ru": "Приложение для организации информации об оригинальных персонажах."
      },
      "description": {
        "en": "Longer project description.",
        "ru": "Подробное описание проекта."
      },
      "icon": "assets/images/apps/characterbook/icon.webp",
      "screenshots": [
        "assets/images/apps/characterbook/screen-01.webp"
      ],
      "features": [
        {
          "en": "Folders, tags and fast search",
          "ru": "Папки, теги и быстрый поиск"
        }
      ],
      "category": {
        "en": "Character management",
        "ru": "Менеджер персонажей"
      },
      "availabilityNote": {
        "en": "Distribution information when no store link exists.",
        "ru": "Информация о распространении, если ссылки на магазин нет."
      },
      "storeOrder": ["android", "rustore", "windows", "macos", "ios"],
      "platforms": ["iOS", "Android"],
      "technologies": ["Flutter", "Dart"],
      "status": "in-development",
      "links": {
        "source": "https://github.com/OWNER/REPOSITORY",
        "ios": "",
        "android": "",
        "rustore": "",
        "windows": "",
        "macos": "",
        "website": ""
      },
      "featured": true,
      "order": 10
    }
  ]
}
```

Allowed initial status values: `in-development`, `released`, `archived`, `prototype`.

## 3. Games: `data/games.json`

Suggested shape:

```json
{
  "items": [
    {
      "id": "example-game",
      "name": {
        "en": "Example Game",
        "ru": "Example Game"
      },
      "summary": {
        "en": "A short game description.",
        "ru": "Краткое описание игры."
      },
      "description": {
        "en": "Longer game description.",
        "ru": "Подробное описание игры."
      },
      "cover": "assets/images/games/example-game/cover.webp",
      "screenshots": [],
      "genre": ["Adventure"],
      "platforms": ["Windows"],
      "engine": "Godot",
      "status": "in-development",
      "links": {
        "source": "",
        "download": "",
        "store": "",
        "website": ""
      },
      "featured": false,
      "order": 10
    }
  ]
}
```

## 4. Socials: `data/socials.json`

Suggested shape:

```json
{
  "items": [
    {
      "id": "telegram",
      "name": "Telegram",
      "url": "https://t.me/USERNAME",
      "category": "community",
      "short": "TG",
      "description": {
        "en": "Updates and community posts.",
        "ru": "Новости и публикации."
      },
      "icon": "assets/icons/telegram.svg",
      "order": 10
    }
  ]
}
```

Supported categories rendered by the current social directory are `social`, `community`, `video` and `art`. `short` is an optional compact text mark displayed in the social card when a platform logo asset is not available. Do not invent account URLs. Populate only confirmed destinations. The home page sorts entries by `order` and localizes `description` using the active locale.

The Artworks page has a curated set of featured gallery cards in `pages/artworks.html`. Keep those cards synchronized with the corresponding ArtStation, Fur Affinity and DeviantArt destinations in `data/socials.json`.


## 5. Home live tiles: `data/live-tiles.json`

The home page's animated photo tiles are configured by a simple image-path list:

```json
{
  "images": [
    "assets/photos/photo-01.png",
    "assets/photos/photo-02.png"
  ]
}
```

Paths are relative to the repository root. Add or remove entries in this array to change the pool of images used by the tiles. The browser shuffles the available paths on page load and fills the eight tile faces, reusing images only when the list contains fewer than eight unique paths. Keep filenames and letter casing identical to the actual files.

## 6. Localization: `data/localization/en.json` and `ru.json`

Use stable keys:

```json
{
  "navigation": {
    "home": "Home",
    "artworks": "Artworks",
    "apps": "Applications",
    "games": "Games",
    "about": "About"
  },
  "common": {
    "viewProject": "View project",
    "sourceCode": "Source code",
    "notFound": "Project not found"
  }
}
```

The Russian file must have the same key structure with Russian values.

## 7. Validation expectations

A future validation script or browser-side validation should check:

- unique IDs;
- required fields;
- allowed status values;
- valid URL format for external links;
- existence of referenced local images;
- both `en` and `ru` values for localized fields;
- valid JSON syntax.

## 8. Content ownership

Only publish material that Max owns or has permission to use. Third-party logos, screenshots, artwork and fonts must follow their respective licenses and platform rules.


## 9. Artworks: `data/artworks.json`

The Artworks page has three tabs. The first tab contains the platform links in `pages/artworks.html`; the second tab reads its live-tile collection from this file.

```json
{
  "visibleTiles": 6,
  "rotationInterval": 6500,
  "items": [
    {
      "id": "artwork-01",
      "title": { "en": "Artwork title", "ru": "Название арта" },
      "description": { "en": "", "ru": "" },
      "image": "assets/images/artworks/artwork-01.webp",
      "url": "https://example.com/artwork",
      "size": "square",
      "enabled": true,
      "order": 10
    }
  ]
}
```

Ten starter slots are included. Replace their titles and image paths, optionally add a destination URL, and set `enabled` to `true`. The page shows up to six enabled artworks at once and rotates through the rest. The images must be added to the repository; the JSON file only references them. `visibleTiles` can be set to 5 or 6. `rotationInterval` is in milliseconds.

## 10. Commissions: `data/commissions.json`

All commission text, service prices, optional extras, links and the cover image are stored in this file. `coverImage` is an optional path relative to the repository root. Add the commission banner image to `assets/images/` and set this field to its path. Service `title` and `priceNote` support both `en` and `ru` values. Each service can have its own `url` and `extras` array.

Keep prices synchronized with the corresponding Hipolink service pages. The commission page does not calculate totals: it displays the published starting/base prices and links to the live order form.


## 11. Fursona: `data/fursona.json`

Stores the character page copy and image references. Text values use `en` and `ru` keys.

```json
{
  "name": { "en": "Max Upsher", "ru": "Макс Апшер" },
  "subtitle": { "en": "My fursona", "ru": "Моя фурсона" },
  "referenceImage": "assets/artworks/artwork-07.webp",
  "portraitImage": "assets/icons/fursona-kotocup.webp",
  "description": { "en": "Character description.", "ru": "Описание персонажа." },
  "referenceAlt": { "en": "Character reference sheet", "ru": "Референс персонажа" }
}
```

The fursuit photo gallery reuses `data/live-tiles.json`, so the homepage and fursona page always share the same photo collection.

## 12. Orders and software services: `data/commissions.json`

The existing `services`, `notes`, `coverImage` and `hipolinkUrl` fields continue to drive the artwork commission section. The same file also contains `softwareServices`, an array of custom website and cross-platform mobile-app offers. Each software service supports localized `title`, `description` and `features`, plus an optional `contactUrl`.

## 13. Collaborations: `data/collaborations.json`

Each unique collaborator is represented once. The `avatar` field is an optional path relative to the repository root; when it is empty, the page displays initials. A collaborator can have multiple collaboration entries.

```json
{
  "items": [
    {
      "id": "creator-name",
      "name": "Creator Name",
      "avatar": "assets/images/collaborators/creator-name.webp",
      "type": { "en": "Collaborative video", "ru": "Совместное видео" },
      "collaborations": [
        {
          "title": "Video title",
          "date": "2026-01-01",
          "links": [
            { "platform": "YouTube", "url": "https://youtube.com/..." }
          ]
        }
      ]
    }
  ]
}
```

Only add profile photos and links that you own or have permission to publish. The initial list was imported from the collaboration column and platform URLs in the supplied video spreadsheet; avatars were not present in that workbook.
