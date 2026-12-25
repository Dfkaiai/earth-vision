# Earth surface textures
Earth day map (8k), night map (8k), clouds (2k): Solar System Scope / INOVE, based on NASA Blue Marble datasets.
Source: https://www.solarsystemscope.com/textures/
License: Creative Commons Attribution 4.0 https://creativecommons.org/licenses/by/4.0/
Downloaded 2026-09-20. Original files retained. Packed locally as data URLs for offline file:// WebGL use. Terrain coloration is illustrative satellite-derived imagery, not live weather. Night view is a designed illumination model, not real-time sunlight.

# Atlas base map
Natural Earth I with Shaded Relief and Water (NE1_50M_SR_W, version 2.0.0), Natural Earth.
Source: https://www.naturalearthdata.com/downloads/50m-raster-data/50m-natural-earth-1/
License: public domain (https://www.naturalearthdata.com/about/terms-of-use/). Downloaded 2026-12-25 from naciscdn.org.
Resampled from 10800x5400 GeoTIFF to 4096x2048 JPEG (natural-earth-1.jpg) and packed as a data URL in assets/atlas-texture.js for offline file:// WebGL use. Colours are graded in the shader; the source file is unmodified apart from resampling.

# Terrain relief
Gray Earth with Shaded Relief and Ocean Bottom (GRAY_50M_SR_OB, version 2.0.0), Natural Earth.
Source: https://www.naturalearthdata.com/downloads/50m-raster-data/50m-gray-earth/
License: public domain. Downloaded 2026-12-25 from naciscdn.org. Resampled to 4096x2048 JPEG (natural-earth-gray-relief.jpg) and packed in assets/relief-texture.js. Used as a hillshade to give both looks their 3D terrain and ocean depth.
