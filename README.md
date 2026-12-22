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

## Enquiries

The forms open WhatsApp or email with the details filled in. To receive them without that step, create a form on a service such as Formspree and paste its URL into `formEndpoint` in `js/config.js`.

## Libraries

GSAP with ScrollTrigger, and Lenis, are in `js/vendor/`. Fonts are Baloo 2 and Anek Latin, both open source, in `fonts/`.
