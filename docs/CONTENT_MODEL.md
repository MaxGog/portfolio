# Content Model

This document describes the JSON structures currently used by the website. Catalogue data is kept separate from presentation.

## 1. General rules

- IDs are stable, unique, lowercase slugs; Unicode letters are allowed.
- Use valid JSON (double quotes, no comments, no trailing commas).
- Use relative asset paths, not machine-specific filesystem paths.
- Do not put HTML markup inside descriptions.
- Keep descriptions concise; detail pages can show longer localized text. Project records share one `items` array in `data/projects.json` and are distinguished by `type`: `mobile-app`, `game`, `utility` or `university`. Application/utility records commonly use `icon`, `category`, `technologies` and `storeOrder`; game records use `cover`, `genre` and `engine`; university records can use `platforms` and `technologies` with a GitHub `source` link. The shared catalogue and detail templates render the relevant fields based on project type.
- A missing optional link should be omitted or set to an empty string consistently. External links must use `https://` or `http://`; software-service `contactUrl` may use `mailto:`.

## 2. Applications and utilities: `data/projects.json`

The file contains application, game, utility and university records. The following is a representative application/utility shape (optional fields vary by project):

```json
{
  "items": [
    {
      "id": "characterbook",
      "type": "mobile-app",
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

## 3. Games: `data/projects.json`

Game records use the same `items` array and are marked with `"type": "game"`. A representative game shape is:

```json
{
  "items": [
    {
      "id": "example-game",
      "type": "game",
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


## 5. Home photos: `data/photos.json`

The home page's animated photo tiles are configured by a simple image-path list:

```json
{
  "images": [
    "assets/photos/photo-01.webp",
    "assets/photos/photo-02.webp"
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

## 7. Validation

Run `npm run check` after changing data. The validator checks JSON syntax, unique IDs in item collections, required project/social/artwork/collaborator fields, allowed project types and statuses, external URL formats, referenced local assets, and localization references. Localized content may be a plain string or an object containing one or more locale-tagged strings; use both `en` and `ru` for user-facing content.

## 8. Content ownership

Only publish material that Max owns or has permission to use. Third-party logos, screenshots, artwork and fonts must follow their respective licenses and platform rules.


## 9. Artworks: `data/artworks.json`

The Artworks page's examples view loads the `items` array from this file. Each item contains plain text metadata and links to the original gallery posts. The separate platform links are part of `pages/artworks.html`.

```json
{
  "items": [
    {
      "id": "artwork-01",
      "title": "Artwork title",
      "description": "Short description.",
      "image": "assets/artworks/artwork-01.webp",
      "size": "square",
      "links": [
        { "label": "Gallery", "url": "https://example.com/artwork" }
      ]
    }
  ]
}
```

The current file contains ten entries. Add images to the repository and use paths relative to its root. Keep each external gallery destination in the corresponding item's `links` array; artwork itself remains hosted on the original platforms.

## 10. Commissions: `data/commissions.json`

All commission text, service prices, optional extras, links and the cover image are stored in this file. `coverImage` is an optional path relative to the repository root. The current commission banner is `assets/artworks/commissions.webp`. Service `title` and `priceNote` support both `en` and `ru` values. Each service can have its own `url` and `extras` array.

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

The fursuit photo gallery reuses `data/photos.json`, so the homepage and fursona page share the same image collection. `data/fursona.json` holds the character copy and image references only. The fursona artwork gallery is separate from the main Illustrations gallery: add image files to `assets/artworks/fursona/` and add an object for each one to `data/fursona-artworks.json`. Each object requires a unique `id` and an `image` path; unlike the fursuit photo list above, `items` is not a list of path strings. Title, description, size and links are optional.

```json
{
  "items": [
    {
      "id": "fursona-art-01",
      "author": "Artist name",
      "title": "Artwork title",
      "description": "Optional description.",
      "image": "assets/artworks/fursona/artwork-01.webp",
      "size": "square",
      "links": []
    }
  ]
}
```

`author` is required. In this gallery, opening an image shows the author name instead of publication links.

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
      "relationship": "friend",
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

`avatar` may point to a local image under `assets/photos/avatars/` or another repository asset directory; if empty, the page displays initials. Optional `relationship` values `partner` and `friend` are sorted before other collaborators and receive a small marker. Only add profile photos and links that you own or have permission to publish.
