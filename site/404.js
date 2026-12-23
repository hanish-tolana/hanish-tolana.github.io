// Written by the build. An old app name in the address: go to that app's new home.
const OLD = {"pixelhush":"photo-metadata-remover","renewly":"subscription-tracker","qrbeam":"qr-file-transfer","trustboard":"grc-compliance-tracker","portlock":"usb-port-blocker","envkeeper":"env-secret-scanner"};
const [first] = location.pathname.toLowerCase().split('/').filter(Boolean);
if (Object.hasOwn(OLD, first ?? '')) location.replace(`/${OLD[first]}/${location.search}${location.hash}`);
