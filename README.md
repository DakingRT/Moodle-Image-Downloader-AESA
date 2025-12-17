

# Moodle Image Downloader AESA

A **userscript** that automatically downloads images from **Moodle AESA lessons**, navigating through lessons and pages without user interaction.

Designed for **Tampermonkey / Greasemonkey**, this script downloads each image in order and organizes them into clean folders by course and lesson.

## Features

* Automatic image download from Moodle lessons
* Organized folder structure by course and lesson
* Sequential image numbering per lesson
* Forces lessons to start from the beginning (no resume)
* Automatic navigation through:

  * First lesson in the course
  * "Start Training" button
  * Lesson pages
  * Finish lesson
  * Next lesson
* Session-based progress tracking (auto-reset on course list)
* Safe filenames (cross-platform compatible)

## How It Works

1. Detects the course page and clears any previous session progress
2. Opens the first lesson automatically
3. Forces lessons to start from page 1
4. Downloads one image per page (if present)
5. Navigates through all lesson pages
6. Finishes the lesson and continues to the next one
7. Repeats until the course is completed

## Directory Structure

Downloaded images are organized automatically using the course and lesson titles.

### Structure overview

```
<Course_Name>/
├── <Lesson_Name_1>/
│   ├── 001.jpg
│   ├── 002.jpg
│   └── ...
├── <Lesson_Name_2>/
│   ├── 001.jpg
│   ├── 002.jpg
│   └── ...
└── ...
```

### How directories are generated

**Course directory**

* Created from the course title (`<h1>` element)
* Acts as the root folder for all downloads

**Lesson directories**

* One directory per lesson
* Created from the lesson title (`<h2>` element)
* Automatically created when the first image is downloaded

**Image files**

* Saved as sequentially numbered JPEG files
* Numbering resets for each lesson
* Order matches the exact lesson page sequence

### Filename safety

To ensure compatibility across operating systems:

* Illegal characters are removed (`\ / : * ? " < > |`)
* Multiple spaces are collapsed into one
* Trailing dots are removed (Windows filesystem limitation)

## Requirements

* Browser: Chrome, Firefox, Edge
* Userscript manager:

  * Tampermonkey
  * Greasemonkey
* Moodle access to:
  `https://sede.seguridadaerea.gob.es/formacion/*`

## Installation

1. Install **Tampermonkey**
2. Create a new userscript
3. Paste the contents of `moodle-aesa-image-downloader.user.js`
4. Save and enable the script
5. Open a Moodle AESA course

The script will start automatically.

## Notes & Limitations

* Only images served via `pluginfile.php` are downloaded
* One image per page is supported (current Moodle layout)
* Progress is stored in `sessionStorage`
* Session data is cleared when returning to the course list
* Built-in delays prevent navigation or download issues

## Disclaimer

This script is provided for **educational and personal use only**.

You are responsible for complying with Moodle terms of service and respecting copyright and content usage rights.

The author assumes no responsibility for misuse.

## Versioning

Current version: **v16.0**

Internal markers in the script name:

* FINAL
* RESET
* FIX DOT

These indicate stability, session reset behavior, and filename compatibility fixes.

## Contributing

Pull requests and improvements are welcome.

If adapting this script to other Moodle instances, consider:

* Making selectors configurable
* Supporting multiple images per page
* Adding a dry-run or preview mode

## Author

Created for **AESA Moodle training content**
Maintained as a personal automation project.

## License

Use at your own risk.
No warranty provided.
