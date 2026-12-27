(() => {
    const selector = "aside > div.h-full.w-full";

    let ejecutado = false;
    let observer;

    function comprobarElementos() {
        if (ejecutado) return;

        const contenedor = document.querySelector(selector);

        if (!contenedor) return;

        const elementos = contenedor.querySelectorAll("ul > li > div > div");

        // Esperar hasta que exista al menos un li
        if (elementos.length === 0) return;

        ejecutado = true;

        observer.disconnect();

        console.log(`Elementos cargados: ${elementos.length}`);

        chrome.runtime.sendMessage({
            action: "ejecutarPopup"
        });
    }

    observer = new MutationObserver(comprobarElementos);

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true
    });

    // Comprobar también si ya estaban cargados
    comprobarElementos();
})();