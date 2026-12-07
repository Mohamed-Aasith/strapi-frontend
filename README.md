# React frontend

This folder is the independent React JavaScript frontend, built with Vite. Its
API client in `src/api.js` reads published Blogs from Strapi.

## Run the frontend

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Set `VITE_STRAPI_URL` in
`.env` if your Strapi server is not at `http://localhost:1337`.

The frontend does not connect to MySQL. The browser requests Strapi's
`/api/blogs` REST endpoint; Strapi reads the database.
