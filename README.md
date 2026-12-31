# Hoong Wei Jun portfolio

Seven plain HTML pages with shared CSS and JavaScript. There is no build step: open the folder with any static web server.

## Files

- `index.html` (Main Page), `builder.html`, `connector.html`, `storyteller.html`, `explorer.html`, `reviews.html`, `contact.html`: the words and pictures of each page.
- `css/base.css`: colours, fonts, glass bar, buttons. `css/<page>.css`: the layout of one page.
- `js/site.js`: menu, glass bar and the colour fade between pages. `js/<page>.js`: the movement on one page. `js/scroll.js`: shared drawing helpers.
- `img/`, `fonts/`: pictures and fonts the pages use. A picture ending in `-s` is the smaller copy for phones.
- `assets/Hoong_Wei_Jun_Master_CV.pdf`: the CV that the CV button downloads. Replace the file to update it.
- `projects/`: old addresses, which forward to the new pages.

## Good to know

- Sizes scale with the screen: 1rem is 20px on a 1440px wide screen. Below 900px the phone layout is used.
- Visitors who turn off motion on their device see every page finished and still.
- Fonts: Bricolage Grotesque, Shantell Sans and LXGW WenKai (all SIL Open Font License). The WenKai file holds only the characters used in the quotes, so new Chinese text needs a new file.

## Check

`python3 tests/check_site.py` checks links, headings, picture descriptions and sizes.
