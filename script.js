// 📍 Sites with coordinates and bird counts
const sites = [
  { start: [6.501860001910691, 124.84160186043442], end: [6.501173173180017, 124.84248942265398], birds: 3051 }, // site 1
  { start: [6.501050222238886, 124.84256623093053], end: [6.500045415308029, 124.84369701933525], birds: 15786 }, // site 2
  { start: [6.500135, 124.843186], end: [6.499584, 124.842685], birds: 15786 }, // site 2
  { start: [6.500002679802443, 124.84375618134351], end: [6.499670835289187, 124.8442100670291], birds: 2557 }, // site 3
  { start: [6.499564474808275, 124.84433424330801], end: [6.498866749577655, 124.84512640229256], birds: 5470 }, // site 4
//   { start: [6.499581492476871, 124.84430855167044], end: [6.498866749577655, 124.84514781199474], birds: 8295 }, // site 5
  { start: [6.498781661069606, 124.84525486050549], end: [6.498062662601966, 124.84607699306802], birds: 5538 }, // site 6
  { start: [6.5020681, 124.8418099], end: [6.5000867, 124.8441240], birds: 25204 }, // site 1
  { start: [6.5000867, 124.8441240], end: [6.4982781, 124.8462815], birds: 24172 }, // site 2
  { start: [6.4982781, 124.8462815], end: [6.4991792, 124.8470517], birds: 4216 } // site 3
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
