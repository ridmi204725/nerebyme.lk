# NearbyMe – update notes

## What changed (සරලව)
| Area | Change |
|---|---|
| **New category: Clubs** | `/clubs`, `/club/:id`, API `/api/clubs`, Home card, category bar, footer, admin. Same card / filter / detail design as the others. Age-gated (18+). |
| **One shared detail page** | Food, Hotels/Rooms, Dayout, Travel, Movies, Functions, Offers, Clubs all open the same designed page (`pages/ItemDetailPage.jsx`): title image, name, location, sub category, contact, address, Google-map preview, website / FB / IG / TikTok / YouTube links, menu or package photos (many), place photos **and videos**, ratings, reviews, visitor posts / preview videos (YouTube, Vimeo, Facebook embeds; others as links), live Open/Closed badge. |
| **Category-specific fields** | `client/src/utils/categoryConfig.js` – e.g. restaurants: *price range per person*, cuisines, service options; hotels: price per night range, star class, amenities; movies: ticket price range, screen type; clubs: entry fee, dress code, music, age limit … Add / remove fields in that one file. |
| **Add form** | `ItemFormModal` (users) and `AdminItemEditor` (admin) use the same `ItemFormBody`, so every field above can be entered in both. Photos/videos can be uploaded or pasted as links. |
| **Opening hours** | same every day / per-day / 24h, overnight (20:00→02:00) supported, Sri Lanka time. |
| **Reviews** | reviewer name comes from the logged-in account (read-only); photos/videos can be attached. |
| **Points** | +1 per added item (server side). `GET /api/seller/points` calculates items added / approved / pending separately; shown in the Points card on every category page and in the top bar (now reactive and synced from the server – before it lived only in localStorage). |
| **Search & filters** | one server query builder (`server/utils/itemQuery.js`): search in name, city, district, sub category, address…; regex-safe; sub-category lists are now the same in the public pages and the admin (they used to differ, so some items never matched a filter). Picking a district / city shows that location's places as a list (cards ⇄ list toggle). |
| **18+** | Rooms (inside Hotels) and Clubs: date of birth **or** NIC + confirmation, remembered for the browser session; also enforced when a room/club link is opened directly. |
| **AI bot + tutorial** | floating bot (bottom-right) and `/tutorial` page. The bot works offline from a built-in knowledge base (EN/SI/TA); if `ANTHROPIC_API_KEY` is set on the server it answers with the AI model instead. |
| **Admin dashboard** | rewritten with a sidebar (Dashboard · categories · Pending · Reviews · Users & points · Seller requests · Tools). Bulk approve/delete, search/status filters, full editor for every item. |
| **Languages / theme** | new UI strings in English, Sinhala, Tamil (missing keys fall back to English). New pages use the theme CSS variables, so dark/light and colour themes apply automatically. Default language stays English. |
| **Fixes** | admin-created Functions now save `functionType`; `/api/admin/items` POST no longer lets normal users set `status`; public item list only returns approved items; legacy search regexes are escaped. |

## New / changed files
- server: `constants/categories.js`, `utils/itemQuery.js`, `utils/itemPayload.js`, `routes/uploadRoutes.js`, `routes/clubRoutes.js`, `routes/assistantRoutes.js`, `controllers/assistantController.js`, `controllers/sellerController.js`, `controllers/adminController.js`, `models/Item.js`, `server.js`
- client: `utils/{categoryConfig,i18nNew,useLang,hours,media,locations,assistantKB}.js`, `components/{ItemFormBody,ItemFormModal,CategoryFields,MediaUploader,OpeningHoursEditor,HoursBadge,ItemCard,PointsCard,AgeGate,DetailParts,ReviewSection,AssistantBot}.jsx`, `pages/{CategoryPage,ItemDetailPage,AdminDashboard,AdminItemEditor,Tutorial,Clubs,DetailsOffer,DetailsClub}.jsx`, `nearby.css`
- The old category / detail / admin pages are kept (not imported) in `client/src/_legacy_pages/`.

## Deploy notes
1. `cd server && npm install && npm start`, `cd client && npm install && npm run dev` (client calls `VITE_API_BASE_URL` or `:5001` in dev).
2. Uploaded files are stored in `server/uploads` and served at `/uploads/...`. On hosts with a temporary disk (Vercel / Render free) they will disappear – use a persistent disk, or paste image / video links (e.g. from Cloudinary) instead. Max size: `MAX_UPLOAD_MB` (default 60).
3. Optional AI bot: set `ANTHROPIC_API_KEY` (and optionally `ANTHROPIC_MODEL`) in `server/.env`.
4. Existing data keeps working: old items without the new fields still display; old `menu` photos are merged into the new menu gallery the first time an admin saves the item.

## Not done / please know
- The code was syntax- and import-checked, but I could not run `npm install` / a build or the app here (no network), so please run it once and tell me about any error.
- Admin screens are English only (user-facing pages are EN/SI/TA).
- Sinhala/Tamil texts were written by me – worth a quick read by a native speaker.
- `SellerDashboard`, `MyOffers`, `EditPlacePage`, `AdminContentManager` were not redesigned; they still work with the same API.

## v12
- **Dayout:** glossy "Family | Couple" rocker keys with indicator lights, placed left of the Points card (`components/RockerToggle.jsx`, styles at the end of `nearby.css`). Click a key to filter, click the lit key again to show all. It shares state with the sidebar group filter.
- **Photos not showing:** (1) cards / lists / admin thumbnails / map-modal now fall back to the place's own gallery, menu or old `images` when there is no "title image" (`getItemImage` in `utils/media.js`); (2) the server no longer silently drops pasted links that lack `https://` or are `<img src=...>` snippets (`cleanUrl` in `server/utils/itemPayload.js`).
