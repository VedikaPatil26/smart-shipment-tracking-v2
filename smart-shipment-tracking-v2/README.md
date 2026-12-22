# LogiTrack – Real-Time Logistics and Smart Shipment Tracking System

## Version 2: upgraded interactive frontend

Built with HTML, CSS and JavaScript. The dashboard has multiple working sections and interactive demo features.

### Included sections
- Dashboard: shipment counts, recent shipments, route map and delivery schedule
- Shipments: searchable and filterable shipment table
- Tracking: interactive map, route, progress timeline, estimated/delivered date
- General: shipment information
- Tracking history: milestone timeline
- Chat: demo chat interface (messages are local to the current page session)
- Documents: generated sample text downloads
- Invoices: sample invoice records and CSV export
- Products: cargo cards and add-product interaction
- Notifications: alert list and mark-all-as-read

### Run on Windows
1. Extract `smart-shipment-tracking-v2.zip`.
2. Open the `smart-shipment-tracking-v2` folder in VS Code.
3. Open Extensions (`Ctrl + Shift + X`).
4. Search for **Live Server** by Ritwick Dey and install it.
5. Right-click `index.html` in Explorer.
6. Choose **Open with Live Server**.
7. Chrome opens at a local address similar to `http://127.0.0.1:5500`.

You can also double-click `index.html`, but Live Server is recommended.

### Map requirement
The map uses Leaflet and OpenStreetMap tiles loaded from the internet. Internet access is required. It is an interactive map, but it is not Google Maps and it does not show real GPS vehicle positions. To use Google Maps, create and configure a Google Maps API key and follow Google's billing and API restrictions.

### Important project scope
This is a frontend prototype. Shipment data is sample data held in JavaScript memory. Adding a shipment, chat messages, or products does not save them permanently after a browser refresh. It is not connected to a real GPS device, backend, login system or MySQL database.

### Suggested full-stack upgrade
- Java + Spring Boot REST APIs
- MySQL database
- User authentication and roles
- Persisted shipment, invoice, product and chat records
- Live GPS integration from an authorized tracking provider
- Real document upload and secure download
