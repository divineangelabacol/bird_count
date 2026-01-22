// 📍 Sites with coordinates and bird counts
const sites = [
  { start: [6.501957470649149, 124.84172510092996], end: [6.501260644384498, 124.8425057838246], birds: 3051 }, // site 1
  { start: [6.5011489120889, 124.84264890893552], end: [6.50024, 124.843780], birds: 15786 }, // site 2
  { start: [6.499528587601988, 124.84275582782091], end: [6.500080036104895, 124.84325831145726], birds: 2557 }, // site 3
  { start: [6.50017040696229, 124.84380413305608], end: [6.499731080421007, 124.84429736012565], birds: 5470 }, // site 4
  { start: [6.4996427156728425, 124.84439174166768], end: [6.498968709136135, 124.84519979638465], birds: 8295 }, // site 5
  { start: [6.498843158668924, 124.84534943614985], end: [6.498149201390978, 124.84613907585543], birds: 5538 } // site 6
];

// Function to get color based on bird count (light blue to dark blue)
function getBirdColor(birdCount) {
  const minBirds = Math.min(...sites.map(s => s.birds));
  const maxBirds = Math.max(...sites.map(s => s.birds));
  const normalized = (birdCount - minBirds) / (maxBirds - minBirds);
  
  // Light blue [172, 169, 255] to Dark blue [18, 10, 255]
  const lightRGB = [172, 169, 255];
  const darkRGB = [18, 10, 255];
  
  const r = Math.round(lightRGB[0] + (darkRGB[0] - lightRGB[0]) * normalized);
  const g = Math.round(lightRGB[1] + (darkRGB[1] - lightRGB[1]) * normalized);
  const b = Math.round(lightRGB[2] + (darkRGB[2] - lightRGB[2]) * normalized);
  
  return `rgb(${r}, ${g}, ${b})`;
}

// Initialize map
const map = L.map("map", {
  zoomControl: false,
  attributionControl: false
}).setView([6.5019248, 124.8416205], 16);

// Tiles
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(map);

// Add line and markers for each site
sites.forEach((site, index) => {
  const color = getBirdColor(site.birds);
  
  // Create thick background highlight line for the street
  L.polyline([site.start, site.end], {
    color: color,
    weight: 15,
    opacity: 0.2
  }).addTo(map);
  
  // Create polyline for the site (thinner line on top)
  const line = L.polyline([site.start, site.end], {
    color: color,
    weight: 15,
    opacity: 0.8
  }).addTo(map);
  
  // Add hover tooltip showing bird count with comma formatting
  const formattedBirds = site.birds.toLocaleString();
  line.bindPopup(`<strong>Site ${index + 1}</strong><br>${formattedBirds} birds`, {
    closeButton: false
  });
  
  line.on('mouseover', function() {
    this.openPopup();
  });
  
  line.on('mouseout', function() {
    this.closePopup();
  });
  
  // Add start point marker
  L.circleMarker(site.start, {
    radius: 8,
    color: color,
    fillColor: color,
    fillOpacity: 1,
    weight: 2
  }).addTo(map).bindPopup(`<strong>Site ${index + 1} Start</strong><br>${site.birds} birds`);
  
  // Add end point marker
  L.circleMarker(site.end, {
    radius: 8,
    color: color,
    fillColor: color,
    fillOpacity: 1,
    weight: 2
  }).addTo(map).bindPopup(`<strong>Site ${index + 1} End</strong><br>${site.birds} birds`);
});

// Fit view to all sites
const allCoords = sites.flatMap(s => [s.start, s.end]);
const bounds = L.latLngBounds(allCoords);
map.fitBounds(bounds, { padding: [40, 40] });

// Create legend
const minBirds = Math.min(...sites.map(s => s.birds));
const maxBirds = Math.max(...sites.map(s => s.birds));

const legendContainer = document.getElementById('legend-container');
let html = '<strong>Bird Count Spectrum</strong><br>';
html += '<div class="spectrum-bar"></div>';
html += '<div class="spectrum-labels">';
html += `<span>${minBirds} (lowest)</span>`;
html += `<span>${maxBirds} (highest)</span>`;
html += '</div>';

legendContainer.innerHTML = html;

// 🖼️ Export to PNG
function exportPNG() {
  html2canvas(document.getElementById("map-container"), {
    useCORS: true,
    scale: 2 // higher resolution
  }).then(canvas => {
    const link = document.createElement("a");
    link.download = "route-map.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  });
}
