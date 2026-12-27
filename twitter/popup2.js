(() => {
    const scripts = [
        "./common/variables_globales.js",
        "./common/funciones.js"
    ];

    function cargarScript(ruta) {
        return new Promise((resolve, reject) => {
            const script = document.createElement("script");

            script.src = chrome.runtime.getURL(ruta);

            script.onload = () => {
                script.remove();
                resolve();
            };

            script.onerror = () => {
                reject(new Error(`Error al cargar ${ruta}`));
            };

            document.head.appendChild(script);
        });
    }

    async function iniciar() {
        try {
            // Cargar variables y funciones en orden
            for (const ruta of scripts) {
              console.log(ruta);
                await cargarScript(ruta);
            }

            console.log("Variables y funciones cargadas");

            // No ejecutar en X /home
            if (
                location.hostname === "x.com" &&
                location.pathname.includes("home")
            ) {
                console.log("Popup deshabilitado en x.com/home");
                return;
            }

            // Evitar duplicados
            if (document.getElementById("mi-popup-extension")) return;

            const logo = "https://abs.twimg.com/responsive-web/client-web/icon-default.522d363a.png";

            const popup = document.createElement("div");
            popup.id = "mi-popup-extension";

            popup.style.cssText = `
                position: fixed;
                width: 40%;
                display: flex;
                bottom: 20px;
                right: 20px;
                padding: 10px 15px;
                background: #333;
                color: #fff;
                border-radius: 8px;
                box-shadow: 0 4px 10px rgba(0,0,0,0.3);
                z-index: 9999;
                font-size: 14px;
                align-items: center;
            `;

            const img = document.createElement("img");
            img.id = "popupImg";
            img.src = logo;

            img.style.cssText = `
                position: absolute;
                height: 100%;
                right: 0;
                padding: 5px;
                background: #333;
                border-radius: 8px;
                z-index: 8;
                opacity: 0.2;
            `;

            const texto = document.createElement("span");
            texto.id = "contador";
            texto.style.cssText = `
                z-index: 9;
                text-align: left;
            `;

            let segundos;
            console.log(estadoTwitter);

            if (!estadoTwitter) {
                segundos = 3000;

                texto.innerHTML = `
                    ✨ Extensión "Descarga_Multi_Sitio" Desactivada temporalmente en: (${domain}).
                    <br>Para habilitar nuevamente la extensión, presione: Ctrl+Shift+V.
                    <br>Tiempo restante: ${(segundos / 1000).toFixed(1)} segundos.
                `;

                mensaje = `✨ Extensión "Descarga_Multi_Sitio" Desactivada temporalmente en: (${domain}).`;
                mensaje2 = "Temporalmente deshabilitado.";

            } else {
                segundos = 3000;

                texto.innerHTML = `
                    ✨ Extensión "Descarga_Multi_Sitio" activa en: (${domain})
                    <br>Listo para descargar: (${domain}).
                    <br>Si no aparece el botón de descarga, presione: Ctrl+Shift+H.
                    <br>Tiempo estimado para cargar botón: ${segundos / 1000} segundos.
                    <br>Tiempo restante: ${segundos / 1000} segundos.
                `;

                mensaje = `✨ Extensión "Descarga_Multi_Sitio" activa en: (${domain}).`;
                mensaje2 = "Botón cargado.";

                TiempoCuentaRegresiva = 3000;
            }

            popup.appendChild(img);
            popup.appendChild(texto);

            document.body.appendChild(popup);

            setTimeout(() => {
                iniciarCuentaRegresiva(
                    texto,
                    segundos,
                    mensaje,
                    mensaje2,
                    estadoTwitter,
                    domain,
                    () => {
                        console.log("✅ La cuenta regresiva llegó a 0.");

                        setTimeout(() => {
                            popup.remove();

                            chrome.runtime.sendMessage({
                                action: "popupClosed"
                            });

                        }, elTiempo);
                    }
                );
            }, TiempoCuentaRegresiva);

            setTimeout(() => {
                popup.remove();
            }, 8000);

        } catch (error) {
            console.error("Error al iniciar popup:", error);
        }
    }

    iniciar();
})();

function obtenerEstado(tabId, host, url) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(
      {
        action: "getState",
        tabId,
        host,
        url,
      },
      (response) => {
        resolve(response.estado); // devolvemos solo el objeto estado
      },
    );
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    const texto1 = document.getElementById("contador"); // tu elemento

    if (!tab?.id) {
      console.error("❌ No se encontró pestaña activa.");
      return;
    }

    // Enviar mensaje al content script (funciones.js)
    chrome.tabs.sendMessage(
      tab.id,
      {
        action: "iniciarCuentaRegresiva",
        idElemento: texto1.id,
        msTotales: segundos,
        mensaje: mensaje, //"✨ Extensión activa en esta página.",
        mensaje2: mensaje2, //"Botones cargados con éxito.",
        domain: domain, //new URL(tab.url).hostname,
      },
      (response) => {
        console.log("📩 Respuesta desde funciones.js:", response);
      },
    );
  } catch (error) {
    console.error("⚠️ Error al enviar mensaje:", error);
  }
});

(async () => {
  const activo = await window.verificarEstadoExtension();

  if (activo) {
    console.log("✅ Extensión activa");
    //iniciarExtension(); // tu lógica normal
    estadoTwitter = true;
    //await BuscaContenedores();
  } else {
    estadoTwitter = false;
    console.log("⛔ Extensión desactivada, no hago nada");
    return;
  }
})();