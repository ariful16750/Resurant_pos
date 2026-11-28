/* =================================
   NOTIFICATIONS
   - Toast popup messages
   - Inventory alert (stock below 3)
================================= */

const LOW_STOCK_LIMIT = 3;

// Items already announced with a popup, so the same item is not repeated
const announcedLowStock = new Set();

// ---------------------------------
// Toast popup
// ---------------------------------

function showToast(message, type) {

    let container = document.getElementById("toastContainer");

    if (!container) {
        container = document.createElement("div");
        container.id = "toastContainer";
        container.className = "toast-container";
        document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = "toast toast-" + (type || "success");

    const icon = type === "warning"
        ? "fa-triangle-exclamation"
        : "fa-circle-check";

    toast.innerHTML =
        '<i class="fa-solid ' + icon + '"></i>' +
        "<span></span>";

    toast.querySelector("span").textContent = message;

    container.appendChild(toast);

    // Start the slide-in animation on the next frame
    requestAnimationFrame(function () {
        toast.classList.add("show");
    });

    setTimeout(function () {
        toast.classList.remove("show");
        setTimeout(function () {
            toast.remove();
        }, 300);
    }, type === "warning" ? 5000 : 2200);
}

// ---------------------------------
// Inventory alerts (stock below 3)
// ---------------------------------

function getLowStockAlerts() {

    if (typeof dashboardData === "undefined" ||
        !Array.isArray(dashboardData.stock)) {
        return [];
    }

    return dashboardData.stock.filter(function (item) {
        return Number(item.quantity) < LOW_STOCK_LIMIT;
    });
}

function refreshStockNotifications() {

    const alerts = getLowStockAlerts();

    const dot = document.getElementById("notificationDot");
    const list = document.getElementById("notificationList");
    const count = document.getElementById("notificationCount");

    if (dot) {
        dot.style.display = alerts.length ? "block" : "none";
    }

    if (count) {
        count.textContent = alerts.length;
    }

    if (list) {

        if (!alerts.length) {

            list.innerHTML =
                '<div class="notification-empty">' +
                "No inventory alerts." +
                "</div>";

        } else {

            list.innerHTML = alerts.map(function (item) {

                const quantity = Number(item.quantity);
                const outOfStock = quantity <= 0;

                return (
                    '<div class="notification-item">' +
                        "<div>" +
                            "<strong>" + escapeHTML(String(item.name)) + "</strong>" +
                            "<small>" +
                                (outOfStock ? "Out of stock" : "Only " + quantity + " " +
                                escapeHTML(String(item.unit || "")) + " left") +
                            "</small>" +
                        "</div>" +
                        '<span class="notification-qty' +
                        (outOfStock ? " out" : "") + '">' +
                            quantity + " " + escapeHTML(String(item.unit || "")) +
                        "</span>" +
                    "</div>"
                );

            }).join("");
        }
    }

    // Popup for items that newly dropped below the limit
    const currentIds = new Set(alerts.map(function (item) {
        return String(item.id);
    }));

    announcedLowStock.forEach(function (id) {
        if (!currentIds.has(id)) {
            announcedLowStock.delete(id);
        }
    });

    const newItems = alerts.filter(function (item) {
        return !announcedLowStock.has(String(item.id));
    });

    if (newItems.length) {

        newItems.forEach(function (item) {
            announcedLowStock.add(String(item.id));
        });

        const names = newItems.map(function (item) {
            return item.name;
        });

        showToast(
            "Low stock: " + names.join(", ") +
            " (less than " + LOW_STOCK_LIMIT + " left)",
            "warning"
        );
    }
}

// ---------------------------------
// Bell button: open and close list
// ---------------------------------

(function setupNotificationBell() {

    const button = document.getElementById("notificationBtn");
    const panel = document.getElementById("notificationPanel");

    if (!button || !panel) return;

    button.addEventListener("click", function (event) {
        event.stopPropagation();
        panel.classList.toggle("open");
    });

    document.addEventListener("click", function (event) {
        if (!panel.contains(event.target)) {
            panel.classList.remove("open");
        }
    });

})();

refreshStockNotifications();
