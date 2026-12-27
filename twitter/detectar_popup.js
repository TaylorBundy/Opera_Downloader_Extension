(() => {
    const selector = "aside > div.h-full.w-full";

    function detectarElemento() {
        const elemento = document.querySelector(selector);

        if (elemento) {
            iniciarPopup();
            return;
        }

        const observer = new MutationObserver(() => {
            if (document.querySelector(selector)) {
                observer.disconnect();
                iniciarPopup();
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    function iniciarPopup() {
        if (document.getElementById("popup-extension-cargado")) return;

        const script = document.createElement("script");
        script.id = "popup-extension-cargado";
        script.src = chrome.runtime.getURL("/twitter/popup2.js");

        script.onload = () => script.remove();

        (document.head || document.documentElement).appendChild(script);
    }

    detectarElemento();
})();