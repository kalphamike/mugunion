# Privacy note — MUGUNION landing page

This note describes what this static prototype page actually does. It is a factual description of the page's behaviour, not a legal commitment by any other service.

## Scope

This page is a design prototype. It has no account system, no server-side application, no database and no checkout. No orders are taken and no payment is collected here. The statements below cover the page itself; they do not cover your email provider or any other website you choose to visit from it.

## What happens when you load the page

Your browser requests the page's own files — HTML, JavaScript, CSS, local images and icons — from the server that hosts it. Ordinary web servers record technical request details such as IP address, browser type, requested URL and time. This page does not read, store or display those logs, and it does not create its own records of visitors.

## Third-party font requests

The page loads fonts from Google:

- the stylesheet is requested from `fonts.googleapis.com` (Anton, Caveat and Inter);
- the font files themselves come from `fonts.gstatic.com`, requested with `crossorigin`, i.e. without sending credentials for that request.

These are normal browser requests. They can reveal technical information such as your IP address, browser details and the referring page to Google, and Google's own privacy terms apply to them. Blocking these requests in your browser or with an extension does not break the page: the CSS falls back to locally available fonts.

No other third-party content is loaded automatically. The photographs and images are served from this site's own files, and the linked credit pages in the footer Credits block are ordinary links you must click to follow.

## The reservation form

The "reserve" panel asks for a finish choice, an optional engraving (up to 18 characters) and an email address. On submission the page does **not** send anything to a server. It opens a prefilled message in your own mail client using a `mailto:` link addressed to `Kalphamike@mail.com`.

That means:

- the text you typed leaves your device only if you choose to send the resulting email through your mail client;
- the page never receives a copy, and has no form handler, API call or confirmation of delivery;
- if you close the panel, change your mind or discard the draft, nothing is retained by this page.

## What is not on this page

The page sets no cookies and runs no analytics, tracking pixels, session replay or advertising tags. It uses no browser storage (`localStorage` or `sessionStorage`), no service worker, no payment processing and no third-party embeds. The colour and finish selections you make are held only in the page's temporary in-memory state while it is open.

## Retention

This site retains nothing: there is no database, no visitor log kept by the page, and no server-side record of form entries. Text typed into the reservation panel exists only in the open form and disappears when it is closed or the page is reloaded. An email you choose to send lives in your mail client's sent folder and in the recipient's mailbox, which are outside this page's control.

## Your choices

- You can browse the entire page without entering any information.
- You can block Google Fonts in your browser; the page still works with fallback fonts.
- You are not obliged to use the reservation form. You can close it at any time (including with Escape), edit the draft, or simply not send the email.
- There is no on-site consent or opt-out control because the page sets no cookies or trackers.
- Since this page holds no personal data, there is nothing here to access, correct or delete. Questions about an email you sent should be raised through the contact route below.

## Contact

The contact route is email: `Kalphamike@mail.com`. It is used by the reservation form, the "Email us" link in the closing section and the "Contact" link in the footer. The no-JavaScript fallback in the page's HTML uses the same placeholder address; confirm it points at your real inbox before launch.

