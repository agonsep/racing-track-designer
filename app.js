// Initialize the map
let map;
let currentTrack = null;
let drawnItems;
let drawControl;
let isDrawing = false;
let isEditing = false;
let currentMarker = null;

// Initialize map on page load
document.addEventListener('DOMContentLoaded', function() {
    initMap();
    setupEventListeners();
    loadPopularTracks();
});

function initMap() {
    // Create map centered on a default location (USA)
    map = L.map('map').setView([39.8283, -98.5795], 4);
    
    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(map);
    
    // Initialize the drawn items layer
    drawnItems = new L.FeatureGroup();
    map.addLayer(drawnItems);
    
    // Setup draw control
    setupDrawControl();
}

function setupDrawControl() {
    drawControl = new L.Control.Draw({
        draw: {
            polyline: {
                shapeOptions: {
                    color: '#ff0000',
                    weight: 6,
                    opacity: 0.8
                },
                showLength: true,
                metric: true,
                feet: false
            },
            polygon: false,
            rectangle: false,
            circle: false,
            marker: false,
            circlemarker: false
        },
        edit: {
            featureGroup: drawnItems,
            remove: true
        }
    });
    
    // Handle draw events
    map.on(L.Draw.Event.CREATED, function(event) {
        const layer = event.layer;
        
        // Remove previous track if exists
        if (currentTrack) {
            drawnItems.removeLayer(currentTrack);
        }
        
        currentTrack = layer;
        drawnItems.addLayer(layer);
        
        updateTrackInfo(layer);
        isDrawing = false;
    });
    
    map.on(L.Draw.Event.EDITED, function(event) {
        const layers = event.layers;
        layers.eachLayer(function(layer) {
            currentTrack = layer;
            updateTrackInfo(layer);
        });
    });
    
    map.on(L.Draw.Event.DELETED, function(event) {
        currentTrack = null;
        updateTrackInfo(null);
    });
}

function setupEventListeners() {
    // Search button
    document.getElementById('searchBtn').addEventListener('click', searchTrack);
    
    // Enter key in search box
    document.getElementById('trackSearch').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchTrack();
        }
    });
    
    // Draw button
    document.getElementById('drawBtn').addEventListener('click', startDrawing);
    
    // Edit button
    document.getElementById('editBtn').addEventListener('click', startEditing);
    
    // Clear button
    document.getElementById('clearBtn').addEventListener('click', clearTrack);
    
    // Save button
    document.getElementById('saveBtn').addEventListener('click', saveDesign);
    
    // Load button
    document.getElementById('loadBtn').addEventListener('click', loadDesign);
}

function loadPopularTracks() {
    // Add datalist for autocomplete suggestions
    const datalist = document.createElement('datalist');
    datalist.id = 'trackSuggestions';
    
    const popularTracks = [
        'Circuit of the Americas, Austin, Texas',
        'Silverstone Circuit, UK',
        'Spa-Francorchamps, Belgium',
        'Monza, Italy',
        'Suzuka Circuit, Japan',
        'Nürburgring, Germany',
        'Monaco Grand Prix Circuit',
        'Laguna Seca, California',
        'Daytona International Speedway, Florida',
        'Indianapolis Motor Speedway, Indiana',
        'High Plains Raceway, Colorado',
        'Road America, Wisconsin',
        'Watkins Glen, New York',
        'Circuit de Barcelona-Catalunya, Spain',
        'Interlagos, Brazil',
        'Yas Marina Circuit, Abu Dhabi',
        'Red Bull Ring, Austria',
        'Brands Hatch, UK',
        'Sebring International Raceway, Florida',
        'Sonoma Raceway, California'
    ];
    
    popularTracks.forEach(track => {
        const option = document.createElement('option');
        option.value = track;
        datalist.appendChild(option);
    });
    
    document.body.appendChild(datalist);
    document.getElementById('trackSearch').setAttribute('list', 'trackSuggestions');
}

async function searchTrack() {
    const trackName = document.getElementById('trackSearch').value.trim();
    
    if (!trackName) {
        alert('Please enter a racing track name');
        return;
    }
    
    // Show loading state
    const trackInfo = document.getElementById('trackInfo');
    trackInfo.innerHTML = '<p>🔍 Searching for track...</p>';
    
    // Remove previous marker if exists
    if (currentMarker) {
        try {
            map.removeLayer(currentMarker);
        } catch (e) {
            // Ignore if marker already removed
        }
        currentMarker = null;
    }
    
    try {
        // Try multiple search strategies
        const searchQueries = [
            `${trackName} racing circuit`,
            `${trackName} race track`,
            `${trackName} motorsport`,
            `${trackName} speedway`,
            trackName
        ];
        
        let results = [];
        let successfulQuery = '';
        
        // Try each search query until we get results
        for (const query of searchQueries) {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`,
                {
                    headers: {
                        'User-Agent': 'RacingTrackDesigner/1.0'
                    }
                }
            );
            
            const data = await response.json();
            
            if (data.length > 0) {
                results = data;
                successfulQuery = query;
                break;
            }
            
            // Add a small delay between requests to respect API limits
            await new Promise(resolve => setTimeout(resolve, 500));
        }
        
        if (results.length === 0) {
            trackInfo.innerHTML = `
                <p>❌ Track "${trackName}" not found.</p>
                <p><strong>Tips:</strong></p>
                <ul>
                    <li>Try including the location (e.g., "Silverstone UK")</li>
                    <li>Use the full official name</li>
                    <li>Try variations like "Circuit", "Raceway", or "Speedway"</li>
                    <li>Select from the dropdown suggestions</li>
                </ul>
                <p><strong>Examples:</strong> Circuit of the Americas, Austin, Texas</p>
            `;
            return;
        }
        
        // Use the first result
        const location = results[0];
        const lat = parseFloat(location.lat);
        const lon = parseFloat(location.lon);
        const osmId = location.osm_id;
        const osmType = location.osm_type;
        
        // Center map on the track location with appropriate zoom
        map.setView([lat, lon], 17);
        
        // Add a marker for the track location
        currentMarker = L.marker([lat, lon]).addTo(map);
        currentMarker.bindPopup(`<b>${trackName}</b><br>${location.display_name}`).openPopup();
        
        // Update info panel
        trackInfo.innerHTML = `
            <p><strong>📍 Track Found:</strong> ${trackName}</p>
            <p><strong>Location:</strong> ${location.display_name}</p>
            <p><strong>Coordinates:</strong> ${lat.toFixed(6)}, ${lon.toFixed(6)}</p>
            <p>🔄 Attempting to load track outline...</p>
        `;
        
        // Try to fetch and draw the track outline
        await fetchAndDrawTrackOutline(osmId, osmType, lat, lon, trackName);
        
    } catch (error) {
        console.error('Error searching for track:', error);
        trackInfo.innerHTML = `
            <p>❌ Error searching for track. Please try again.</p>
            <p><strong>Error details:</strong> ${error.message}</p>
            <p>Make sure you have an internet connection.</p>
        `;
    }
}

async function fetchAndDrawTrackOutline(osmId, osmType, lat, lon, trackName) {
    const trackInfo = document.getElementById('trackInfo');
    
    try {
        // Convert OSM type to Overpass API format
        let overpassType = osmType;
        if (osmType === 'relation') overpassType = 'rel';
        if (osmType === 'way') overpassType = 'way';
        if (osmType === 'node') overpassType = 'node';
        
        // Build Overpass query to get the track geometry
        // Search for racetracks, motorsport facilities, and roads within the area
        const overpassQuery = `
            [out:json][timeout:25];
            (
                ${overpassType}(${osmId});
                way(around:500,${lat},${lon})["highway"="raceway"];
                way(around:500,${lat},${lon})["sport"="motor"];
                way(around:500,${lat},${lon})["leisure"="track"]["sport"="motor"];
                relation(around:500,${lat},${lon})["sport"="motor"];
            );
            out geom;
        `;
        
        trackInfo.innerHTML = `
            <p><strong>📍 Track Found:</strong> ${trackName}</p>
            <p>🔄 Loading track outline from OpenStreetMap...</p>
        `;
        
        const response = await fetch('https://overpass-api.de/api/interpreter', {
            method: 'POST',
            body: overpassQuery
        });
        
        const data = await response.json();
        
        if (!data.elements || data.elements.length === 0) {
            trackInfo.innerHTML = `
                <p><strong>📍 Track Found:</strong> ${trackName}</p>
                <p>⚠️ Track outline not available in OpenStreetMap.</p>
                <p>You can manually draw the track using the "Draw Track" button.</p>
            `;
            return;
        }
        
        // Find the best element (prefer ways with raceway tag)
        let bestElement = data.elements.find(el => el.tags && el.tags.highway === 'raceway');
        if (!bestElement) {
            bestElement = data.elements.find(el => el.tags && el.tags.sport === 'motor');
        }
        if (!bestElement) {
            bestElement = data.elements[0];
        }
        
        // Extract coordinates
        let coordinates = [];
        
        if (bestElement.type === 'way' && bestElement.geometry) {
            coordinates = bestElement.geometry.map(node => [node.lat, node.lon]);
        } else if (bestElement.type === 'relation' && bestElement.members) {
            // For relations, extract all way members
            for (const member of bestElement.members) {
                if (member.type === 'way' && member.geometry) {
                    const wayCoords = member.geometry.map(node => [node.lat, node.lon]);
                    coordinates = coordinates.concat(wayCoords);
                }
            }
        } else if (bestElement.nodes) {
            // Fallback: try to get node coordinates
            const nodeElements = data.elements.filter(el => el.type === 'node');
            coordinates = bestElement.nodes
                .map(nodeId => nodeElements.find(n => n.id === nodeId))
                .filter(n => n)
                .map(n => [n.lat, n.lon]);
        }
        
        if (coordinates.length < 2) {
            trackInfo.innerHTML = `
                <p><strong>📍 Track Found:</strong> ${trackName}</p>
                <p>⚠️ Track outline data incomplete.</p>
                <p>You can manually draw the track using the "Draw Track" button.</p>
            `;
            return;
        }
        
        // Remove any existing track
        if (currentTrack) {
            drawnItems.removeLayer(currentTrack);
        }
        
        // Create and add the track polyline
        currentTrack = L.polyline(coordinates, {
            color: '#ff0000',
            weight: 6,
            opacity: 0.8
        });
        
        drawnItems.addLayer(currentTrack);
        
        // Fit map to track bounds
        map.fitBounds(currentTrack.getBounds(), { padding: [50, 50] });
        
        // Update track info
        const length = calculateTrackLength(coordinates);
        
        trackInfo.innerHTML = `
            <p><strong>✅ Track Loaded:</strong> ${trackName}</p>
            <p><strong>Points:</strong> ${coordinates.length}</p>
            <p><strong>Length:</strong> ${length}</p>
            <p>🎉 Track outline loaded! You can now edit it using the "Edit Track" button.</p>
        `;
        
    } catch (error) {
        console.error('Error fetching track outline:', error);
        trackInfo.innerHTML = `
            <p><strong>📍 Track Found:</strong> ${trackName}</p>
            <p>⚠️ Could not load track outline: ${error.message}</p>
            <p>You can manually draw the track using the "Draw Track" button.</p>
        `;
    }
}

function calculateTrackLength(coordinates) {
    let distance = 0;
    for (let i = 0; i < coordinates.length - 1; i++) {
        const latlng1 = L.latLng(coordinates[i]);
        const latlng2 = L.latLng(coordinates[i + 1]);
        distance += latlng1.distanceTo(latlng2);
    }
    const km = (distance / 1000).toFixed(2);
    const miles = (distance / 1609.34).toFixed(2);
    return `${km} km (${miles} miles)`;
}

function startDrawing() {
    if (isDrawing) {
        return;
    }
    
    // Enable drawing mode
    new L.Draw.Polyline(map, drawControl.options.draw.polyline).enable();
    isDrawing = true;
    
    document.getElementById('trackInfo').innerHTML = '<p>✏️ Drawing mode active. Click on the map to create track points. Double-click to finish.</p>';
}

function startEditing() {
    if (!currentTrack) {
        alert('No track to edit. Please draw a track first.');
        return;
    }
    
    if (isEditing) {
        return;
    }
    
    // Enable editing mode
    new L.Edit.Poly(currentTrack).enable();
    isEditing = true;
    
    document.getElementById('trackInfo').innerHTML = '<p>🔧 Edit mode active. Drag the points to modify the track. Click "Save" when done.</p>';
}

function clearTrack() {
    if (!currentTrack) {
        alert('No track to clear.');
        return;
    }
    
    if (confirm('Are you sure you want to clear the current track?')) {
        drawnItems.removeLayer(currentTrack);
        currentTrack = null;
        updateTrackInfo(null);
    }
}

function updateTrackInfo(layer) {
    const trackInfo = document.getElementById('trackInfo');
    
    if (!layer) {
        trackInfo.innerHTML = '<p>No track drawn. Search for a track and start drawing!</p>';
        return;
    }
    
    // Calculate track length
    const latlngs = layer.getLatLngs();
    let distance = 0;
    
    for (let i = 0; i < latlngs.length - 1; i++) {
        distance += latlngs[i].distanceTo(latlngs[i + 1]);
    }
    
    // Convert to kilometers and miles
    const km = (distance / 1000).toFixed(2);
    const miles = (distance / 1609.34).toFixed(2);
    
    trackInfo.innerHTML = `
        <p><strong>✅ Track Created</strong></p>
        <p><strong>Points:</strong> ${latlngs.length}</p>
        <p><strong>Length:</strong> ${km} km (${miles} miles)</p>
        <p>Use the edit button to modify the track.</p>
    `;
}

function saveDesign() {
    if (!currentTrack) {
        alert('No track to save. Please draw a track first.');
        return;
    }
    
    const trackName = document.getElementById('trackSearch').value.trim() || 'Unnamed Track';
    const trackData = {
        name: trackName,
        latlngs: currentTrack.getLatLngs(),
        center: map.getCenter(),
        zoom: map.getZoom(),
        timestamp: new Date().toISOString()
    };
    
    // Save to localStorage
    const savedTracks = JSON.parse(localStorage.getItem('racingTracks') || '[]');
    savedTracks.push(trackData);
    localStorage.setItem('racingTracks', JSON.stringify(savedTracks));
    
    alert(`Track "${trackName}" saved successfully!`);
}

function loadDesign() {
    const savedTracks = JSON.parse(localStorage.getItem('racingTracks') || '[]');
    
    if (savedTracks.length === 0) {
        alert('No saved tracks found.');
        return;
    }
    
    // Create a simple selection dialog
    let message = 'Select a track to load:\n\n';
    savedTracks.forEach((track, index) => {
        const date = new Date(track.timestamp).toLocaleString();
        message += `${index + 1}. ${track.name} (${date})\n`;
    });
    
    const selection = prompt(message + '\nEnter the number of the track to load:');
    
    if (selection) {
        const index = parseInt(selection) - 1;
        
        if (index >= 0 && index < savedTracks.length) {
            const trackData = savedTracks[index];
            
            // Clear existing track
            if (currentTrack) {
                drawnItems.removeLayer(currentTrack);
            }
            
            // Create new track from saved data
            currentTrack = L.polyline(trackData.latlngs, {
                color: '#ff0000',
                weight: 6,
                opacity: 0.8
            });
            
            drawnItems.addLayer(currentTrack);
            
            // Set map view
            map.setView(trackData.center, trackData.zoom);
            
            // Update search box and info
            document.getElementById('trackSearch').value = trackData.name;
            updateTrackInfo(currentTrack);
            
            alert(`Track "${trackData.name}" loaded successfully!`);
        } else {
            alert('Invalid selection.');
        }
    }
}
