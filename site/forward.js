// Goes to the page's new address and keeps what came after the old one (such as #tour). Without JavaScript the
// page's own refresh does it.
location.replace(document.querySelector('link[rel="canonical"]').href + location.search + location.hash);
