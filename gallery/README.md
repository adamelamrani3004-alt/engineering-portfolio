# Cat Gallery

## Overview

The Cat Gallery is the public-facing part of CatPhotoApp. It displays cat photos submitted by visitors and approved through the application's moderation system.

## Features

- Retrieve approved submissions from the backend API.
- Display cat photos in a responsive grid.
- Show each photo's environment and personality.
- Handle loading, empty, and error states.
- Provide navigation back to CatPhotoApp.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Cloudflare Workers API

## How It Works

1. Visitors submit cat photos through CatPhotoApp.
2. Images are analyzed by the moderation system.
3. Approved submissions are stored in Cloudflare D1.
4. The gallery requests approved photos from the `/gallery` API endpoint.
5. Photos are displayed to visitors.

## Project Structure

```text
gallery/
├── README.md
└── index.html
```

## Live Demo

[Open the Cat Gallery](https://adamelamrani3004-alt.github.io/web-development/gallery/)

## Backend API

The gallery retrieves its data from the Cloudflare Worker public gallery endpoint.
