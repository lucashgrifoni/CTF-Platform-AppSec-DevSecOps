"use strict";function n(t){return fetch("/api/v1/"+t).then(function(r){return r.json()})}document.addEventListener("DOMContentLoaded",function(){n("rates").then(function(r){document.title="Glass Bank "+r.base})});
//# sourceMappingURL=app.js.map
