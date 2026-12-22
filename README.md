# Laal Panda

The Laal Panda agency website. Plain HTML, CSS and JavaScript, no build step.

Live: https://mohitsingh-ui.github.io/Laal-panda/

## Edit it

| To change | Open |
| --- | --- |
| Phone numbers, emails, budget ranges, call slots, who gets which enquiry | `js/config.js` |
| Any words on the page | `index.html` |
| Colours and layout | `css/style.css` (colours are at the top) |
| Animations | `js/main.js` |
| Pictures | `assets/work/` (replace a file, keep its name) |

After changing a `.css` or `.js` file, raise the `?v=2` number next to its name in `index.html`, so returning visitors get the new version.

Package names and prices are in `index.html`, in the section with `id="packages"`.

## Enquiries

The forms open WhatsApp or email with the details filled in. To receive them without that step, create a form on a service such as Formspree and paste its URL into `formEndpoint` in `js/config.js`.

## Libraries

GSAP with ScrollTrigger, and Lenis, are in `js/vendor/`. Fonts are Baloo 2 and Anek Latin, both open source, in `fonts/`.
