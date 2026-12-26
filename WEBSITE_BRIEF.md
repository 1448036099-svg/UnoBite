# UnoBite

Private bilingual promotional website. All chapters are visible in normal page flow.
Navigation and hero links scroll directly to sections. Watch Film also plays the supplied
film. The 1080p version in public/media runs for 63.67 seconds and retains the audio.
The film pauses outside the viewport. The four feature chapters follow planning,
inventory, shopping and cooking. Each shows three real app screens in scroll order.
Reduced motion uses a static screen. The complete text stays available in either mode.

## Development

Run npm ci, then npm run dev. Run npm run build for a type check and a static build in dist.
Use npm run preview for a local check of the production build. Update the bilingual
copy, film and chapter mapping in src/content.ts.

## Source map

The Figma source is UDXwwLepTwg7gFFLCm8ho3, page 0:1. Use individual nodes when
updating assets. The marketing site is authored separately. The app UI is preserved
as original screens. Images in public/assets are local WebP exports.

- Wordmark 1:7398
- Li’Co default 1:5553, celebrating 4:311, asleep 4:1916, sparkling 4:3451, cooking 4:5119
- Greens 1:14118, tomato 1:14125, rice 1:14126, garlic 1:14127
- Fridge 1:11783, planning 1:12568, selecting 1:14164, recipe 1:11325, cooking 1:11280
- Source photography from recipe, recommendation 1:15862 and cooking frames
- Inter and Caveat are bundled locally with their licenses.

## Optional destinations

Set VITE_PLAN_URL, VITE_FRIDGE_URL, VITE_SHOP_URL, VITE_COOK_URL and VITE_UNOBITE_CONTACT
when the corresponding prototype URLs and team contact destination are available.
No external links appear for unset values. Likes and language preference stay on this device.
Sharing the URL does not grant access to this private preview.
