# INOXIO.GITHUB.IO

Our company page for [inoxio.github.io](https://inoxio.github.io)

It uses [Jekyll](https://jekyllrb.com) without any theme.


## start locally

`bundle exec jekyll serve --livereload`

and goto http://localhost:4000

## Suchmaschinenoptimierung

- Titel und Beschreibung stehen je Seite im Front Matter (`title`, `description`); `_layouts/default.html` erzeugt daraus Canonical, Open Graph und Twitter-Card. Ohne Angabe gelten die Texte aus `_data/i18n.yml` (`meta`).
- `hreflang` und `x-default` kommen aus `_includes/lang_alternates.html` (Seiten mit gleichem `ref`).
- Strukturierte Daten (Organisation, Website) für die Startseite: `_includes/jsonld.html`.
- `sitemap.xml` erzeugt `jekyll-sitemap`, `robots.txt` liegt im Projektstamm. Eine Seite ohne Indexierung bekommt `noindex: true` und `sitemap: false`.
- Vorschaubild für Social Media: `assets/img/og-image.png` (1200×630).
- Verifizierung der Search Console: Werte in `_config.yml` eintragen (siehe dort) oder per DNS-TXT-Eintrag.

## deploy

simply push master branch
