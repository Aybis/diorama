# Diorama — World Cross-Section Encyclopedia & Master Catalog

> **Know how everything works from the inside.**  
> Organized by **Continent → Country → Diorama** — built for **everyone**: curious kids, students, architects, engineers, historians, and lifelong learners.

---

## 1. What Is Diorama? (Vision for Everyone)

**Diorama** is an interactive, animated illustrated cross-section web application inspired by classic cutaway books (*Incredible Cross-Sections*). Instead of static illustrations or dry textbook diagrams, every structure, vessel, ecosystem, and machine is sliced open at 60 frames per second so anyone can see **how the hidden parts inside actually work together**.

### Dual-Depth Learning Philosophy
Every diorama is designed to serve two audiences simultaneously without dumbing down the science or intimidating newcomers:

1. **Explorer Layer (All Ages & Visual Learners)**
   - **Live 60fps Mechanical & Environmental Animations:** Watch bascules swing open, underground cage lifts rise, water fill canal locks, or magma and heat currents circulate.
   - **Clickable Miniature Citizens & Workers:** Click any person inside the scene to smoothly lock the camera onto them and read their live role, location, and first-person thought bubble.
   - **Interactive `Actions` & Speed Controls (`1x` / `4x` / Pause):** Pull the levers yourself—raise a bridge, fire a broadside, stoke a furnace, or trigger an earthquake simulation.
   - **Guided `Tour` & "Did You Know?" Callouts:** Step through numbered pins with memorable stories and surprising historical facts.

2. **Engineering & Science Layer (Teens, Students, Engineers & Enthusiasts)**
   - **Real Structural Physics & Trade-offs:** Counterweight balancing, hydrostatic pressure, seismic phase-lag damping, thermal mass, buoyancy, thermodynamics, and subsurface drainage strata.
   - **Authentic Materials & Scale:** Specific dimensions, rock/timber types, pressures, temperatures, and historical dates verified against real-world architectural and engineering records.

### Core Interaction Engine (Current Codebase)
- **Scene Registry & Data Model:** `src/engine/types.ts` & `src/scenes/index.ts`
- **Procedural Parchment & Mechanical Renderer:** `src/engine/drawUtils.ts`
- **High-DPI Pan/Zoom Camera & Hit-Testing Canvas:** `src/components/CutawayCanvas.tsx`
- **UI Chrome (Atlas Modal, Callouts, Follow Mode, Actions, Audio):** `src/components/TopBar.tsx`, `src/components/ScenesGallery.tsx`, `src/components/CalloutCard.tsx`, `src/components/FollowBanner.tsx`, `src/engine/sound.ts`

---

## 2. Current Project Inventory (4 Live Dioramas)

All 4 dioramas currently implemented in code live in **Europe**. Expanding across **all 7 continents + global frontiers** transforms Diorama into a true world encyclopedia.

| Continent | Country | Diorama | Era | Source File | Status | Live Animated Mechanisms |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Europe | United Kingdom | **Tower Bridge** | 1894 | `src/scenes/towerBridge.ts` | ✅ Live | Raising bascule spans, swinging counterweights, pinion gears, hydraulic lifts, accumulators, road traffic, Thames ships |
| Europe | United Kingdom | **HMS Victory** | 1805 | `src/scenes/hmsVictory.ts` | ✅ Live | Pitching oak hull, reefable sails, firing broadside cannons with recoil & smoke, droppable anchor, below-decks lanterns |
| Europe | United Kingdom | **Roman Bath House (Aquae Sulis)** | c. 120 AD | `src/scenes/romanBath.ts` | ✅ Live | Aqueduct sluice flow, roaring Praefurnium furnace, animated Hypocaust underfloor & wall *tubuli* heat currents, rising steam |
| Europe | Italy | **The Colosseum** | 80 AD | `src/scenes/colosseum.ts` | ✅ Live | Two-story Hypogeum capstan winch, counterweighted cage lift opening arena trapdoor, sparring gladiators, Velarium awning, cheering tiers |

---

## 3. Master World Catalog (`Continent → Country → Diorama`)

A curated blueprint of **37 dioramas** spanning **all 7 Continents** plus **Beyond Earth & Universal Science Frontiers**—arranged so users can explore the whole planet (and beyond) by **Continent → Country → Diorama**.

---

### Asia

#### Indonesia

##### 1. Borobudur Temple — Hidden Base & Monsoon Hydraulics (c. 800 AD) `[Planned · Phase 1]`
- **Category:** Ancient Structural Engineering · Hydraulics
- **Cutaway Layers (What You See Inside):**
  - Dry-laid mortarless volcanic *andesite* stone skin fitted tightly around a natural earthen hill core.
  - The **Hidden Base (*Kaki Tertutup* / *Karmawibhangga*)**: 160 intricately carved relief panels buried behind a massive secondary stone encasement built during construction to stop the hill from sliding outward.
  - Layered internal stone, volcanic gravel, and crushed-rock drainage core filtering tropical monsoon rainwater away from the clay fill.
  - Over 100 sculpted ***jaladwara*** corner water spouts throwing runoff clear of the lower walls.
  - Three cosmological tiers (*Kāmadhātu*, *Rūpadhātu*, *Ārūpyadhātu*) topped by weight-saving perforated lattice stupas.
- **Animated Mechanisms:** Monsoon rain falling onto upper terraces, percolating through subsurface gravel filters, and jetting cleanly out of the *jaladwara* gargoyle spouts.
- **Interactive Actions:** *Monsoon Downpour*, *Reveal Hidden Karmawibhangga Base*, *Seismic Sway Test*.
- **Clickable People:** Sailendra master stonemason, drainage inspector, pilgrim ascending the galleries, archaeologist J.W. IJzerman (1885).
- **What Everyone Learns:** Why ancient builders intentionally buried 160 finished carvings—discovering geotechnical retaining walls and hydrostatic pressure relief centuries before modern soil mechanics.

##### 2. Phinisi Traditional Wooden Schooner (South Sulawesi) `[Planned]`
- **Category:** Maritime Craft · Living Heritage
- **Cutaway Layers (What You See Inside):** Shell-first ironwood (*ulin*) hull built without blueprints before internal ribs are fitted, twin side-hung stern rudders, seven-sail gaff-schooner rigging, spice and timber cargo hold, crew galley.
- **Animated Mechanisms:** Wave pitching, billowing twin staysails and mainsails, rotating twin rudder tillers, Konjo shipwrights caulking seams with tree resin.
- **Interactive Actions:** *Set All 7 Sails*, *Monsoon Crosswind*, *Lower Cargo Derrick*.
- **Clickable People:** *Panrita Lopi* (master boatbuilder), helmsman, sail rigger, spice merchant.
- **What Everyone Learns:** How "shell-first" shipbuilding works and why Bugis-Makassar sailors navigated the entire archipelago using stars, currents, and swell patterns.

##### 3. Subak Balinese Water Temple & Rice Terraces (Bali) `[Planned]`
- **Category:** Ecological Hydraulics · Agriculture
- **Cutaway Layers (What You See Inside):** Volcanic river *empalan* diversion weir, hand-carved underground *aungan* irrigation tunnels, *Pura Ulun Danu* water-sharing temple sluices, stepped volcanic paddy terraces, and natural duck/fish pest-control water levels.
- **Animated Mechanisms:** Mountain spring water splitting through carved wooden *temuku* proportional dividers, flooding and draining terraced paddies in synchronized downstream waves.
- **Interactive Actions:** *Open Temple Sluice Gate*, *Synchronized Planting Cycle*, *Rainy Season Surge*.
- **Clickable People:** *Pekaseh* (Subak water master), tunnel digger, rice farmer herding ducks, temple priest.
- **What Everyone Learns:** How a 1,000-year-old cooperative water-sharing network solves upstream-vs-downstream conflict and controls pests organically without chemicals.

---

#### Japan

##### 4. Hōryū-ji Five-Story Pagoda — *Shinbashira* Seismic Damper (607 AD) `[Planned · Phase 1]`
- **Category:** Seismic Engineering · Timber Architecture
- **Cutaway Layers (What You See Inside):**
  - Five **independent, unbolted box-like timber tiers** stacked vertically with zero continuous outer columns from ground to roof.
  - Complex ***masugumi*** interlocking wood-on-wood bracket systems that allow controlled micro-sliding and absorb kinetic quake energy through friction.
  - The ***shinbashira*** ("heart pillar"): a massive central cypress trunk passing through open gaps in every floor—bearing **zero dead load** from the surrounding roofs.
  - Deep overhanging eaves acting as counterbalancing weights (the "balancing toy" effect) and bronze *kurin* spire at the summit.
- **Animated Mechanisms:** Out-of-phase "snake dance" tier swaying during seismic waves while the central *shinbashira* bumps and dampens lateral whip, preventing collapse.
- **Interactive Actions:** *Trigger Magnitude 7.5 Earthquake*, *Show Friction Joint Heat*, *Compare with Tokyo Skytree Core*.
- **Clickable People:** *Miya-daiku* master temple carpenter, novice checking *masugumi* wedges, structural engineer measuring phase lag.
- **What Everyone Learns:** Why rigid buildings snap in earthquakes while flexible, unbolted timber tiers—and a non-load-bearing central pendulum—still inspire the world's tallest towers like Tokyo Skytree.

##### 5. G-Cans Metropolitan Area Outer Underground Discharge Channel (Tokyo, 2006) `[Planned · Phase 3]`
- **Category:** Modern Megastructure · Urban Flood Control
- **Cutaway Layers (What You See Inside):** Five 70-meter-deep concrete containment silos (large enough to fit the Statue of Liberty), 6.3 km of deep shield-bored tunnels 50m under Tokyo, the "Underground Parthenon" Pressure-Adjusting Water Tank (supported by 59 massive concrete pillars), and four 14,000-hp aircraft-derived turbine pumps discharging into the Edo River.
- **Animated Mechanisms:** River overflow plunging into Silo #1, surging down the underground tunnel, filling the pillared surge tank, and blasting out through turbine jets.
- **Interactive Actions:** *Typhoon Flood Surge*, *Start 14,000-hp Turbine Pumps*, *Drain Surge Tank*.
- **Clickable People:** Control-room hydrologist, tunnel safety inspector on catwalk, turbine maintenance engineer.
- **What Everyone Learns:** How a megacity hides an entire subterranean cathedral to protect millions of homes from typhoon flooding.

---

#### China

##### 6. Three Gorges Dam & Vertical Ship Lift (Hubei, 2006) `[Planned]`
- **Category:** Megastructure · Hydroelectric Power & River Locks
- **Cutaway Layers (What You See Inside):** 2.3 km concrete gravity dam wall, deep reservoir penstocks feeding 32 giant Francis hydroelectric turbines, 5-stage stepped ship locks, and the counterweighted vertical ship elevator capable of lifting 3,000-ton vessels 113 meters in one stroke.
- **Animated Mechanisms:** Water plunging through curved penstocks to spin turbine runners, generator rotors, stepped lock gates, and the massive vertical ship caisson gliding smoothly on rack-and-pinion gears.
- **Interactive Actions:** *Operate Vertical Ship Lift*, *Open Flood Spillway Gates*, *Peak Grid Power Mode*.
- **Clickable People:** Turbine hall engineer, ship-lift pilot, river freighter captain.
- **What Everyone Learns:** How potential energy in a river turns into electricity for millions while simultaneously hoisting ships over a 185-meter wall.

##### 7. Forbidden City & *Dou-Gong* Imperial Palace Hall (Beijing, 1420) `[Planned]`
- **Category:** Classical Timber Engineering · Thermal Architecture
- **Cutaway Layers (What You See Inside):** Nail-free interlocking *dougong* bracket clouds supporting heavy glazed-tile roofs, subterranean *huodi* brick underfloor charcoal heating flues beneath golden-brick floors, and sunken cisterns for fire prevention.
- **Animated Mechanisms:** Charcoal firebox glowing below floor slabs, warm flue gases winding under the throne room, *dougong* brackets flexing during tremors.
- **Interactive Actions:** *Light Winter Underfloor Heating*, *Seismic Flex Demo*, *Open Imperial Courtyard Gates*.
- **Clickable People:** Court architect, winter furnace stoker, imperial astronomer, palace guard.
- **What Everyone Learns:** How ancient Chinese joinery achieved earthquake resilience without a single iron nail and heated massive halls invisibly from below.

---

#### India

##### 8. Chand Baori Stepwell (Rajasthan, c. 800 AD) `[Planned]`
- **Category:** Arid Hydraulics · Passive Microclimate
- **Cutaway Layers (What You See Inside):** 3,500 symmetrical crisscrossing stone steps descending 30 meters (13 stories) into a subterranean monsoon-fed groundwater aquifer, flanked by shaded royal pavilions and stone water-collection channels.
- **Animated Mechanisms:** Groundwater level rising during monsoon recharge, cool dense air pooling at the bottom basin (5–6°C cooler than street level), water-carriers ascending steps with brass pots.
- **Interactive Actions:** *Monsoon Recharge Cycle*, *Thermal Air-Flow Overlay*, *Dry Season Drawdown*.
- **Clickable People:** Water-bearer, medieval traveler resting in shaded pavilion, stone mason, hydrologist.
- **What Everyone Learns:** How sunken geometry creates both a reliable desert reservoir and a natural air-conditioned community gathering space.

---

#### United Arab Emirates

##### 9. Burj Khalifa — Buttressed Core & Skyscraper Systems (Dubai, 2010) `[Planned]`
- **Category:** Supertall Structural Engineering · Building Systems
- **Cutaway Layers (What You See Inside):** Y-shaped reinforced-concrete "buttressed core" and 192 friction piles anchored 50m deep, spiraled setback floors that "confuse the wind" to break vortex shedding, sky-lobby elevator transfer decks, tuned liquid/mass wind dampers, and HVAC condensate-water recovery piping.
- **Animated Mechanisms:** Wind streamlines swirling around setbacks without building resonance, double-deck express elevators zooming between sky-lobbies, condensate water dripping down to irrigate exterior gardens.
- **Interactive Actions:** *Desert Gale Wind Test*, *Rush-Hour Elevator Dispatch*, *Water-Recovery Cutaway*.
- **Clickable People:** High-altitude facade cleaner, elevator mechanic, structural wind engineer, observation-deck visitor.
- **What Everyone Learns:** Why a 828-meter tower doesn't blow over in the wind—and how every step in its Y-shaped profile solves a real aerodynamic problem.

---

#### Singapore

##### 10. Jewel Changi Airport & HSBC Rain Vortex (2019) `[Planned]`
- **Category:** Biophilic Architecture · Closed-Loop Hydraulics
- **Cutaway Layers (What You See Inside):** Toroidal glass-and-steel diagrid dome resting on a ring beam, 40-meter central indoor waterfall dropping through a funnel oculus into a two-story subterranean pump & rainwater-harvesting tank, Skytrain viaduct passing cleanly through the indoor forest valley.
- **Animated Mechanisms:** Rainwater cascading down the central vortex, underground cistern pumps recirculating water back to the roof ring, automated Skytrain gliding above terraced gardens.
- **Interactive Actions:** *Tropical Thunderstorm Harvest*, *Evening Light-and-Water Mode*, *Dispatch Airport Skytrain*.
- **Clickable People:** Botanist tending indoor canopy, hydraulics technician below the vortex, traveler on the Skytrain.
- **What Everyone Learns:** How modern architects turn tropical stormwater management into a cooling architectural centerpiece integrated with live transit.

---

### Europe

#### United Kingdom

##### 11. Tower Bridge (London, 1894) `[✅ Live — src/scenes/towerBridge.ts]`
- **Category:** Victorian Steam-Hydraulics · Bascule Bridge
- **Cutaway Layers (What You See Inside):** Granite piers hiding watertight subterranean bascule counterweight pits, rotating pinion gears, hydraulic passenger lifts, spiral staircases, high-level tension walkways, and suspension eyebar chains.
- **Animated Mechanisms:** Twin 1,100-ton bascule leaves swinging upward while 420-ton counterweights drop into the pits, hydraulic accumulators rising/falling, horse-drawn omnibuses halting at red gates, tall steam-schooners sailing through.
- **Interactive Actions:** *Raise / Lower Bascules*, *Send Tall Steam-Schooner*, *Victorian Rush Hour*, *Dusk Gaslights*.
- **Clickable People:** 11 named characters (walkway strollers, lift attendants, hydraulic engineers, bridge watchmen, signalman).
- **What Everyone Learns:** How seesaw counterweight physics allowed Victorian steam-pressurized water (750 psi) to lift 1,100-ton bridge leaves in 60 seconds.

##### 12. HMS Victory (Portsmouth, 1805) `[✅ Live — src/scenes/hmsVictory.ts]`
- **Category:** Naval Architecture · Age of Sail
- **Cutaway Layers (What You See Inside):** Copper-sheathed oak hull sliced lengthwise showing Admiral's Great Cabin, Upper/Middle/Lower Gun Decks (104 cannons), Orlop Cockpit & Grand Powder Magazine lit safely behind glass, and the Hold packed with water casks, ballast, and chain bilge pumps.
- **Animated Mechanisms:** Ocean swell pitching, reefable square sails, broadside cannon fire with barrel recoil & drifting gunsmoke, dropping/weighing bower anchor, warm lantern glow.
- **Interactive Actions:** *Fire Broadside Salute*, *Set / Reef Full Sails*, *Drop / Weigh Anchor*, *Below-Decks Lanterns*.
- **Clickable People:** Admiral, helmsman, gun captain, powder monkey, ship's surgeon, bilge pumper, crow's nest lookout.
- **What Everyone Learns:** How 850 sailors lived, fought, navigated, and kept a floating wooden city dry and safe from gunpowder explosions.

##### 13. Roman Bath House — Aquae Sulis (Bath, c. 120 AD) `[✅ Live — src/scenes/romanBath.ts]`
- **Category:** Ancient Civil & Thermal Engineering
- **Cutaway Layers (What You See Inside):** Gravity-fed stone aqueduct & lead cistern, Frigidarium cold plunge, Tepidarium warm hall, domed Caldarium hot bath, Hypocaust suspended marble floor over brick *pilae*, hollow *tubuli* wall chimneys, and Praefurnium wood furnace.
- **Animated Mechanisms:** Aqueduct waterfall, roaring furnace flames, animated hot-air currents circulating under floors and rising up walls, steam clouds drifting out the roof vent.
- **Interactive Actions:** *Stoke the Furnace*, *Open Aqueduct Sluice*, *Heat-Flow Cutaway*.
- **Clickable People:** Bathing citizens, philosopher, furnace stoker, aqueduct inspector.
- **What Everyone Learns:** How Roman engineers built central underfloor heating and gravity-fed municipal plumbing two millennia ago.

##### 14. London Underground — Cut-and-Cover to Deep Tube (1863–Present) `[Planned]`
- **Category:** Subterranean Transit · Tunneling Engineering
- **Cutaway Layers (What You See Inside):** Street-level Victorian townhouses and buried rivers (Fleet/Tyburn), shallow brick cut-and-cover Metropolitan Line arches, deep cast-iron shield-bored Tube tunnels 40m down, inclined escalator machine pits, and huge surface ventilation fan shafts.
- **Animated Mechanisms:** Steam & electric trains passing on stacked levels, escalators cycling steps over hidden sprockets, ventilation shafts pulling warm air upward.
- **Interactive Actions:** *Rush-Hour Train Dispatch*, *Airflow & Piston-Effect Overlay*, *Track Maintenance Mode*.
- **Clickable People:** Tube driver, station announcer, escalator mechanic, commuter with umbrella.
- **What Everyone Learns:** Why shallow and deep Tube lines look completely different underground—and how moving trains themselves act like pistons pushing fresh air through stations.

---

#### Italy

##### 15. The Colosseum (Rome, 80 AD) `[✅ Live — src/scenes/colosseum.ts]`
- **Category:** Classical Architecture · Stage Machinery
- **Cutaway Layers (What You See Inside):** 4-story travertine facade, sloped marble *cavea* tiers with vaulted *vomitoria* exit stairs, sandy *harena* timber floor with hinged trapdoors, 2-story underground Hypogeum tufa tunnels, wooden capstan winches, counterweight cage lifts, and top-rim *velarium* masts.
- **Animated Mechanisms:** Capstan bars turning to hoist cage lifts up through swinging arena trapdoors, sparring gladiators, rippling crowd cheers, unfurling *velarium* canvas sails.
- **Interactive Actions:** *Hoist Hypogeum Lifts*, *Unfurl Velarium Awning*, *Gladiator Sparring*, *Crowd Ovation*.
- **Clickable People:** Gladiators, Roman senator, fleet sailor rigger, hypogeum stagehands, lift rider.
- **What Everyone Learns:** How ancient stagecraft surprised 50,000 spectators using muscle-powered elevators and naval rigging.

##### 16. Venetian Arsenale — Pre-Industrial Moving Assembly Line (Venice, 1500s) `[Planned]`
- **Category:** Industrial History · Maritime Manufacturing
- **Cutaway Layers (What You See Inside):** Walled canal shipyard basins, standardized timber seasoning sheds, ropewalk gallery (*Corderie*), oar workshop, cannon foundry, and a central canal where unfinished war-galley hulls floated past specialized outfitting windows.
- **Animated Mechanisms:** Galley hull gliding smoothly down the canal past successive bays—picking up ribs, planks, mast, ropes, biscuits, and cannons like a Renaissance Henry Ford assembly line.
- **Interactive Actions:** *Build a Galley in a Day*, *Ropewalk Twisting Demo*, *Launch Into Lagoon*.
- **Clickable People:** *Arsenalotti* shipwright, rope maker, artillery caster, Venetian Admiral.
- **What Everyone Learns:** That moving assembly lines with standardized interchangeable parts existed in Venice 350 years before the automobile factory.

---

#### Netherlands

##### 17. Kinderdijk Polder Windmill & Archimedes Screw (1740) `[Planned]`
- **Category:** Wind Power · Land Reclamation Hydraulics
- **Cutaway Layers (What You See Inside):** Rotating thatched octagonal smock cap, canvas-trimmed lattice sails, massive wooden windshaft with brake wheel, vertical kingpost, lantern pinions, and an inclined enclosed Archimedes screw lifting low polder water up into a higher ring canal (*boezem*).
- **Animated Mechanisms:** Sails spinning in North Sea wind, wooden crown gears meshing, spiral Archimedes screw churning water buckets upward step by step.
- **Interactive Actions:** *Raise / Reef Sail Canvas*, *Storm-Surge Pumping*, *Apply Wooden Brake*.
- **Clickable People:** Miller, polder dike inspector, apprentice greasing oak gear teeth.
- **What Everyone Learns:** How an entire country below sea level stays dry using wind energy, mechanical gear reduction, and Archimedes' 2,200-year-old screw pump.

---

#### France & Switzerland

##### 18. CERN Large Hadron Collider & ATLAS Detector (Geneva, 2008) `[Planned]`
- **Category:** Particle Physics · Cryogenic Megascience
- **Cutaway Layers (What You See Inside):** Surface control room and agricultural fields above 100m of limestone bedrock, circular beam tunnel housing niobium-titanium superconducting dipole magnets cooled by liquid helium to 1.9 K (colder than outer space), and the 7-story ATLAS cylindrical "onion" detector cavern (inner tracker → calorimeters → muon spectrometer).
- **Animated Mechanisms:** Counter-rotating proton bunches racing around the ring, colliding at the heart of ATLAS, sending color-coded particle tracks flaring through detector shells.
- **Interactive Actions:** *Inject Proton Beams*, *Trigger High-Energy Collision*, *Cryogenic Cooling Flow*.
- **Clickable People:** Shift physicist, cryogenics engineer, magnet technician on tunnel bicycle.
- **What Everyone Learns:** How scientists accelerate protons to 99.999999% the speed of light underground to reconstruct what matter is made of.

---

#### Norway

##### 19. North Sea Floating Offshore Wind & Subsea Power Platform `[Planned]`
- **Category:** Renewable Energy · Marine Engineering
- **Cutaway Layers (What You See Inside):** Deep submerged spar-buoy steel cylinder filled with iron-ore/water ballast and moored by catenary chains to the seabed, hollow tower elevator, nacelle housing main shaft, planetary gearbox & generator, and armored HVDC subsea power cable buried in the seafloor.
- **Animated Mechanisms:** 100-meter rotor blades pitching into gusts, internal gearbox & generator spinning, ocean waves surging around the floating ballast hull, glowing power pulses racing down the subsea cable.
- **Interactive Actions:** *Gale-Force Blade Pitch*, *Crew Transfer Boat*, *Subsea Power Grid View*.
- **Clickable People:** Turbine rope-access technician, offshore skipper, grid dispatcher.
- **What Everyone Learns:** How engineers anchor skyscraper-sized wind turbines in deep ocean water where fixed foundations cannot reach the seabed.

---

### Africa

#### Egypt

##### 20. Great Pyramid of Giza — Relieving Chambers & Passages (c. 2560 BC) `[Planned · Phase 1]`
- **Category:** Ancient Megalithic Engineering · Structural Load Mechanics
- **Cutaway Layers (What You See Inside):**
  - **26° Descending Passage** carved into solid limestone bedrock down to the unfinished Subterranean Chamber.
  - **26° Ascending Passage** leading into the **46-meter corbelled Grand Gallery** (stepped overhanging stone vaulting).
  - Horizontal passage to the gabled **Queen's Chamber**.
  - The **Antechamber** with vertical wall grooves housing sliding **granite portcullis deadbolt slabs**.
  - The red Aswan granite **King's Chamber** capped by **five stacked hollow weight-relieving chambers** and a massive **gabled limestone roof** that deflects thousands of tons of crushing weight sideways into flanking masonry.
  - Narrow diagonal **star/air shafts** aligned toward northern and southern constellations.
- **Animated Mechanisms:** Animated force-vector arrows showing how the gabled relieving roof diverts crushing pyramid weight around the King's Chamber; sliding granite portcullis sealing sequence; workers hauling sledges on wet sand outside.
- **Interactive Actions:** *Show Load-Diversion Stress Lines*, *Drop Portcullis Deadbolts*, *Star-Shaft Alignment Night Mode*.
- **Clickable People:** Royal master builder Hemiunu, granite mason, scribe, modern muon-tomography researcher.
- **What Everyone Learns:** Why the pyramid's most brilliant engineering lies above the King's Chamber—five empty stone chambers built solely to keep the ceiling from snapping under 6 million tons of limestone.

---

#### Morocco

##### 21. *Khettara* Underground Aqueduct & Traditional Riad (Marrakech / Tafilalet) `[Planned]`
- **Category:** Desert Hydraulics · Passive Bioclimatic Architecture
- **Cutaway Layers (What You See Inside):** Gently sloped subterranean *khettara* (qanat) tunnel tapping an upland alluvial water table beneath arid desert gravel, vertical maintenance/ventilation shafts every 15m, flowing directly into a shaded *riad* courtyard fountain, orange trees, and tiled steam *hammam*.
- **Animated Mechanisms:** Zero-evaporation underground water flowing quietly beneath hot desert sands, rising warm air escaping upward through the open *riad* courtyard (thermal chimney effect), cooling adjacent rooms naturally.
- **Interactive Actions:** *Desert Noon Thermal Overlay*, *Clean Maintenance Shaft*, *Divert Water to Oasis Gardens*.
- **Clickable People:** *Khettara* tunnel maintainer, riad homeowner, ceramic tile artisan (*zellige*).
- **What Everyone Learns:** How desert communities transport water for kilometers without pumps or evaporation—and cool entire houses using courtyard physics.

---

#### Mali

##### 22. Great Mosque of Djenné — Living Earth Architecture (1907 / 13th c.) `[Planned]`
- **Category:** Earthen Architecture · Community Maintenance
- **Cutaway Layers (What You See Inside):** Thick sun-baked *banco* (mud-brick and rice-husk) walls acting as thermal-mass batteries, protruding palm-wood *toron* beams serving simultaneously as structural reinforcement and permanent scaffolding, roof-top removable ceramic ventilation caps, and interior prayer-hall colonnade.
- **Animated Mechanisms:** Daytime desert heat absorbed slowly by thick earth walls while cool night breezes purge heat through open roof ceramic pots; community *Crépissage* workers climbing *toron* beams to apply fresh river mud plaster.
- **Interactive Actions:** *Day/Night Thermal Mass Cycle*, *Open Roof Ventilation Caps*, *Annual Crépissage Festival*.
- **Clickable People:** Master mason (*barey*), mud-carrier, community elder, apprentice climbing *toron* beams.
- **What Everyone Learns:** Why the world's largest mud-brick building stays remarkably cool inside—and how architecture becomes a living annual community ritual.

---

#### South Africa

##### 23. Ultra-Deep Gold Mine — 4 km Below Earth (Mponeng) `[Planned]`
- **Category:** Deep Mining · Geothermal Refrigeration
- **Cutaway Layers (What You See Inside):** Surface headgear & twin winding drums, two-stage vertical drop shafts descending 4 kilometers into Precambrian rock, underground haulage tunnels, **ice-slurry refrigeration plants** cooling air against 60°C rock walls, seismic micro-monitoring probes, and hydraulic ore-skip hoists.
- **Animated Mechanisms:** Double-deck miner cages descending rapidly, ice slurry pumped down insulated pipes to chill underground air exchangers, ore skips tipping gold-bearing reef rock.
- **Interactive Actions:** *Run Ice-Slurry Cooling Plant*, *Hoist Ore Skip to Surface*, *Show Geothermal Rock Heat*.
- **Clickable People:** Shaft hoist operator, deep-rock geologist, refrigeration engineer, miner.
- **What Everyone Learns:** The astonishing thermal and mechanical engineering required for humans to work 4 kilometers beneath the Earth's crust.

---

#### Kenya

##### 24. Olkaria Geothermal Power Station (Great Rift Valley) `[Planned]`
- **Category:** Clean Baseload Energy · Volcanology
- **Cutaway Layers (What You See Inside):** Tectonically rifting crust and fractured volcanic reservoir holding superheated brine at 300°C, deep production boreholes, surface cyclone steam-water separator, steam turbine & generator hall, cooling towers, and reinjection well returning cooled water back underground.
- **Animated Mechanisms:** Superheated water flashing to steam as it rises, spinning separator cyclones, turbine blades whirling, cooling-tower plumes rising, cooled brine returning cleanly to sustain reservoir pressure.
- **Interactive Actions:** *Open Production Wellhead*, *Closed-Loop Reinjection View*, *Peak Grid Output*.
- **Clickable People:** Geothermal driller, turbine engineer, Rift Valley ecologist.
- **What Everyone Learns:** How East Africa's Rift Valley taps volcanic heat deep underground for 24/7 renewable electricity.

---

### North & Central America

#### Panama

##### 25. Panama Canal Locks — Gravity Water Elevator (1914 / 2016) `[Planned · Phase 1]`
- **Category:** Civil & Hydraulic Engineering · Maritime Transit
- **Cutaway Layers (What You See Inside):**
  - Concrete twin-lane lock chambers with **14-meter-thick walls** housing **5.5-meter main longitudinal culverts** and branching lateral underfloor culverts feeding **~100 floor ports** per chamber.
  - **Buoyant hollow V-shaped miter gates** pointing upstream so water pressure forces them tighter together.
  - Electric cog-rail **"mule" towing locomotives** running up steep wall inclines.
  - High-elevation Gatun Lake feeding water by **pure gravity—zero pumps**—plus optional Neopanamax 2016 water-saving side basins recycling 60% of water per transit.
- **Animated Mechanisms:** Ship towed in by mules, miter gates swinging shut into a V-chevron, culvert valves opening, water bubbling uniformly up through floor vents to lift a Panamax cargo ship 26 meters above sea level.
- **Interactive Actions:** *Run Full Gravity Lock Cycle*, *Compare 1914 vs 2016 Water-Saving Basins*, *Show Sub-Floor Culvert Flow*.
- **Clickable People:** Canal pilot on ship bridge, lockmaster in control tower, electric mule operator, culvert inspector.
- **What Everyone Learns:** How an entire ocean-crossing water elevator lifts giant cargo ships 85 feet into the air using nothing but gravity, hollow buoyant gates, and clever underfloor plumbing.

---

#### United States

##### 26. Hoover Dam — Arch-Gravity Concrete Wall & Turbines (Nevada/Arizona, 1936) `[Planned]`
- **Category:** Hydroelectric Megastructure · Structural Arch Physics
- **Cutaway Layers (What You See Inside):** Curved arch-gravity concrete wall wedged into Black Canyon walls (200m thick at base), Lake Mead intake towers with cylindrical gates, giant steel penstocks blasted through solid canyon rock, 17 Francis turbine generators inside the powerhouse, and drum-gate spillways.
- **Animated Mechanisms:** Lake Mead water plunging through cliffside tunnels, spinning turbine runners, power transformers stepping up voltage, and emergency spillway rushing past drum gates.
- **Interactive Actions:** *Open Intake Tower Gates*, *Spillway Overflow Test*, *Show Arch-Thrust Into Canyon Walls*.
- **Clickable People:** Powerhouse turbine operator, high-scaler inspecting canyon rock, reservoir hydrologist.
- **What Everyone Learns:** Why Hoover Dam curves upstream like a horizontal arch—pushing the crushing weight of Lake Mead sideways into solid canyon walls.

##### 27. Saturn V & Apollo Launchpad 39A (Florida, 1969) `[Planned]`
- **Category:** Aerospace Engineering · Rocketry
- **Cutaway Layers (What You See Inside):** Three-stage Saturn V sliced vertically (S-IC kerosene/LOX tanks & 5 F-1 engines, S-II liquid hydrogen/LOX, S-IVB, Lunar Module inside SLA fairing, Command/Service Module, Launch Escape Tower), giant Crawler-Transporter beneath the Mobile Launcher, swing-arm umbilical tower, and 300,000-gallon sound-suppression water deluge trench.
- **Animated Mechanisms:** Cryogenic fuel venting white vapor, umbilical swing arms retracting, deluge water flooding flame trench to absorb acoustic shockwaves, F-1 engines igniting for liftoff.
- **Interactive Actions:** *Run T-Minus 10s Ignition Sequence*, *Retract Umbilical Swing Arms*, *Inspect 3 Rocket Stages*.
- **Clickable People:** Astronaut riding white-room elevator, pad closeout crew, Launch Control director, crawler driver.
- **What Everyone Learns:** Why a moon rocket is 85% fuel tanks—and why launchpads pump oceans of water beneath the engines just so the rocket's own sound waves don't tear it apart.

---

#### Mexico

##### 28. Tenochtitlan Floating *Chinampas* & Twin-Temple Pyramid (c. 1500) `[Planned]`
- **Category:** Indigenous Ecological Engineering · Urban Hydrology
- **Cutaway Layers (What You See Inside):** Shallow Lake Texcoco lakebed, woven reed/willow *chinampa* mats layered with fertile canal mud and anchored into lake clay by deep-rooted *ahuejote* willow trees, removable timber causeway drawbridges, freshwater clay-pipe aqueduct from Chapultepec, and the twin-staircase *Templo Mayor* built in nested architectural layers.
- **Animated Mechanisms:** Nutrient-rich canal water seeping upward into crop roots (natural sub-irrigation), canoes gliding past loaded with maize & marigolds, removable causeway bridge opening for boat passage.
- **Interactive Actions:** *Open Causeway Drawbridge*, *Flood-Control Dike Mode*, *Sub-Irrigation Root View*.
- **Clickable People:** *Chinampa* farmer poling a *trajinera* canoe, dike engineer, Aztec astronomer-priest.
- **What Everyone Learns:** How the Mexica engineered a thriving island metropolis of 200,000+ people with self-irrigating agricultural islands yielding up to seven harvests a year.

---

#### Canada

##### 29. Robert-Bourassa Underground Hydroelectric Powerhouse (Québec) `[Planned]`
- **Category:** Subarctic Energy · Rock Cavern Engineering
- **Cutaway Layers (What You See Inside):** Frozen subarctic reservoir above a massive 483m-long turbine cavern blasted **140 meters deep inside solid Canadian Shield granite**, vertical intake penstocks, 16 hydroelectric generating units, surge chamber, and the iconic terraced concrete "Giant's Staircase" spillway outside.
- **Animated Mechanisms:** Water dropping vertically through granite shafts into subterranean turbines while ice-capped water tumbles down the 10-step outdoor spillway.
- **Interactive Actions:** *Open Giant's Staircase Spillway*, *Deep Granite Cavern Cutaway*, *Winter Peak Heating Load*.
- **Clickable People:** Subterranean cavern technician, reservoir ice monitor, electrical grid engineer.
- **What Everyone Learns:** Why engineers blast entire power stations deep inside solid granite rather than fighting extreme subarctic surface winters.

---

### South America

#### Peru

##### 30. Machu Picchu — Inca Terraces & Subsurface Drainage (c. 1450) `[Planned · Phase 2]`
- **Category:** Mountain Civil Engineering · Subsurface Hydraulics
- **Cutaway Layers (What You See Inside):**
  - 4-layer engineered soil profile beneath every *andén* terrace: **large coarse granite rubble** at the base → **medium gravel** → **coarse sand filter** → **fertile valley topsoil** hauled up from the Urubamba Valley.
  - Mortarless, inward-tilted (*battered*) dry-stone retaining walls with weep holes—built so **60% of the engineering effort lies invisibly underground**.
  - 749-meter mountain spring canal feeding **16 cascading stone ceremonial fountains** and stepped drainage channels.
- **Animated Mechanisms:** Heavy Andean rainfall (2,000 mm/yr) percolating safely through topsoil → sand → gravel → granite rubble and exiting weep holes without causing soil liquefaction or landslides; dry-stone blocks flexing slightly and resettling during earthquakes.
- **Interactive Actions:** *Andean Storm Drainage Test*, *Earthquake Dry-Stone Flex*, *Trace 16 Spring Fountains*.
- **Clickable People:** Inca hydraulic planner, terraced maize farmer, dry-stone mason, paleohydrologist.
- **What Everyone Learns:** How Machu Picchu survived 500+ years of torrential rain and earthquakes on a steep ridge—not by fighting gravity with mortar, but by letting water drain through engineered underground rock filters.

---

#### Brazil

##### 31. Amazon Rainforest Vertical Canopy & "Flying River" Ecosystem `[Planned · Phase 3]`
- **Category:** Living Ecology · Earth System Science
- **Cutaway Layers (What You See Inside):** Submerged *várzea* flooded forest roots and river-dolphin/pirarucu riverbed, underground **leaf-cutter ant fungus-farming chambers**, shaded forest floor decomposers, understory, sunlit emergent *kapok* canopy 50m up, and rising evapotranspiration moisture plumes forming aerial "flying rivers."
- **Animated Mechanisms:** Buttress roots pumping water upward through tree xylem, leaf-cutter ants carrying leaf fragments underground, misty water vapor rising from leaves into clouds, freshwater river fish weaving between submerged roots.
- **Interactive Actions:** *Seasonal Flood Pulse (High/Low Water)*, *Xylem & Flying-River Water Cycle*, *Night Canopy Wildlife*.
- **Clickable People:** Canopy botanist on rope harness, Indigenous forest guardian, entomologist studying ant chambers.
- **What Everyone Learns:** How a rainforest literally manufactures its own rainfall—and why the world beneath the soil and 50 meters up in the canopy is packed with interconnected life.

---

#### Chile

##### 32. ESO Very Large Telescope (VLT) — Cerro Paranal (Atacama Desert) `[Planned]`
- **Category:** Optical Astronomy · Precision Mechatronics
- **Cutaway Layers (What You See Inside):** Thermally controlled rotating enclosure with louvered wind vents, 8.2-meter ultra-thin Zerodur primary mirror resting on **150 computer-controlled hydraulic active-optics actuators**, laser guide-star projector, and subterranean optical interferometer delay-line tunnels linking four telescopes into one giant virtual mirror.
- **Animated Mechanisms:** Dome rotating smoothly, mirror actuators flexing microscopically to cancel gravity sag, adaptive optics mirror shimmering 1,000 times per second to erase atmospheric twinkle, combined starlight beams racing through vacuum pipes underground.
- **Interactive Actions:** *Open Observatory Louvers*, *Activate Laser Guide Star*, *Interferometer Beam Combine*.
- **Clickable People:** Night astronomer, adaptive-optics engineer, vacuum-tunnel technician.
- **What Everyone Learns:** How astronomers build mirrors thinner than a dinner plate proportionally—and cancel Earth's blurring atmosphere in real time.

---

### Oceania

#### Australia

##### 33. Sydney Opera House — Spherical Ribbed Shells & Harbour Cooling (1973) `[Planned · Phase 2]`
- **Category:** Modernist Architecture · Acoustics & Seawater HVAC
- **Cutaway Layers (What You See Inside):** Precast post-tensioned concrete shell ribs whose curved geometry all derives from slices of **one single conceptual sphere**, suspended Concert Hall birch-plywood acoustic clouds, deep subterranean stage machinery & revolving drum lifts beneath the Opera Theatre, and **Sydney Harbour seawater heat-exchange pipes** cooling the entire complex without rooftop chillers.
- **Animated Mechanisms:** Revolving subterranean stage drum rising into place, acoustic sound-ray waves bouncing cleanly off Concert Hall clouds, cool harbour seawater circulating through basement heat exchangers.
- **Interactive Actions:** *Revolve Subterranean Stage*, *Concert Hall Acoustic Rays*, *Harbour Seawater Cooling Flow*.
- **Clickable People:** Acoustic engineer, stagehand below the turntable, conductor, Utzon geometric draftsman.
- **What Everyone Learns:** The geometric "orange-peel sphere" breakthrough that saved Jorn Utzon's shells—and how the surrounding harbour quietly air-conditions the building.

---

#### New Zealand / Polynesia

##### 34. Polynesian Double-Hulled Voyaging *Waka Hourua* `[Planned]`
- **Category:** Maritime Engineering · Non-Instrument Wayfinding
- **Cutaway Layers (What You See Inside):** Twin hand-adzed timber hulls lashed together with coconut-fiber *sennit* (giving elastic wave-flex without iron nails), lashed crossbeams, thatched deck house, crab-claw pandanus sails, steering sweep, and underwater ocean-swell refraction patterns around the hulls.
- **Animated Mechanisms:** Twin hulls slicing over ocean swells, lashed crossbeams flexing elastically, wayfinder reading wave-bounce patterns and rising star constellations.
- **Interactive Actions:** *Night Star-Compass Mode*, *Swell-Refraction Overlay*, *Tack Into Trade Winds*.
- **Clickable People:** Master navigator (*kaihautū*), sail trimmer, deck astronomer, hull lasher.
- **What Everyone Learns:** How Pacific navigators crossed thousands of miles of open ocean centuries before European Atlantic crossings using flexible lashed engineering and wave-swell physics.

---

### Antarctica

#### Antarctica (Brunt Ice Shelf)

##### 35. Halley VI Polar Research Station (2013) `[Planned · Phase 2]`
- **Category:** Extreme Polar Engineering · Relocatable Architecture
- **Cutaway Layers (What You See Inside):**
  - Elevated aerodynamic GRP-insulated composite modules arranged perpendicular to prevailing winds so airflow **scours snow clear underneath** instead of burying the walls.
  - Central double-height red social hub (dining, climbing wall, hydroponic greens) linked to blue science/living modules by **flexible telescoping walkway bridges**.
  - Integrated **hydraulic climbing legs** lifting 150–220-ton modules above 1.5 meters of annual snow accumulation.
  - Giant upturned **steel skis** allowing bulldozers to tow the entire station across the moving Brunt Ice Shelf when ice cracks threaten.
  - Deep **ice-core drilling rig** descending into compressed millennia-old Antarctic ice layers underneath.
- **Animated Mechanisms:** Wind accelerating beneath elevated hulls, hydraulic legs climbing upward step-by-step onto compacted snow pads, telescoping bridges flexing, ice-core drill extracting trapped ancient air bubbles.
- **Interactive Actions:** *Climb Hydraulic Legs*, *Lower Onto Skis & Relocate*, *Blizzard Wind-Scour Simulation*.
- **Clickable People:** Glaciologist inspecting ice core, hydroponics botanist, station mechanic, tractor tow-driver.
- **What Everyone Learns:** How engineers build a research village that can literally "climb" out of rising snow and "ski" away from splitting icebergs at −56°C.

---

### Beyond Earth & Global Frontiers

#### Low Earth Orbit (International)

##### 36. International Space Station (ISS) — Closed-Loop Orbiting Lab `[Planned · Phase 2]`
- **Category:** Orbital Aerospace · Life Support Systems
- **Cutaway Layers (What You See Inside):** Truss backbone with solar-array alpha rotary joints and ammonia heat-rejection radiators, pressurized Destiny/Columbus/Kibo labs, 7-window Cupola Earth-observation dome, **ECLSS closed-loop water & oxygen recycling racks** (turning 98% of sweat/urine back into drinking water), floating crew sleeping pods, Canadarm2, and docked crew capsule.
- **Animated Mechanisms:** Station orbiting above curved Earth horizon, solar wings tracking sunlight, astronauts floating between modules, closed-loop water/oxygen recycling streams glowing through ECLSS racks.
- **Interactive Actions:** *Orbital Sunrise / Night Cycle*, *Trace Water & O₂ Recycling Loop*, *Operate Canadarm2*.
- **Clickable People:** Commander in Cupola, flight engineer repairing ECLSS, biologist tending microgravity plants.
- **What Everyone Learns:** How six humans survive indefinitely in a vacuum 400 km above Earth by recycling nearly every drop of water and breath of air.

---

#### Deep Ocean (Mariana Trench — Pacific)

##### 37. Deep-Sea Submersible & Hydrothermal "Black Smoker" Vent `[Planned]`
- **Category:** Hadal Exploration · Chemosynthetic Biology
- **Cutaway Layers (What You See Inside):** Vertical ocean depth zones (Sunlight → Twilight → Midnight → Abyssal → Hadal 10,900m), submersible's **thick forged titanium personnel sphere** (resisting 1,000+ atmospheres of pressure), syntactic-foam buoyancy block, thrusters, manipulator arm, and a volcanic seafloor **hydrothermal black-smoker chimney** surrounded by giant tube worms thriving without sunlight.
- **Animated Mechanisms:** Submersible descending with floodlight cone cutting through bioluminescent marine snow, superheated mineral plumes billowing from the seafloor chimney, crabs and tube worms swaying in thermal currents.
- **Interactive Actions:** *Descend to 10,900m (Pressure Gauge)*, *Toggle Floodlights & Sonar*, *Sample Vent Chimney*.
- **Clickable People:** Submersible pilot inside titanium sphere, oceanographer logging sonar, vent biologist.
- **What Everyone Learns:** How deep-sea submersibles survive crushing pressure that would flatten a steel tank—and how life thrives on Earth using volcanic chemistry instead of sunlight.

---

### Bonus Track: Universal Science & Everyday Systems ("Know Everything")

Because **Diorama** shouldn't stop at geography, the same cutaway engine naturally scales to universal phenomena and everyday modern tech:
- **Active Stratovolcano & Magma Plumbing** (subduction slab → magma chamber → parasitic dikes → pyroclastic vent → geothermal springs)
- **Subsea Fiber-Optic Internet Cable & Hyperscale Data Center** (cable landing station → repeater amplifiers on abyssal plain → liquid-cooled server aisles)
- **Inside a Commercial Wide-Body Jetliner** (turbofan bypass airflow → pressurized cabin & cargo hold → fuel tanks inside wings → hydraulic flight-control surfaces)
- **Inside a Living Eukaryotic Cell / Human Heart** (treating biology with the exact same animated architectural clarity!)

---

## 4. Proposed UI & Data Architecture (`Continent → Country → Diorama`)

To make all of these scenes effortless to browse for kids, students, and adults alike, `SceneDefinition` (`src/engine/types.ts`) can be extended cleanly without breaking any existing scene:

```ts
export type ContinentId =
  | 'asia'
  | 'europe'
  | 'africa'
  | 'north-america'
  | 'south-america'
  | 'oceania'
  | 'antarctica'
  | 'frontiers';

export interface SceneMetadataExtension {
  continent: ContinentId;
  country: string;        // e.g., "Indonesia", "Japan", "United Kingdom"
  region?: string;        // e.g., "Central Java", "London"
  yearLabel: string;      // e.g., "c. 800 AD", "1894", "2013"
  categories: string[];   // e.g., ["Hydraulics", "Architecture"]
  status: 'live' | 'planned';
}
```

### Evolved `ScenesGallery.tsx` — World Diorama Explorer
1. **Continent Tabs at the Top:** `All World` · `Asia` · `Europe` · `Africa` · `Americas` · `Oceania` · `Antarctica` · `Frontiers`
2. **Country Sub-Headers Inside Each Continent:** Grouping dioramas cleanly by `Continent → Country → Diorama` (e.g., `Asia → Indonesia → Borobudur Temple`, `Asia → Japan → Hōryū-ji Pagoda`).
3. **Topic Filter Chips:** Filter across all continents by *Architecture*, *Hydraulics*, *Seismic*, *Energy*, *Maritime*, *Space & Science*, *Ecology*.
4. **Dual Reading Mode in `CalloutCard.tsx`:** A simple `Explorer` / `Deep Engineering` toggle on every callout card so a 9-year-old and a civil engineer both get the exact depth they want.

---

## 5. Recommended Build Roadmap

| Phase | Target Dioramas | Continent Coverage Unlocked | Why This Order |
| :--- | :--- | :--- | :--- |
| **Current (v1.0)** | Tower Bridge, Colosseum, HMS Victory, Roman Bath House | Europe (UK, Italy) | Core pan/zoom, actions, tours, and follow-person engine proven |
| **Phase 1: Global Diversity Core** | **Borobudur** (Indonesia), **Hōryū-ji Pagoda** (Japan), **Great Pyramid of Giza** (Egypt), **Panama Canal Locks** (Panama) | + Asia, Africa, North/Central America | Adds 4 globally iconic engineering mechanics: monsoon drainage, seismic damping, load-relieving chambers, gravity water locks |
| **Phase 2: Extreme Frontiers & Southern Hemisphere** | **Machu Picchu** (Peru), **Sydney Opera House** (Australia), **Halley VI** (Antarctica), **ISS** (Orbit) | + South America, Oceania, Antarctica, Space | Completes **all 7 continents + space**, introducing soil-filter terraces, spherical acoustics, ski-legs, and orbital life support |
| **Phase 3: Megastructures & Living Science** | **G-Cans** (Japan), **CERN LHC** (Switzerland/France), **Amazon Canopy** (Brazil), **Kinderdijk Windmill** (Netherlands) | Deepening all regions | Showcases modern particle physics, urban flood control, living ecology, and classic wind hydraulics |
