# CatPhotoApp Admin Dashboard

## Overview

The Admin Dashboard is an administration interface for managing photo submissions received through CatPhotoApp.

It communicates with the Cloudflare Worker backend to retrieve submissions and moderate photos that require human review.

## Features

- Secure access using an administrator token.
- Retrieve recent photo submissions.
- View submission information and images.
- Filter submissions by moderation status.
- View submission statistics.
- Approve or reject submissions awaiting review.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Cloudflare Workers
- Cloudflare D1

## How It Works

1. The administrator opens the dashboard.
2. The administrator provides the access token.
3. The dashboard requests submission data from the backend.
4. Submissions can be filtered by their moderation status.
5. Pending submissions can be approved or rejected.
6. Moderation decisions are saved in Cloudflare D1.

## Security

- The administrator token is required for protected API requests.
- The token is entered at runtime and kept in JavaScript memory.
- Protected backend routes verify the authorization token.
- The token must never be committed to the public repository.

## Project Structure

```text
admin/
├── README.md
└── index.html
```

## Live Dashboard

[Open the Admin Dashboard](https://adamelamrani3004-alt.github.io/web-development/admin/)

## Backend API

The dashboard communicates with the Cloudflare Worker moderation API to retrieve submissions and update moderation decisions.
