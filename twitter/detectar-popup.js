(() => {
    const selector = "aside > div.h-full.w-full";

    function detectar() {
        if (document.querySelector(selector)) {
            ejecutarPopup();
            return;
        }

        const observer = new MutationObserver(() => {
            if (document.querySelector(selector)) {
                observer.disconnect();
                ejecutarPopup();
            }
        });

        observer.observe(document.documentElement, {
            childList: true,
            subtree: true
        });
    }

    function ejecutarPopup() {
        chrome.runtime.sendMessage({
            action: "ejecutarPopup"
        });
    }

    detectar();
})();