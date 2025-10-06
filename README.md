# 🏁 Racing Track Designer

An interactive web application that allows you to search for racing tracks around the world, view them on a map, and redesign their layouts with an intuitive drawing interface.

## Features

- 🔍 **Track Search**: Search for any racing track by name (e.g., "Circuit of the Americas", "High Plains Raceway")
- 🗺️ **Interactive Map**: Powered by Leaflet and OpenStreetMap for accurate geographical data
- ✏️ **Track Drawing**: Draw custom track layouts directly on the map
- 🔧 **Track Editing**: Modify existing track designs by dragging points
- 📏 **Track Metrics**: Automatically calculates track length in kilometers and miles
- 💾 **Save/Load**: Save your track designs to browser storage and load them later
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile devices

## Getting Started

### Prerequisites

No installation required! This is a pure HTML/CSS/JavaScript application that runs entirely in your browser.

### Running the Application

1. **Clone or download this repository**

2. **Open the application**:
   - Simply open `index.html` in your web browser
   - Or use a local web server (recommended):
     ```bash
     # Using Python 3
     python -m http.server 8000
     
     # Using Node.js (with http-server)
     npx http-server
     ```
   - Then navigate to `http://localhost:8000` in your browser

3. **Start designing tracks!**

## How to Use

### 1. Search for a Track

- Enter the name of a racing track in the search box (e.g., "Circuit of the Americas", "Silverstone Circuit", "High Plains Raceway")
- Click the "Search Track" button or press Enter
- The map will automatically center on the track location

### 2. Draw a Track

- Click the **"✏️ Draw Track"** button
- Click on the map to create points along your desired track layout
- Continue clicking to add more points
- Double-click to finish drawing the track

### 3. Edit a Track

- After drawing a track, click the **"🔧 Edit Track"** button
- Drag any point on the track to modify its position
- The track length will update automatically

### 4. Clear a Track

- Click the **"🗑️ Clear Track"** button to remove the current track
- Confirm the action when prompted

### 5. Save Your Design

- Click the **"💾 Save Design"** button
- Your track design will be saved to browser local storage
- The track name from the search box will be used as the design name

### 6. Load a Previous Design

- Click the **"📂 Load Design"** button
- Select from your saved track designs
- The track will be loaded onto the map

## Technologies Used

- **Leaflet.js**: Open-source JavaScript library for interactive maps
- **Leaflet.draw**: Plugin for drawing and editing vector layers
- **OpenStreetMap**: Free, editable map of the world
- **Nominatim**: Geocoding service for location search
- **HTML5/CSS3/JavaScript**: Core web technologies

## Tips and Tricks

- **Zoom In**: Use the mouse wheel or map controls to zoom in for more precise drawing
- **Pan the Map**: Click and drag to move around the map
- **Accurate Tracks**: For best results, zoom in close to the track before drawing
- **Multiple Saves**: You can save multiple track designs and switch between them
- **Track Length**: The application automatically calculates the total length of your track

## Example Tracks to Try

- Circuit of the Americas (Austin, Texas)
- Silverstone Circuit (UK)
- Spa-Francorchamps (Belgium)
- Nürburgring (Germany)
- Suzuka Circuit (Japan)
- Monza (Italy)
- High Plains Raceway (Colorado)
- Laguna Seca (California)
- Monaco Grand Prix Circuit

## Browser Compatibility

This application works best on modern browsers:
- ✅ Chrome/Edge (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Opera

## Limitations

- The geocoding service (Nominatim) has usage limits. If you make too many searches in a short time, you may need to wait a few moments.
- Saved tracks are stored in browser local storage, so they're specific to the browser and device you're using.
- Some smaller or newer racing tracks may not be found in the OpenStreetMap database.

## Future Enhancements

Potential features for future versions:
- Export track designs as GPX or KML files
- Import existing track data
- Add turn markers and sector divisions
- Calculate optimal racing lines
- Share track designs with others
- Add satellite imagery view
- Support for different track types (oval, road course, etc.)

## License

This project is open source and available for personal and educational use.

## Credits

- Map data © [OpenStreetMap](https://www.openstreetmap.org/) contributors
- Geocoding by [Nominatim](https://nominatim.openstreetmap.org/)
- Built with [Leaflet](https://leafletjs.com/)

## Support

If you encounter any issues or have suggestions for improvements, feel free to open an issue or contribute to the project!

---

**Happy Track Designing! 🏎️💨**
