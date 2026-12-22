const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const shipments = [
    {
        id: "NYP-234GA",
        origin: "New York, NY",
        destination: "Atlanta, GA",
        vehicle: "Truck",
        status: "In transit",
        departure: "2026-12-20",
        date: "2026-12-23",
        value: 85000,
        weight: "5,000 lbs",
        driver: "Sten Kollins",
        steps: [
            ["Shipment created", "20 Dec 2026 · 08:30 AM", true],
            ["Picked up in New York", "20 Dec 2026 · 10:00 AM", true],
            ["In transit", "21 Dec 2026 · 09:15 AM", true],
            ["Arrived at Atlanta hub", "Expected 22 Dec 2026", false],
            ["Delivered", "Expected 23 Dec 2026", false]
        ]
    },
    {
        id: "XPA-456GD",
        origin: "Lincoln, NE",
        destination: "Sioux Falls, SD",
        vehicle: "Truck",
        status: "Stationary",
        departure: "2026-12-19",
        date: "2026-12-24",
        value: 92000,
        weight: "7,000 lbs",
        driver: "Alex Morgan",
        steps: [
            ["Shipment created", "19 Dec 2026 · 07:00 AM", true],
            ["Picked up in Lincoln", "19 Dec 2026 · 08:00 AM", true],
            ["At service station", "21 Dec 2026 · 11:20 AM", true],
            ["Depart for Sioux Falls", "Expected 22 Dec 2026", false],
            ["Delivered", "Expected 24 Dec 2026", false]
        ]
    },
    {
        id: "QTR-891LM",
        origin: "Omaha, NE",
        destination: "Denver, CO",
        vehicle: "Van",
        status: "Delivered",
        departure: "2026-12-17",
        date: "2026-12-20",
        value: 73000,
        weight: "3,000 lbs",
        driver: "Mia Carter",
        steps: [
            ["Shipment created", "17 Dec 2026 · 08:00 AM", true],
            ["Picked up in Omaha", "17 Dec 2026 · 09:00 AM", true],
            ["In transit", "18 Dec 2026 · 07:30 AM", true],
            ["Out for delivery", "20 Dec 2026 · 09:00 AM", true],
            ["Delivered", "20 Dec 2026 · 01:45 PM", true]
        ]
    }
];

let products = [
    {
        name: "Electronic components",
        sku: "PRD-1001",
        shipment: "NYP-234GA",
        quantity: "120 boxes",
        icon: "📦"
    },
    {
        name: "Industrial machine parts",
        sku: "PRD-1002",
        shipment: "XPA-456GD",
        quantity: "48 crates",
        icon: "⚙️"
    },
    {
        name: "Retail packaged goods",
        sku: "PRD-1003",
        shipment: "QTR-891LM",
        quantity: "85 cartons",
        icon: "🧰"
    }
];

let notifications = [
    {
        title: "Shipment NYP-234GA is in transit",
        body: "Your shipment has left the New York distribution center.",
        time: "Today · 09:15 AM",
        read: false
    },
    {
        title: "Shipment XPA-456GD has a route update",
        body: "The vehicle is currently stopped at a service station near Lincoln.",
        time: "Today · 11:20 AM",
        read: false
    },
    {
        title: "Shipment QTR-891LM delivered",
        body: "Delivery completed successfully. Delivery confirmation is available.",
        time: "20 Dec 2026 · 01:45 PM",
        read: false
    },
    {
        title: "Invoice INV-2026-003 generated",
        body: "A new invoice is available for shipment QTR-891LM.",
        time: "20 Dec 2026 · 02:00 PM",
        read: true
    }
];

let activeShipment = shipments[0].id,
    activeTab = "general",
    maps = {};

const invoiceRows = [
    ["INV-2026-001", "NYP-234GA", "Northwind Retail", "20 Dec 2026", "27 Dec 2026", "$8,500", "Pending"],
    ["INV-2026-002", "XPA-456GD", "Summit Industrial", "19 Dec 2026", "26 Dec 2026", "$9,200", "Pending"],
    ["INV-2026-003", "QTR-891LM", "BlueSky Stores", "17 Dec 2026", "20 Dec 2026", "$7,300", "Paid"]
];

const fmtDate = d =>
    new Date(d + "T12:00:00").toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });

const safe = s =>
    String(s).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));

function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    setTimeout(() => el.classList.remove("show"), 2300);
}

function statusClass(s) {
    return s.toLowerCase().replaceAll(" ", "-");
}

function getShip(id = activeShipment) {
    return shipments.find(s => s.id === id) || shipments[0];
}

function nav(page) {
    $$(".nav-link").forEach(b =>
        b.classList.toggle("active", b.dataset.page === page)
    );

    $$(".page").forEach(p =>
        p.classList.toggle("active", p.id === "page-" + page)
    );

    const titles = {
        dashboard: [
            "Shipment overview",
            "Manage deliveries, monitor routes and keep every shipment moving."
        ],
        shipments: [
            "Shipment management",
            "All shipment records and delivery schedules."
        ],
        tracking: [
            "Live shipment tracking",
            "Follow shipment progress, route history, chat and documents."
        ],
        invoices: [
            "Invoices",
            "Review billing records and payment status."
        ],
        products: [
            "Products and cargo",
            "View the products assigned to shipment orders."
        ],
        notifications: [
            "Notifications",
            "Shipment alerts, delivery updates and operational messages."
        ]
    };

    $("#pageTitle").textContent = titles[page][0];
    $("#pageSubtitle").textContent = titles[page][1];

    if (page === "dashboard")
        setTimeout(() => initMap("dashboardMap", getShip()), 80);

    if (page === "tracking") {
        renderTracking();
        setTimeout(() => initMap("trackingMap", getShip()), 80);
    }

    if (page === "invoices") renderInvoices();
    if (page === "products") renderProducts();
    if (page === "notifications") renderNotifications();
    if (page === "shipments") renderShipments();

    $("#main-nav")?.classList.remove("open");
}

$$(".nav-link").forEach(b =>
    b.addEventListener("click", () => nav(b.dataset.page))
);

$$("[data-goto]").forEach(b =>
    b.addEventListener("click", () => nav(b.dataset.goto))
);

$("#mobileMenu").addEventListener("click", () =>
    $(".main-nav").classList.toggle("open")
);

function renderStats() {
    $("#totalShipments").textContent = shipments.length;

    $("#deliveredCount").textContent =
        shipments.filter(s => s.status === "Delivered").length;

    $("#transitCount").textContent =
        shipments.filter(s => s.status === "In transit").length;

    $(".nav-badge").textContent =
        notifications.filter(n => !n.read).length;
}

function filtered() {
    let q = $("#globalSearch").value.toLowerCase();
    let st = $("#statusFilter").value;
    let v = $("#vehicleFilter").value;

    return shipments.filter(s =>
        (st === "all" || s.status === st) &&
        (v === "all" || s.vehicle === v) &&
        [s.id, s.origin, s.destination, s.status, s.driver]
            .join(" ")
            .toLowerCase()
            .includes(q)
    );
}

function renderShipmentList() {
    let list = filtered();

    $("#shipmentList").innerHTML = list.map(s => `
        <div class="shipment-row" data-open="${safe(s.id)}">
            <span class="ship-icon">${s.vehicle === "Air" ? "✈" : "▰"}</span>

            <span class="ship-copy">
                <b>${safe(s.id)}</b>
                <small>${safe(s.origin)} → ${safe(s.destination)}</small>
            </span>

            <span class="status-pill ${statusClass(s.status)}">
                ${safe(s.status)}
            </span>
        </div>
    `).join("") || '<div class="empty">No matching shipments found.</div>';

    $$("[data-open]").forEach(el =>
        el.addEventListener("click", () => {
            activeShipment = el.dataset.open;
            nav("tracking");
        })
    );
}

function renderDashboardTable() {
    let rows = filtered();

    $("#dashboardTable").innerHTML = rows.map(s => `
        <tr>
            <td><b>${safe(s.id)}</b></td>
            <td>${safe(s.origin)} → ${safe(s.destination)}</td>
            <td>
                <span class="status-pill ${statusClass(s.status)}">
                    ${safe(s.status)}
                </span>
            </td>
            <td>${fmtDate(s.departure)}</td>
            <td>
                ${s.status === "Delivered" ? "Delivered: " : "Expected: "}
                ${fmtDate(s.date)}
            </td>
        </tr>
    `).join("");
}

function renderShipments() {
    let rows = filtered();

    $("#allShipmentsTable").innerHTML = rows.map(s => `
        <tr>
            <td><b>${safe(s.id)}</b></td>
            <td>${safe(s.origin)}</td>
            <td>${safe(s.destination)}</td>
            <td>${s.vehicle}</td>
            <td>
                <span class="status-pill ${statusClass(s.status)}">
                    ${s.status}
                </span>
            </td>
            <td>${fmtDate(s.date)}</td>
            <td>
                <button class="table-action" data-track="${safe(s.id)}">
                    View details
                </button>
            </td>
        </tr>
    `).join("") || '<tr><td colspan="7">No shipments found.</td></tr>';

    $$("[data-track]").forEach(b =>
        b.addEventListener("click", () => {
            activeShipment = b.dataset.track;
            nav("tracking");
        })
    );
}

function renderTracking() {
    let s = getShip();

    $("#trackingSelect").innerHTML = shipments.map(x => `
        <option value="${safe(x.id)}" ${x.id === s.id ? "selected" : ""}>
            ${safe(x.id)}
        </option>
    `).join("");

    $("#trackingRouteTitle").textContent = s.id + " route";
    $("#trackingRouteText").textContent = s.origin + " → " + s.destination;

    $("#routeSummary").innerHTML = `
        <span>Origin<b>${safe(s.origin)}</b></span>
        <span>Destination<b>${safe(s.destination)}</b></span>
        <span>Vehicle<b>${safe(s.vehicle)}</b></span>
        <span>Driver<b>${safe(s.driver)}</b></span>
    `;

    $("#trackingTimeline").innerHTML = s.steps.map((x, i) => `
        <div class="timeline-item ${
            x[2] ? "done" : i === s.steps.findIndex(z => !z[2]) ? "current" : ""
        }">
            <i class="timeline-mark"></i>
            <div>
                <b>${safe(x[0])}</b>
                <small>${safe(x[1])}</small>
            </div>
        </div>
    `).join("");

    $("#deliveryDate").innerHTML =
        (s.status === "Delivered" ? "Delivered on" : "Estimated delivery date") +
        `<strong>${fmtDate(s.date)}</strong>`;

    renderDetailTab();
}

function renderDetailTab() {
    let s = getShip(), html = "";

    if (activeTab === "general") {
        html = `
            <div class="info-grid">
                ${[
                    ["Shipment ID", s.id],
                    ["Current status", s.status],
                    ["Origin", s.origin],
                    ["Destination", s.destination],
                    ["Vehicle", s.vehicle],
                    ["Assigned driver", s.driver],
                    ["Cargo weight", s.weight],
                    ["Shipment value", "$" + s.value.toLocaleString()],
                    ["Delivery date", fmtDate(s.date)]
                ].map(x => `
                    <div class="info-item">
                        <small>${x[0]}</small>
                        <b>${safe(x[1])}</b>
                    </div>
                `).join("")}
            </div>
        `;
    } else if (activeTab === "trackingInfo") {
        html = `
            <div class="timeline">
                ${s.steps.map(x => `
                    <div class="timeline-item ${x[2] ? "done" : ""}">
                        <i class="timeline-mark"></i>
                        <div>
                            <b>${safe(x[0])}</b>
                            <small>${safe(x[1])}</small>
                        </div>
                    </div>
                `).join("")}
            </div>
        `;
    } else if (activeTab === "chat") {
        html = `
            <div class="chat-box">
                <div class="chat-message">
                    Hello, your shipment ${safe(s.id)} is being monitored by our logistics team.
                    <span class="chat-meta">Support team · 09:30 AM</span>
                </div>

                <div class="chat-message me">
                    Thank you. Please share the latest delivery update.
                    <span class="chat-meta">You · 09:42 AM</span>
                </div>

                <div id="chatMessages"></div>

                <form class="chat-compose" id="chatForm">
                    <input id="chatInput" placeholder="Write a message..." required>
                    <button class="btn primary">Send</button>
                </form>
            </div>
        `;
    } else {
        html = `
            <div class="document-row">
                <span class="file-icon">PDF</span>
                <div>
                    <b>${safe(s.id)}_shipment_summary.pdf</b>
                    <small>Shipment summary · Demo document</small>
                </div>
                <button class="download-btn" data-download="summary">Download</button>
            </div>

            <div class="document-row">
                <span class="file-icon">PDF</span>
                <div>
                    <b>${safe(s.id)}_delivery_note.pdf</b>
                    <small>Delivery note · Demo document</small>
                </div>
                <button class="download-btn" data-download="delivery">Download</button>
            </div>

            <p class="tiny">
                These are demo document downloads generated by this frontend.
            </p>
        `;
    }

    $("#detailContent").innerHTML = html;

    if (activeTab === "chat") {
        $("#chatForm").addEventListener("submit", e => {
            e.preventDefault();

            let msg = $("#chatInput").value.trim();

            if (msg) {
                $("#chatMessages").insertAdjacentHTML("beforeend", `
                    <div class="chat-message me">
                        ${safe(msg)}
                        <span class="chat-meta">You · just now</span>
                    </div>
                `);

                $("#chatInput").value = "";
            }
        });
    }

    $$("[data-download]").forEach(b =>
        b.addEventListener("click", () =>
            downloadText(
                `${s.id}_${b.dataset.download}.txt`,
                `Demo document for ${s.id}
Type: ${b.dataset.download}
Origin: ${s.origin}
Destination: ${s.destination}
Status: ${s.status}
Delivery date: ${fmtDate(s.date)}

This is a sample project document.`
            )
        )
    );
}

$$(".detail-tab").forEach(b =>
    b.addEventListener("click", () => {
        $$(".detail-tab").forEach(x => x.classList.remove("active"));

        b.classList.add("active");
        activeTab = b.dataset.tab;

        renderDetailTab();
    })
);

$("#trackingSelect").addEventListener("change", e => {
    activeShipment = e.target.value;
    renderTracking();

    setTimeout(() => initMap("trackingMap", getShip()), 80);
});

function initMap(id, s) {
    if (!window.L) return;

    let el = document.getElementById(id);

    if (!el || !el.offsetWidth) return;

    if (maps[id]) {
        maps[id].remove();
        delete maps[id];
    }

    let coords = routeCoords(s);

    let map = L.map(id, {
        scrollWheelZoom: false
    }).setView(coords[0], 6);

    maps[id] = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 18
    }).addTo(map);

    L.polyline(coords, {
        color: "#3e5bd8",
        weight: 5,
        opacity: .9
    }).addTo(map);

    L.marker(coords[0])
        .addTo(map)
        .bindPopup("Origin: " + s.origin);

    L.marker(coords[coords.length - 1])
        .addTo(map)
        .bindPopup(
            (s.status === "Delivered" ? "Delivered: " : "Destination: ") +
            s.destination
        );

    map.fitBounds(L.latLngBounds(coords), {
        padding: [25, 25]
    });

    setTimeout(() => map.invalidateSize(), 100);
}

function routeCoords(s) {
    let key = s.id;

    if (key === "NYP-234GA")
        return [
            [40.7128, -74.006],
            [39.9526, -75.1652],
            [38.9072, -77.0369],
            [35.7796, -78.6382],
            [33.749, -84.388]
        ];

    if (key === "XPA-456GD")
        return [
            [40.8136, -96.7026],
            [41.2565, -95.9345],
            [42.0308, -93.6319],
            [43.5446, -96.7311]
        ];

    return [
        [41.2565, -95.9345],
        [39.7392, -104.9903]
    ];
}

function renderInvoices() {
    $("#invoiceTable").innerHTML = invoiceRows.map(r => `
        <tr>
            ${r.map((v, i) =>
                i === 6
                    ? `<td><span class="status-pill ${v === "Paid" ? "delivered" : "stationary"}">${v}</span></td>`
                    : `<td>${safe(v)}</td>`
            ).join("")}
        </tr>
    `).join("");
}

function renderProducts() {
    $("#productGrid").innerHTML = products.map(p => `
        <article class="product-card">
            <div class="product-art">${p.icon}</div>
            <h3>${safe(p.name)}</h3>
            <p>SKU: ${safe(p.sku)} · Shipment: ${safe(p.shipment)}</p>
            <strong>${safe(p.quantity)}</strong>
        </article>
    `).join("");
}

function renderNotifications() {
    $("#notificationList").innerHTML = notifications.map((n, i) => `
        <div class="notification ${n.read ? "" : "unread"}">
            <span class="notice-icon">♧</span>
            <div>
                <b>${safe(n.title)}</b>
                <p>${safe(n.body)}</p>
                <small>${safe(n.time)}</small>
            </div>
        </div>
    `).join("");
}

function downloadText(filename, content) {
    let a = document.createElement("a");
    let url = URL.createObjectURL(
        new Blob([content], { type: "text/plain" })
    );

    a.href = url;
    a.download = filename;
    a.click();

    URL.revokeObjectURL(url);
}

$("#invoiceExport").addEventListener("click", () => {
    let csv = "Invoice,Shipment,Customer,Issue date,Due date,Amount,Status\n" +
        invoiceRows.map(r => r.join(",")).join("\n");

    downloadText("logitrack-invoices.csv", csv);
});

$("#markReadBtn").addEventListener("click", () => {
    notifications.forEach(n => n.read = true);

    renderNotifications();
    renderStats();

    toast("All notifications marked as read.");
});

$("#addShipmentBtn").addEventListener("click", () =>
    $("#shipmentModal").classList.remove("hidden")
);

$$("[data-add]").forEach(b =>
    b.addEventListener("click", () =>
        $("#shipmentModal").classList.remove("hidden")
    )
);

$$("[data-close]").forEach(b =>
    b.addEventListener("click", () =>
        $("#shipmentModal").classList.add("hidden")
    )
);

$("#shipmentModal").addEventListener("click", e => {
    if (e.target.id === "shipmentModal")
        $("#shipmentModal").classList.add("hidden");
});

$("#shipmentForm").addEventListener("submit", e => {
    e.preventDefault();

    let d = new FormData(e.target);
    let id = String(d.get("id")).trim().toUpperCase();

    if (shipments.some(s => s.id === id)) {
        toast("Shipment ID already exists.");
        return;
    }

    let origin = String(d.get("origin")).trim();
    let destination = String(d.get("destination")).trim();
    let status = d.get("status");
    let date = d.get("date");

    shipments.push({
        id,
        origin,
        destination,
        vehicle: d.get("vehicle"),
        status,
        departure: "2026-12-21",
        date,
        value: 25000,
        weight: "1,000 lbs",
        driver: "New assignment",
        steps: [
            ["Shipment created", "Just now", true],
            ["Picked up", "Pending", false],
            ["In transit", "Pending", false],
            ["Delivered", "Expected " + fmtDate(date), false]
        ]
    });

    $("#shipmentModal").classList.add("hidden");

    e.target.reset();

    renderAll();

    activeShipment = id;

    nav("tracking");

    toast("Shipment added successfully.");
});

$("#addProductBtn").addEventListener("click", () => {
    let name = prompt("Enter product / cargo name:");

    if (name && name.trim()) {
        products.push({
            name: name.trim(),
            sku: "PRD-" + (1000 + products.length + 1),
            shipment: activeShipment,
            quantity: "New cargo",
            icon: "📦"
        });

        renderProducts();

        toast("Product added.");
    }
});

$("#globalSearch").addEventListener("input", () => {
    renderShipmentList();
    renderDashboardTable();

    if ($("#page-shipments").classList.contains("active"))
        renderShipments();
});

$("#statusFilter").addEventListener("change", () => {
    renderShipmentList();
    renderDashboardTable();
    renderShipments();
});

$("#vehicleFilter").addEventListener("change", () => {
    renderShipmentList();
    renderDashboardTable();
    renderShipments();
});

function renderAll() {
    renderStats();
    renderShipmentList();
    renderDashboardTable();
    renderShipments();
    renderInvoices();
    renderProducts();
    renderNotifications();
}

renderAll();

setTimeout(() => initMap("dashboardMap", getShip()), 200);