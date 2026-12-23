# Scene improvement prompts

Each prompt is intended for a coding agent. Confirm the issue on the current tree first. Change only the relevant subsystem and include the validation evidence.

## 1. Forest edge — P1

[Open forest edge](http://localhost:3000/#landscape=meadows&seed=7&lighting=morning&forest=1.6&c.x=0.505&c.z=-3.16&c.altitude=0.0055&c.yaw=0.15&c.pitch=0.07&c.fov=54&c.lat=47.42&c.lon=12.84)

Observed in the live preview and saved render. Conifers have isolated dark clumps and thin, interrupted tips. Broadleaf crowns read as dense rounded masses. The distant tree line becomes a lumpy ridge. The foreground is dark and nearly uniform.

Investigate `plantModels.ts`, `plantField.ts`, `plantBounds.ts`, `forest.ts` and the tree atlas bake. Compare solid and volume crowns at identical settings. Test whether branch spacing, crown gaps, atlas sampling or the model-to-canopy transition causes the silhouette. Make branches taper toward the leader, retain irregular sky holes and ground trunks with contact shade. Check the ground lighting independently before changing exposure.

Accept when close silhouettes read as trees at 100% and the distant canopy has no abrupt transition. Check backlighting and camera movement for flicker.

## 2. Dense woodland — P1

[Open dense woodland](http://localhost:3000/#landscape=fjord&seed=67919&relief=1.03&erosion=2.5&water=0&ripples=0.34&greenery=1&forest=2&flowers=1&snow=2&crowns=solid&lighting=noon&bearing=78&elevation=25.5&clouds=0.11&cloudStorminess=0.12&fog=0&cloudMode=auto&cloudHeight=3300&haze=1.65&fogHeight=0.36&exposure=0&contrast=0.12&saturation=1.05&warmth=0&bloom=1&grain=0.3&vignette=0.35&c.x=1.6675&c.z=1.7489&c.altitude=0.0236&c.yaw=1.2399&c.pitch=-0.3295&c.fov=52&c.lat=33.3953&c.lon=59.9764)

The saved view shows repeated rounded crowns and a bumpy distant canopy. Some trees read as separate balls on poles.

Inspect species variation, size distributions and grove placement. Test restrained variation in crown shape and age within groves. Check trunk contact, canopy shadows and the transition around `TREE_MODEL_RANGE` and `CANOPY_RANGE`. Keep forest density fixed during A/B comparisons. Accept when repeated silhouettes diminish without creating floating trees or abrupt distance bands.

## 3. Alpine lake — P1

[Open Alpine landing](http://localhost:3000/#landscape=alpine&seed=10202&relief=1.2&erosion=1&water=0&snow=1.18&greenery=1&forest=0.95&flowers=0.6&ripples=0.14&haze=0.78&fogHeight=0.14&cloudMode=auto&cloudStorminess=0.1&cloudHeight=2000&contrast=0.08&saturation=1.02&warmth=0.04&bloom=0.55&grain=0.14&vignette=0.25&lighting=golden&bearing=34&elevation=11&clouds=0.34&fog=0.08&exposure=-0.04&c.x=1.299&c.z=0.75&c.altitude=0.34&c.yaw=-2.3562&c.pitch=-0.015&c.fov=56&c.lat=46.58&c.lon=7.96)

The live view and saved frame show broad horizontal bright bands across the mountain face, a crowded small-cloud pattern and a smooth green-to-rock transition. The lake is a strong feature. The bands may be cloud shadows or terrain shading.

Isolate cloud shadows, direct light and rock material in diagnostic renders. Determine whether bands track cloud motion or geological coordinates. If shadows are responsible, test cloud shadow footprint and optical depth; if geology is responsible, align strata with landform structure and vary exposure by slope. Preserve water shading. Accept when mountain texture follows plausible relief and shadows correspond to the sky.

## 4. Dolomites — P1

[Open Dolomites sunset](http://localhost:3000/#landscape=dolomites&seed=29681&relief=1.25&erosion=1&water=0&snow=1&greenery=0.9&forest=0.85&flowers=0.4&ripples=0.12&haze=0.82&fogHeight=0.18&cloudMode=auto&cloudStorminess=0.12&cloudHeight=2200&contrast=0.08&saturation=0.9&warmth=-0.03&bloom=0.45&grain=0.14&vignette=0.28&lighting=sunset&bearing=-32&elevation=4&clouds=0.24&fog=0.22&exposure=0&c.x=0&c.z=-1.5&c.altitude=0.2&c.yaw=-0.7854&c.pitch=0.01&c.fov=50&c.lat=46.54&c.lon=12.14)

The saved view has dark rounded ridges and a bright pink sky. The described pale towers are hard to distinguish. The central pink haze appears concentrated above the basin.

Inspect terrain silhouette, rock albedo, low-sun illumination and fog separately. Test a more angular limestone form with coherent bedding and talus below cliffs. Compare a neutral daylight render before adjusting sunset color. Validate the fog with fog set to zero and restored. Accept when towers remain legible and fog occupies low areas with believable depth.

## 5. Fjord wall — P2

[Open fjord wall](http://localhost:3000/#landscape=fjord&seed=51147&lighting=golden&c.x=-0.8481&c.z=-8.9194&c.altitude=0.01&c.yaw=-0.7&c.pitch=0.04&c.fov=52&c.lat=62.10&c.lon=7.09)

The saved left wall is very dark and the near ridge shows regular diagonal striping. A few pointed silhouettes sit on the upper-left edge.

Inspect bed-coordinate shading, terrain normals and tree placement on steep slopes. Test a daylight rig and a reverse view to distinguish light direction from material repetition. Keep bedding tied to the rock geometry and prevent trees on implausibly steep exposed rock. Accept when the wall retains readable texture without flattening its shaded side.

## 6. Meadows and aerial land cover — P2

[Open meadow shore](http://localhost:3000/#landscape=meadows&seed=7&lighting=morning&c.x=0.45&c.z=-3.35&c.altitude=0.012&c.yaw=0.4832&c.pitch=0.0&c.fov=60&c.lat=47.42&c.lon=12.84)

[Open aerial view](http://localhost:3000/#landscape=meadows&seed=7&lighting=morning&clouds=0&fog=0&c.x=0.45&c.z=-3.35&c.altitude=3&c.pitch=-1.39&c.yaw=0&c.fov=60&c.lat=47.42&c.lon=12.84)

Saved meadow foreground looks dark and uniform; the sky dominates the shore frame. Aerial parcels have irregular colored patches and narrow drainage lines. Check whether parcel edges and tracks remain believable at multiple heights.

Inspect `meadow.ts`, `groundDetail.ts`, `landCover.ts` and `terrainShading.ts`. Test plant-scale variation and lighting under clear daylight. Keep flowers at plausible scale and fade unresolved detail. Consider a lower sky share in the preset camera only after comparing the unchanged framing. Accept when ground reads at close range and aerial fields remain coherent.

## 7. Clouds and weather — P2

[Open Highlands storm](http://localhost:3000/#landscape=highlands&seed=66773&crowns=solid&relief=1.35&erosion=1.1&water=0&snow=0.7&greenery=1&forest=0.8&flowers=0.3&ripples=0.32&haze=0.82&fogHeight=0.2&cloudMode=auto&cloudStorminess=0.82&cloudHeight=2000&contrast=0.1&saturation=0.94&warmth=-0.04&bloom=0.4&grain=0.18&vignette=0.32&lighting=storm&bearing=40&elevation=14&clouds=0.74&fog=0.2&exposure=0&c.x=1.5&c.z=0&c.altitude=0.18&c.yaw=1.1781&c.pitch=0.015&c.fov=52&c.lat=56.68&c.lon=-5.0)

[Open Alpine morning](http://localhost:3000/#landscape=alpine&seed=10202&lighting=morning&c.x=0.6&c.z=-6.5&c.altitude=0.45&c.yaw=0&c.pitch=-0.19&c.fov=60&c.lat=46.58&c.lon=7.96)

The saved meadow and Alpine frames show repeated small cloud fragments toward the horizon. Live refinement initially showed visible speckle. Determine how much remains after convergence.

Inspect `clouds.ts`, `weather.ts`, `cloudShade.ts` and `cloudConstants.ts`. Compare isolated cloud layers and clear sky, then vary footprint filtering and sample count independently. Preserve large-scale weather structure. Accept when distant clouds merge naturally and converged stills show no conspicuous speckle or regular repetition.

## 8. Composition and geographic claims — P2

[Open Earth orbit](http://localhost:3000/#landscape=alpine&seed=7&crowns=solid&relief=1&erosion=1&water=0&snow=1&greenery=1&forest=1&flowers=1&ripples=0.3&haze=1&fogHeight=0.15&cloudMode=auto&cloudStorminess=0.15&cloudHeight=2000&contrast=0.12&saturation=1.08&warmth=0&bloom=0.55&grain=0.12&vignette=0.25&lighting=morning&bearing=110&elevation=38&clouds=0.45&fog=0&exposure=-0.15&c.x=0&c.z=0&c.altitude=16500&c.yaw=0&c.pitch=-1.565&c.fov=40&c.lat=36&c.lon=16)

Review `scenicFrame.ts`, `camera.ts` and `catalog.ts`. Scenic water scoring rewards open water and flank height but does not directly score subject placement, horizon position or lighting. Test candidate views against those criteria using the same terrain. Retain manual camera overrides. Check whether named gallery locations match the displayed terrain and label artistic interpretations clearly where appropriate.

## 9. Wallpaper export — P2

[Open Alpine landing](http://localhost:3000/#landscape=alpine&seed=10202&relief=1.2&erosion=1&water=0&snow=1.18&greenery=1&forest=0.95&flowers=0.6&ripples=0.14&haze=0.78&fogHeight=0.14&cloudMode=auto&cloudStorminess=0.1&cloudHeight=2000&contrast=0.08&saturation=1.02&warmth=0.04&bloom=0.55&grain=0.14&vignette=0.25&lighting=golden&bearing=34&elevation=11&clouds=0.34&fog=0.08&exposure=-0.04&c.x=1.299&c.z=0.75&c.altitude=0.34&c.yaw=-2.3562&c.pitch=-0.015&c.fov=56&c.lat=46.58&c.lon=7.96)

Review `viewport.ts`, `renderer.ts`, `exportImage.ts` and `useWallpaperExport.ts`. Export 1080p, 4K, ultrawide and phone crops. Compare framing with the preview, inspect tile boundaries, cloud grain and shadow detail. Check cancellation and reduced-size notices. Use a dark night scene to test the brightness-based blank-image heuristic. Treat failures as hypotheses until reproduced.
