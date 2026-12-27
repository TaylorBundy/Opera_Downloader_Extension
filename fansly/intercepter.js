
(() => {
    function enviarTimestamp(url, headers) {
        if (!url?.includes("/api/")) return;

        const ts = new Headers(headers).get("fansly-client-ts");

        if (!ts) return;

        window.postMessage({
            source: "FANSLY_EXTENSION",
            type: "CLIENT_TS",
            value: ts
        }, "*");
    }

    // Interceptar fetch
    const fetchOriginal = window.fetch;

    window.fetch = function (input, init) {
        const url = typeof input === "string"
            ? input
            : input?.url;

        const headers = new Headers(
            init?.headers || (input instanceof Request ? input.headers : undefined)
        );

        enviarTimestamp(url, headers);

        return fetchOriginal.apply(this, arguments);
    };

    // Interceptar XMLHttpRequest
    const openOriginal = XMLHttpRequest.prototype.open;
    const setHeaderOriginal = XMLHttpRequest.prototype.setRequestHeader;

    XMLHttpRequest.prototype.open = function (method, url, ...args) {
        this._fanslyUrl = url;
        this._fanslyHeaders = {};

        return openOriginal.call(this, method, url, ...args);
    };

    XMLHttpRequest.prototype.setRequestHeader = function (name, value) {
        if (name.toLowerCase() === "fansly-client-ts") {
            this._fanslyHeaders[name] = value;

            enviarTimestamp(this._fanslyUrl, {
                "fansly-client-ts": value
            });
        }

        return setHeaderOriginal.call(this, name, value);
    };
})();
