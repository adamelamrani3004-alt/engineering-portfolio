# CatPhotoApp

## Overview

CatPhotoApp started as a beginner HTML project created as part of my web development learning journey with freeCodeCamp.

I gradually expanded it into a small web application where visitors can submit cat photos, have them automatically reviewed using AI, and share approved photos with the community.

## Features

### Visitor Experience
- Cat photos displayed using HTML images.
- Links to external websites.
- Ordered and unordered lists.
- Images with captions.
- A form with radio buttons, checkboxes, and labels.
- Submit cat photos through an image URL or direct upload.
- Preview selected images before submission.

### Photo Processing and Moderation
- Upload images to Cloudinary.
- Send submissions to a Cloudflare Worker.
- Analyze submitted images using Cloudflare Workers AI.
- Automatically classify submissions as approved, rejected, or pending review.
- Store submission information and moderation results in Cloudflare D1.

### Public Gallery
- Display approved cat photos.
- Show each photo's environment and personality information.
- Retrieve gallery content from the backend API.

### Administration
- Access a separate administration dashboard.
- View recent submissions.
- Review submissions awaiting moderation.
- Approve or reject pending submissions.

## Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend and Services
- Cloudflare Workers
- Cloudflare Workers AI
- Cloudflare D1
- Cloudinary

### Hosting and Version Control
- GitHub
- GitHub Pages

## Project Structure

```text
web-development/
├── cat-photo-app/
│   ├── README.md
│   ├── index.html
│   ├── styles.css
│   └── script.js
│
├── gallery/
│   └── index.html
│
└── admin/
    └── index.html
```

## Live Projects

- [CatPhotoApp](https://adamelamrani3004-alt.github.io/web-development/cat-photo-app/)
- [Public Cat Gallery](https://adamelamrani3004-alt.github.io/web-development/gallery/)
- [Admin Dashboard](https://adamelamrani3004-alt.github.io/web-development/admin/)

## How to Run

1. Clone or download this repository.
2. Open the `cat-photo-app` folder.
3. Open `index.html` in your web browser.

The photo submission and moderation features rely on the deployed Cloudflare services.

## Learning Source

The original project was inspired by [freeCodeCamp](https://www.freecodecamp.org/).
