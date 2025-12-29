mapboxgl.accessToken = MAPBOX_TOKEN;

let map = new mapboxgl.Map({
    container: "map",
    style: "mapbox://styles/mapbox/streets-v12",
    center: [-70.01990, -15.8402],
    zoom: 13
});

let userLocation = null;
let darkMode = false;
let destinoSeleccionado = null;

// ====================================
// 1️⃣ DETECTAR UBICACIÓN REAL
// ====================================
async function detectUserLocation() {
    return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                userLocation = [pos.coords.longitude, pos.coords.latitude];

                new mapboxgl.Marker({ color: "red" })
                    .setLngLat(userLocation)
                    .addTo(map);

                resolve(userLocation);
            },
            (err) => {
                alert("No se pudo obtener tu ubicación.");
                reject(err);
            }
        );
    });
}

// ====================================
// 2️⃣ CENTRAR DONDE ESTÁS 📍
// ====================================
async function centerPuno() {
    try {
        if (!userLocation) await detectUserLocation();

        map.flyTo({
            center: userLocation,
            zoom: 15,
            speed: 1.3
        });
    } catch {
        alert("Activa el GPS.");
    }
}

// ====================================
// 3️⃣ SIDEBAR
// ====================================
function toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("open");
}

// ====================================
// 4️⃣ MODO OSCURO 🌙
// ====================================
function toggleDarkMode() {
    darkMode = !darkMode;
    map.setStyle(
        darkMode
            ? "mapbox://styles/mapbox/dark-v11"
            : "mapbox://styles/mapbox/streets-v12"
    );
}

// ====================================
// 5️⃣ BUSCADOR (GEOCODER)
// ====================================
const geocoder = new MapboxGeocoder({
    accessToken: mapboxgl.accessToken,
    mapboxgl: mapboxgl,
    placeholder: "Buscar en Puno...",
    bbox: [-70.0500, -15.8800, -69.9500, -15.7800]
});

document.getElementById("geocoder").appendChild(geocoder.onAdd(map));

geocoder.on("result", async (e) => {
    destinoSeleccionado = e.result.geometry.coordinates;

    new mapboxgl.Marker({ color: "blue" })
        .setLngLat(destinoSeleccionado)
        .addTo(map);

    await loadRoute(); // 🔥 CALCULA RUTA AUTOMÁTICAMENTE
});

// ====================================
// 6️⃣ MOSTRAR RUTA 🚗 (TRÁFICO REAL)
// ====================================
async function loadRoute() {
    if (!destinoSeleccionado) return;

    if (!userLocation) await detectUserLocation();

    const url =
        `https://api.mapbox.com/directions/v5/mapbox/driving-traffic/` +
        `${userLocation[0]},${userLocation[1]};` +
        `${destinoSeleccionado[0]},${destinoSeleccionado[1]}?` +
        `geometries=geojson&overview=full&access_token=${mapboxgl.accessToken}`;

    const response = await fetch(url);
    const data = await response.json();

    if (!data.routes || data.routes.length === 0) {
        alert("No se pudo calcular la ruta.");
        return;
    }

    const route = data.routes[0].geometry;

    if (map.getSource("ruta")) {
        map.removeLayer("route-layer");
        map.removeSource("ruta");
    }

    map.addSource("ruta", {
        type: "geojson",
        data: {
            type: "Feature",
            geometry: route
        }
    });

    map.addLayer({
        id: "route-layer",
        type: "line",
        source: "ruta",
        paint: {
            "line-color": "#00aaff",
            "line-width": 5
        }
    });
}

// ====================================
// 7️⃣ ZOOM
// ====================================
function zoomIn() { map.zoomIn(); }
function zoomOut() { map.zoomOut(); }

// ====================================
// 8️⃣ TRÁFICO (ESTILO)
// ====================================
function toggleTraffic() {
    map.setStyle("mapbox://styles/mapbox/navigation-night-v1");
}

// ====================================
// BOTÓN MOSTRAR RUTA
// ====================================
document.getElementById("btnRuta").addEventListener("click", loadRoute);
