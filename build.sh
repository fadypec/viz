#!/bin/bash
set -e

echo "=== Building viz.fady.phd ==="

# CBA viz is static HTML — already in public/cba/, nothing to build
echo "✓ CBA viz (static HTML, no build needed)"

# Build mirror-viz → public/mirrorgaps/
echo "Building mirror-viz..."
npx vite build \
  --config src/mirror-viz/vite.config.js \
  --outDir ../../public/mirrorgaps \
  --emptyOutDir
echo "✓ Mirror viz built"

# Build screening-viz → public/snas/
echo "Building screening-viz..."
npx vite build \
  --config src/screening-viz/vite.config.js \
  --outDir ../../public/snas \
  --emptyOutDir
echo "✓ Screening viz built"

echo "=== All builds complete ==="
