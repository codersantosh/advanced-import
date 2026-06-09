# Advanced Import

[![WordPress Plugin Version](https://img.shields.io/wordpress/plugin/v/advanced-import)](https://wordpress.org/plugins/advanced-import/)
[![WordPress Plugin Downloads](https://img.shields.io/wordpress/plugin/dt/advanced-import)](https://wordpress.org/plugins/advanced-import/)
[![License: GPL v2+](https://img.shields.io/badge/License-GPL%20v2%2B-blue.svg)](LICENSE.txt)

Easily import demo data for WordPress sites, including posts, pages, media, widgets, customizer settings, and Gutenberg Blocks with ease.

## Features

- **One-Click Demo Import** – Import all demo content with a single click.
- **Customizer Settings Import** – Retain your theme's look and feel.
- **Widget Data Import** – Quickly set up widgets to match your demo layout.
- **Gutenberg Blocks Import** – Import block-based content for modern themes.
- **Media Files Import** – Seamlessly upload and integrate demo media.
- **Developer-Friendly Hooks** – Extend or customize the import process with available actions and filters.
- **Premium Demo Support** – Support for pro/paid theme demo imports.
- **Theme Installation** – Automatically install required themes during import.

## Installation

### From WordPress Admin

1. Go to **Plugins → Add New**.
2. Search for "Advanced Import".
3. Click **Install Now** and then **Activate**.

### Manual Installation

1. Download the plugin ZIP file.
2. Go to **Plugins → Add New → Upload Plugin**.
3. Choose the ZIP file and click **Install Now**.
4. Activate the plugin.

## Usage

After activation, the plugin adds two admin screens:

- **Appearance → Demo Import** – Browse and import from curated demo lists.
- **Tools → Advanced Import** – Import via uploaded ZIP file.

### For Theme Authors

Use the `advanced_import_demo_lists` filter to register your demo packages:

```php
add_filter( 'advanced_import_demo_lists', 'prefix_demo_import_lists' );
```

See [`example.php`](example.php) for a complete reference.

## Development Setup

### Prerequisites

- Node.js >= 18
- npm >= 8

### Build Commands

```bash
npm install          # Install dependencies
npm run build        # Compile assets for production
npm run start        # Development mode with watch
npm run deploy       # Build + bundle production release
```

### Architecture

```
├── src/               # Source assets
│   ├── admin.js       # Admin JavaScript (entry point)
│   ├── admin.scss     # Admin styles (entry point)
│   ├── base/          # SCSS variables and mixins
│   └── components/    # SCSS component styles
├── build/             # Compiled output (generated)
├── admin/             # PHP admin classes
├── includes/          # PHP core classes
├── assets/library/    # Vendored third-party libraries
├── languages/         # Translation files
├── advanced-import.php  # Main plugin file
├── package.json         # Dependencies and scripts
└── webpack.config.js    # Webpack config (@wordpress/scripts)
```

## Coding Standards

- PHP: [WordPress Coding Standards](https://developer.wordpress.org/coding-standards/wordpress-coding-standards/php/)
- JavaScript: [WordPress JavaScript Coding Standards](https://developer.wordpress.org/coding-standards/wordpress-coding-standards/javascript/)
- SCSS: [WordPress CSS Coding Standards](https://developer.wordpress.org/coding-standards/wordpress-coding-standards/css/)

Run PHPCS:
```bash
vendor/bin/phpcs --standard=phpcs.xml.dist
```

## Hooks Reference

### Filters

- `advanced_import_demo_lists`
- `advanced_import_is_template_available`
- `advanced_import_template_import_button`
- `advanced_import_welcome_message`
- `advanced_import_is_pro_active`
- `advanced_import_post_data`
- `advanced_import_replace_post_ids`
- `advanced_import_replace_term_ids`
- `advanced_import_new_options`
- `advanced_import_sidebars_widgets`
- `advanced_import_complete_message`
- `advanced_import_update_option_{option-name}`
- `advanced_import_update_value_{option-name}`
- `advanced_import_menu_hook_suffix`
- `advanced_import_replace_content_string`

### Actions

- `advanced_import_before_demo_import_screen`
- `advanced_import_after_demo_import_screen`
- `advanced_import_before_plugin_screen`
- `advanced_import_after_plugin_screen`
- `advanced_import_before_content_screen`
- `advanced_import_after_content_screen`
- `advanced_import_before_complete_screen`
- `advanced_import_after_complete_screen`

## Changelog

See [`readme.txt`](readme.txt) for the full changelog.

## License

GPLv2 or later. See [LICENSE.txt](LICENSE.txt).
