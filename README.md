<<<<<<< HEAD
# Full-stack developer portfolio

A responsive developer portfolio built with HTML5, CSS3, Bootstrap 5, and JavaScript. The Express API stores contact submissions in MongoDB.

## Run locally

1. Install Node.js 18 or newer and MongoDB (local MongoDB or MongoDB Atlas).
2. Copy `.env.example` to `.env` and set `MONGODB_URI`.
3. Run `npm install`, then `npm start`.
4. Open `http://localhost:3000`.

The contact API is rate-limited to five submissions per 15 minutes. Without a working MongoDB connection, the portfolio still loads, but the form returns an explicit service-unavailable message.

## Personalize before publishing

- Replace `Your Name`, location, email, bio, and social links in `public/index.html`.
- Update sample project names, descriptions, categories, and links in `public/index.html`.
- Adjust sample skill ratings and stats to match your actual experience.
- Replace `public/cv.txt` with your real CV information.
- Update page title, description, and social preview metadata in `public/index.html`.
- Replace `public/portrait.jpeg` if you want a different profile photo.

## Deploy

Deploy the Node.js service to a host that supports Express (for example Render or Railway), add `MONGODB_URI` as a private environment variable, and use MongoDB Atlas for a hosted database. Do not commit `.env` or database credentials. For GitHub, initialize the repository with `git init`, then add a remote and push from your own account.

Bootstrap is loaded from jsDelivr. The site does not use a client-side framework or a build step.
=======
# Full-stack developer portfolio

A responsive developer portfolio built with HTML5, CSS3, Bootstrap 5, and JavaScript. The Express API stores contact submissions in MongoDB.

## Run locally

1. Install Node.js 18 or newer and MongoDB (local MongoDB or MongoDB Atlas).
2. Copy `.env.example` to `.env` and set `MONGODB_URI`.
3. Run `npm install`, then `npm start`.
4. Open `http://localhost:3000`.

The contact API is rate-limited to five submissions per 15 minutes. Without a working MongoDB connection, the portfolio still loads, but the form returns an explicit service-unavailable message.

## Personalize before publishing

- Replace `Your Name`, location, email, bio, and social links in `public/index.html`.
- Update sample project names, descriptions, categories, and links in `public/index.html`.
- Adjust sample skill ratings and stats to match your actual experience.
- Replace `public/cv.txt` with your real CV information.
- Update page title, description, and social preview metadata in `public/index.html`.
- Replace `public/portrait.jpeg` if you want a different profile photo.

## Deploy

Deploy the Node.js service to a host that supports Express (for example Render or Railway), add `MONGODB_URI` as a private environment variable, and use MongoDB Atlas for a hosted database. Do not commit `.env` or database credentials. For GitHub, initialize the repository with `git init`, then add a remote and push from your own account.

Bootstrap is loaded from jsDelivr. The site does not use a client-side framework or a build step.
>>>>>>> 6cb4c17128e9fe0a3328860b936938e43111e7c3
