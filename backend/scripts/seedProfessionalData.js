import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const SERVICE_AREAS = [
  'Downtown',
  'Midtown',
  'Westside',
  'North Hills',
  'Harborview',
  'Oakridge',
];

const CATEGORIES = [
  {
    id: 'cat-plumbing',
    slug: 'plumbing',
    name: 'Plumbing',
    tagline: 'Leak detection, pipe repair & fixture installation',
    description: 'Licensed plumbers for under-sink leaks, burst pipes, drain clearing, faucet swaps, and valve replacements.',
    iconName: 'Wrench',
    imageUrl: '/src/assets/images/service_plumbing_kitchen_1797445174032.jpg',
    basePrice: 65,
    priceRange: [65, 220],
    avgDurationMinutes: 75,
    popularTasks: ['Kitchen sink leak repair', 'Drain unblocking & hydro-jet', 'Faucet & mixer replacement', 'Toilet & flush valve repair'],
    demandLevel: 'High',
  },
  {
    id: 'cat-electrical',
    slug: 'electrical',
    name: 'Electrical',
    tagline: 'Panel upgrades, wiring diagnostics & smart switches',
    description: 'Master electricians for tripping breakers, GFCI outlets, lighting circuits, ceiling fans, and panel inspections.',
    iconName: 'Zap',
    imageUrl: '/src/assets/images/service_electrical_panel_1797445177403.jpg',
    basePrice: 75,
    priceRange: [75, 280],
    avgDurationMinutes: 90,
    popularTasks: ['Circuit breaker diagnostics', 'GFCI & outlet replacement', 'Ceiling fan & chandelier mount', 'EV charger & load inspection'],
    demandLevel: 'High',
  },
  {
    id: 'cat-ac-hvac',
    slug: 'ac-hvac',
    name: 'AC & HVAC Repair',
    tagline: 'Cooling diagnostics, coil cleaning & thermostat tuning',
    description: 'Certified HVAC technicians for split & central AC servicing, refrigerant checks, drain line clearing, and airflow optimization.',
    iconName: 'Wind',
    imageUrl: '/src/assets/images/service_hvac_repair_1797445173977.jpg',
    basePrice: 79,
    priceRange: [79, 260],
    avgDurationMinutes: 90,
    popularTasks: ['AC not cooling diagnostic', 'Split unit deep coil wash', 'Thermostat calibration', 'Refrigerant pressure recharge'],
    demandLevel: 'Peak',
  },
  {
    id: 'cat-deep-cleaning',
    slug: 'deep-cleaning',
    name: 'Deep Home Cleaning',
    tagline: 'Sanitization, kitchen degreasing & move-in prep',
    description: 'Eco-certified cleaning teams for top-to-bottom residential sanitization, grout scrubbing, and appliance interior detailing.',
    iconName: 'Sparkles',
    imageUrl: '/src/assets/images/service_deep_cleaning_1797445187013.jpg',
    basePrice: 110,
    priceRange: [110, 320],
    avgDurationMinutes: 180,
    popularTasks: ['Full 2BR apartment deep clean', 'Kitchen & hood degreasing', 'Bathroom tile & grout scrub', 'Move-out turnkey sanitization'],
    demandLevel: 'Normal',
  },
  {
    id: 'cat-appliance-repair',
    slug: 'appliance-repair',
    name: 'Appliance Repair',
    tagline: 'Washer, fridge, dishwasher & oven troubleshooting',
    description: 'Factory-trained appliance technicians carrying OEM seals, pumps, heating elements, and diagnostic meters.',
    iconName: 'Cpu',
    basePrice: 70,
    priceRange: [70, 240],
    avgDurationMinutes: 75,
    popularTasks: ['Refrigerator cooling failure', 'Washing machine drain pump fix', 'Dishwasher leak & seal repair', 'Oven igniter replacement'],
    demandLevel: 'High',
  },
  {
    id: 'cat-carpentry',
    slug: 'carpentry',
    name: 'Carpentry & Cabinetry',
    tagline: 'Custom shelving, door planing & cabinet hinges',
    description: 'Finish carpenters for soft-close hinge alignment, swollen doors, custom shelving, trim repairs, and deck boards.',
    iconName: 'Hammer',
    basePrice: 68,
    priceRange: [68, 250],
    avgDurationMinutes: 90,
    popularTasks: ['Cabinet hinge & drawer track fix', 'Interior door alignment', 'Floating shelf installation', 'Baseboard & trim restoration'],
    demandLevel: 'Normal',
  },
  {
    id: 'cat-painting',
    slug: 'painting',
    name: 'Interior Painting',
    tagline: 'Low-VOC walls, trim crisp lines & drywall prep',
    description: 'Precision residential painters delivering zero-splatter masking, drywall patching, primer sealing, and satin/matte finishes.',
    iconName: 'Paintbrush',
    basePrice: 140,
    priceRange: [140, 480],
    avgDurationMinutes: 240,
    popularTasks: ['Accent wall & trim refresh', 'Single bedroom 2-coat paint', 'Drywall crack & patch finish', 'Ceiling stain seal & repaint'],
    demandLevel: 'Normal',
  },
  {
    id: 'cat-pest-control',
    slug: 'pest-control',
    name: 'Pest Control',
    tagline: 'Pet-safe barrier treatments & entry sealing',
    description: 'Licensed pest specialists using low-odor botanical and targeted gel treatments for ants, roaches, rodents, and termites.',
    iconName: 'ShieldCheck',
    basePrice: 85,
    priceRange: [85, 210],
    avgDurationMinutes: 60,
    popularTasks: ['Kitchen ant & roach gel barrier', 'Perimeter eco-spray shield', 'Rodent entry point proofing', 'Termite moisture inspection'],
    demandLevel: 'Normal',
  },
  {
    id: 'cat-smart-home',
    slug: 'smart-home',
    name: 'Smart Home Setup',
    tagline: 'Video doorbells, mesh Wi-Fi & smart thermostats',
    description: 'Low-voltage specialists configuring Matter/Thread hubs, wired doorbells, smart locks, and whole-home mesh coverage.',
    iconName: 'Wifi',
    basePrice: 75,
    priceRange: [75, 210],
    avgDurationMinutes: 75,
    popularTasks: ['Smart thermostat wiring & setup', 'Video doorbell chime install', 'Mesh Wi-Fi dead-zone tuning', 'Smart deadbolt calibration'],
    demandLevel: 'Normal',
  },
  {
    id: 'cat-water-heater',
    slug: 'water-heater',
    name: 'Water Heater & Boiler',
    tagline: 'Tankless flushing, anode rods & pilot valves',
    description: 'Thermal plumbing specialists servicing tank and tankless water heaters for steady hot water and pressure relief safety.',
    iconName: 'Flame',
    basePrice: 89,
    priceRange: [89, 295],
    avgDurationMinutes: 90,
    popularTasks: ['Tankless descaling flush', 'No hot water diagnostic', 'Thermocouple & valve swap', 'Expansion tank installation'],
    demandLevel: 'High',
  },
  {
    id: 'cat-waterproofing',
    slug: 'waterproofing',
    name: 'Roofing & Waterproofing',
    tagline: 'Leak flashing, damp wall sealants & terrace grout',
    description: 'Building envelope technicians diagnosing roof flashing leaks, bathroom seepage, and exterior caulk deterioration.',
    iconName: 'Umbrella',
    basePrice: 120,
    priceRange: [120, 420],
    avgDurationMinutes: 150,
    popularTasks: ['Roof flashing leak repair', 'Bathroom tile waterproofing', 'Balcony membrane sealing', 'Exterior window caulk seal'],
    demandLevel: 'Normal',
  },
  {
    id: 'cat-handyman',
    slug: 'handyman',
    name: 'Handyman & Mounting',
    tagline: 'TV wall mounts, curtains, mirrors & odd jobs',
    description: 'Multi-trade technicians with stud finders and laser levels for heavy wall mounting, furniture assembly, and punch lists.',
    iconName: 'Ruler',
    basePrice: 55,
    priceRange: [55, 165],
    avgDurationMinutes: 60,
    popularTasks: ['65" TV concealed cable mount', 'Heavy mirror & art hanging', 'Wardrobe & desk assembly', 'Weatherstripping & caulking'],
    demandLevel: 'Normal',
  },
  {
    id: 'cat-locksmith',
    slug: 'locksmith',
    name: 'Locksmith & Security',
    tagline: 'Rekeying, high-security deadbolts & emergency entry',
    description: 'Bonded locksmiths providing non-destructive entry, multi-cylinder rekeying, mortise alignment, and keypad locks.',
    iconName: 'KeyRound',
    basePrice: 75,
    priceRange: [75, 225],
    avgDurationMinutes: 45,
    popularTasks: ['Home lock rekeying (up to 4)', 'Deadbolt alignment & strike fix', 'Emergency lockout entry', 'Keypad smart lock retrofit'],
    demandLevel: 'High',
  },
  {
    id: 'cat-window-glass',
    slug: 'window-glass',
    name: 'Window & Glass Care',
    tagline: 'Sliding track rollers, weather seals & pane swaps',
    description: 'Glazing technicians repairing stuck patio sliders, broken single/double panes, window balances, and acoustic seals.',
    iconName: 'Columns',
    basePrice: 80,
    priceRange: [80, 260],
    avgDurationMinutes: 75,
    popularTasks: ['Patio sliding door roller fix', 'Drafty window seal replacement', 'Cracked window pane measure', 'Screen mesh rescreening'],
    demandLevel: 'Normal',
  },
  {
    id: 'cat-lawn-garden',
    slug: 'lawn-garden',
    name: 'Lawn & Patio Care',
    tagline: 'Irrigation valves, seasonal pruning & patio wash',
    description: 'Outdoor maintenance crews handling sprinkler head leaks, hedge shaping, pressure washing, and gutter clearing.',
    iconName: 'Trees',
    basePrice: 70,
    priceRange: [70, 230],
    avgDurationMinutes: 90,
    popularTasks: ['Sprinkler valve & head repair', 'Patio & walkway pressure wash', 'Hedge & tree limb pruning', 'Rain gutter debris flush'],
    demandLevel: 'Normal',
  },
  {
    id: 'cat-air-quality',
    slug: 'air-quality',
    name: 'Mold & Air Quality',
    tagline: 'Duct sanitization, HEPA checks & humidity control',
    description: 'Indoor air specialists inspecting HVAC ducts, bathroom exhaust airflow, and safe remediation of localized surface mold.',
    iconName: 'Activity',
    basePrice: 95,
    priceRange: [95, 310],
    avgDurationMinutes: 120,
    popularTasks: ['Air duct & vent sanitization', 'Bathroom exhaust fan upgrade', 'Surface mold safe treatment', 'HEPA & VOC air test'],
    demandLevel: 'Normal',
  },
];

const PROVIDER_PROFILES = [
  // Plumbing (2)
  { name: 'Marcus Vance', cat: 'plumbing', area: 'Downtown', exp: 11, rate: 85, visit: 55, rating: 4.92, reviews: 184, comp: 0.99, onTime: 0.97, resp: 11, jobs: 640, headline: 'Master Plumber · Leak & Copper Repipe Specialist', bio: '11 years resolving under-slab leaks, kitchen disposals, and pressure-balanced valves across Downtown and Midtown condos.', skills: ['Leak Detection', 'PEX & Copper', 'Drain Hydro-Jet', 'Fixture Installs'] },
  { name: 'Elena Rostova', cat: 'plumbing', area: 'Westside', exp: 8, rate: 78, visit: 49, rating: 4.86, reviews: 129, comp: 0.97, onTime: 0.95, resp: 16, jobs: 410, headline: 'Licensed Residential Plumber · Drain & Valve Pro', bio: 'Clean, shoe-cover-first plumbing diagnostics specializing in kitchen sink traps, water pressure regulators, and quiet flush systems.', skills: ['Sink & Trap Repair', 'PRV Valves', 'Garbage Disposals', 'Camera Inspection'] },
  // Electrical (2)
  { name: 'Devon Brooks', cat: 'electrical', area: 'Midtown', exp: 13, rate: 95, visit: 65, rating: 4.95, reviews: 212, comp: 0.99, onTime: 0.98, resp: 9, jobs: 790, headline: 'Master Electrician · Panels, EV & Load Balancing', bio: 'NEC-certified master electrician handling breaker panel troubleshooting, whole-home surge protection, and Level 2 EV circuits.', skills: ['Breaker Panels', 'GFCI/AFCI', 'EV Chargers', 'Circuit Tracing'] },
  { name: 'Priya Nair', cat: 'electrical', area: 'North Hills', exp: 7, rate: 82, visit: 59, rating: 4.84, reviews: 98, comp: 0.96, onTime: 0.94, resp: 18, jobs: 315, headline: 'Residential Electrician · Lighting & Smart Dimmers', bio: 'Detail-focused residential electrician upgrading legacy switches, recessed LED fixtures, and ceiling fan structural boxes.', skills: ['Smart Dimmers', 'Recessed Lighting', 'Ceiling Fans', 'Outlet Rewiring'] },
  // AC & HVAC (2)
  { name: 'Carlos Mendoza', cat: 'ac-hvac', area: 'Downtown', exp: 12, rate: 92, visit: 65, rating: 4.94, reviews: 245, comp: 0.98, onTime: 0.96, resp: 10, jobs: 870, headline: 'EPA-Certified HVAC Lead · Split & Central Cooling', bio: 'Thermal imaging and digital manifold diagnostics to pinpoint evaporator icing, capacitor wear, and airflow restrictions fast.', skills: ['Thermal Diagnostics', 'Coil Cleaning', 'Refrigerant Recharge', 'Capacitor Swap'] },
  { name: 'Hannah Lindqvist', cat: 'ac-hvac', area: 'Harborview', exp: 9, rate: 84, visit: 59, rating: 4.88, reviews: 152, comp: 0.97, onTime: 0.96, resp: 14, jobs: 520, headline: 'HVAC Technician · Heat Pumps & Smart Thermostats', bio: 'Specializing in quiet inverter split systems, condensate drain clearing, and multi-zone smart thermostat balancing.', skills: ['Inverter AC', 'Drain Line Flush', 'Ecobee / Nest', 'Blower Motors'] },
  // Deep Cleaning (2)
  { name: 'Sofia Alvarez', cat: 'deep-cleaning', area: 'Midtown', exp: 6, rate: 52, visit: 39, rating: 4.91, reviews: 196, comp: 0.99, onTime: 0.98, resp: 12, jobs: 710, headline: 'Eco-Sanitization Lead · Kitchen & Bath Detailing', bio: 'Brings plant-derived degreasers and HEPA vacuums for spotless move-in/move-out and quarterly residential resets.', skills: ['HEPA Detailing', 'Grout Restoration', 'Oven & Hood Clean', 'Allergen Safe'] },
  { name: 'Nadia Okafor', cat: 'deep-cleaning', area: 'Oakridge', exp: 5, rate: 48, visit: 35, rating: 4.81, reviews: 88, comp: 0.95, onTime: 0.93, resp: 22, jobs: 290, headline: 'Residential Deep Clean Specialist', bio: 'Methodical room-by-room checklists with micro-fiber color coding and non-toxic natural stone care.', skills: ['Marble & Quartz Safe', 'Window Sills', 'Move-Out Prep', 'Upholstery Steam'] },
  // Appliance Repair (2)
  { name: 'Kenji Takahashi', cat: 'appliance-repair', area: 'Westside', exp: 14, rate: 88, visit: 59, rating: 4.93, reviews: 178, comp: 0.98, onTime: 0.97, resp: 13, jobs: 690, headline: 'Senior Appliance Tech · Bosch, LG & Sub-Zero', bio: 'Carries common inverter boards, drain pumps, and door gaskets on truck for high first-visit repair completion.', skills: ['Refrigeration', 'Front-Load Washers', 'Dishwashers', 'Induction Ranges'] },
  { name: 'Tariq Hassan', cat: 'appliance-repair', area: 'Downtown', exp: 7, rate: 76, visit: 49, rating: 4.79, reviews: 94, comp: 0.95, onTime: 0.92, resp: 20, jobs: 310, headline: 'Appliance Diagnostics · Dryers, Ovens & Ice Makers', bio: 'Transparent flat-rate diagnostics with OEM replacement parts warranty and thermal fuse testing.', skills: ['Dryer Heating', 'Ice Makers', 'Oven Igniters', 'Control Boards'] },
  // Carpentry (2)
  { name: 'Liam Gallagher', cat: 'carpentry', area: 'Oakridge', exp: 15, rate: 85, visit: 55, rating: 4.90, reviews: 141, comp: 0.98, onTime: 0.95, resp: 17, jobs: 530, headline: 'Finish Carpenter · Cabinetry & Custom Millwork', bio: 'Precision joinery for sagging kitchen cabinets, pocket doors, custom oak shelving, and hardwood trim repairs.', skills: ['Cabinet Alignment', 'Pocket Doors', 'Custom Shelving', 'Crown Molding'] },
  { name: 'Mateo Silva', cat: 'carpentry', area: 'North Hills', exp: 9, rate: 75, visit: 49, rating: 4.82, reviews: 76, comp: 0.96, onTime: 0.94, resp: 21, jobs: 265, headline: 'Woodworker · Doors, Stairs & Deck Framing', bio: 'Solves sticking doors, squeaky stair treads, and weathered exterior cedar railings cleanly.', skills: ['Door Planing', 'Stair Treads', 'Deck Repair', 'Hardware Mortising'] },
  // Painting (2)
  { name: 'Claire Beaumont', cat: 'painting', area: 'Harborview', exp: 10, rate: 68, visit: 45, rating: 4.89, reviews: 118, comp: 0.98, onTime: 0.96, resp: 19, jobs: 405, headline: 'Interior Painter · Zero-VOC & Plaster Skim Coat', bio: 'Laser-straight cut lines, HEPA dust-extracted sanding, and gallery-grade matte or eggshell finishes.', skills: ['Skim Coating', 'Low-VOC Paint', 'Cabinet Refinish', 'Color Matching'] },
  { name: 'Andre Baptiste', cat: 'painting', area: 'Midtown', exp: 6, rate: 60, visit: 39, rating: 4.76, reviews: 64, comp: 0.94, onTime: 0.92, resp: 24, jobs: 210, headline: 'Residential Painter · Drywall Patch & Trim', bio: 'Fast room refreshes, water-stain blocking primer, and crisp semi-gloss baseboard enamels.', skills: ['Drywall Patch', 'Stain Blocking', 'Trim Enamel', 'Accent Walls'] },
  // Pest Control (2)
  { name: 'Rachel Kim', cat: 'pest-control', area: 'Downtown', exp: 8, rate: 79, visit: 55, rating: 4.87, reviews: 134, comp: 0.98, onTime: 0.97, resp: 12, jobs: 480, headline: 'Certified IPM Specialist · Pet & Child Safe', bio: 'Integrated Pest Management focusing on non-repellent baits, crack sealing, and long-term prevention without harsh fumes.', skills: ['IPM Protocols', 'Botanical Barriers', 'Rodent Proofing', 'Moisture Audits'] },
  { name: 'Victor Morales', cat: 'pest-control', area: 'Westside', exp: 11, rate: 74, visit: 49, rating: 4.80, reviews: 105, comp: 0.96, onTime: 0.94, resp: 18, jobs: 390, headline: 'Licensed Exterminator · Termite & Ant Control', bio: 'Thorough crawlspace, kitchen, and perimeter inspections with 90-day service warranty.', skills: ['Ant Colonies', 'Termite Checks', 'Crawlspace Seal', 'Wasp Removal'] },
  // Smart Home (2)
  { name: 'Noah Sterling', cat: 'smart-home', area: 'Midtown', exp: 7, rate: 88, visit: 59, rating: 4.94, reviews: 112, comp: 0.99, onTime: 0.98, resp: 9, jobs: 375, headline: 'Smart Home Integrator · Matter, Wi-Fi & Security', bio: 'Clean low-voltage installs for PoE cameras, mesh Wi-Fi nodes, smart locks, and HVAC C-wire adapters.', skills: ['Mesh Wi-Fi', 'C-Wire Thermostats', 'Video Doorbells', 'Smart Locks'] },
  { name: 'Zara Chen', cat: 'smart-home', area: 'North Hills', exp: 5, rate: 78, visit: 49, rating: 4.85, reviews: 71, comp: 0.97, onTime: 0.95, resp: 15, jobs: 230, headline: 'Connected Home Tech · HomeKit & Google Home', bio: 'Eliminates dead zones and unifies lighting, climate, and entryway security into one reliable dashboard.', skills: ['HomeKit / Matter', 'Smart Switches', 'Audio Setup', 'Network Tuning'] },
  // Water Heater (2)
  { name: 'Owen Callahan', cat: 'water-heater', area: 'Oakridge', exp: 14, rate: 95, visit: 65, rating: 4.91, reviews: 162, comp: 0.98, onTime: 0.96, resp: 14, jobs: 590, headline: 'Thermal Plumbing Specialist · Tankless & Boilers', bio: 'Factory-certified on Rinnai, Navien, and Bradford White systems. Annual descaling, igniters, and mixing valves.', skills: ['Tankless Flush', 'Gas Control Valves', 'Anode Rods', 'T&P Relief'] },
  { name: 'Samira Haddad', cat: 'water-heater', area: 'Harborview', exp: 8, rate: 86, visit: 55, rating: 4.83, reviews: 84, comp: 0.96, onTime: 0.94, resp: 18, jobs: 295, headline: 'Water Heater Tech · Electric & Hybrid Heat Pump', bio: 'Specializes in hybrid heat-pump water heaters, heating element swaps, and expansion tank pressurization.', skills: ['Hybrid Heaters', 'Element Testing', 'Expansion Tanks', 'Recirculation'] },
  // Waterproofing (2)
  { name: 'Julian Mercer', cat: 'waterproofing', area: 'Harborview', exp: 12, rate: 98, visit: 69, rating: 4.88, reviews: 96, comp: 0.97, onTime: 0.94, resp: 20, jobs: 340, headline: 'Envelope & Moisture Specialist · Roofs & Baths', bio: 'Uses infrared moisture meters to trace ceiling stains, balcony flashing breaches, and shower pan leaks.', skills: ['Infrared Moisture', 'Flashing Repair', 'Silicone Regrout', 'Elastomeric Seal'] },
  { name: 'Lucas Fernandez', cat: 'waterproofing', area: 'Downtown', exp: 9, rate: 89, visit: 59, rating: 4.78, reviews: 67, comp: 0.95, onTime: 0.92, resp: 23, jobs: 245, headline: 'Waterproofing Tech · Basement & Terrace Seal', bio: 'Stops damp wall efflorescence and hairline foundation seepage with breathable crystalline coatings.', skills: ['Terrace Membrane', 'Crack Injection', 'Window Flashing', 'Gutter Downspout'] },
  // Handyman (2)
  { name: 'benjamin Cole', cat: 'handyman', area: 'Downtown', exp: 10, rate: 62, visit: 39, rating: 4.90, reviews: 228, comp: 0.99, onTime: 0.97, resp: 10, jobs: 840, headline: 'Precision Handyman · Heavy Mounts & Punch Lists', bio: 'Equipped with masonry anchors, laser levels, and concealed cord kits for zero-stress home setups.', skills: ['TV Mounting', 'Drywall Anchors', 'Furniture Assembly', 'Door Hardware'] },
  { name: 'Maya Lin', cat: 'handyman', area: 'Westside', exp: 6, rate: 56, visit: 35, rating: 4.85, reviews: 115, comp: 0.97, onTime: 0.96, resp: 13, jobs: 415, headline: 'Home Maintenance Tech · Shelving & Repairs', bio: 'Reliable, tidy multi-skill fixes from curtain rods and caulking to closet organizers and cabinet pulls.', skills: ['Closet Systems', 'Tile Caulking', 'Curtain Hardware', 'Screen Repair'] },
  // Locksmith (2)
  { name: 'Daniel Kovács', cat: 'locksmith', area: 'Midtown', exp: 11, rate: 85, visit: 55, rating: 4.92, reviews: 173, comp: 0.99, onTime: 0.98, resp: 8, jobs: 660, headline: 'Bonded Master Locksmith · 20-Min Dispatch', bio: 'Non-destructive lock picking, Medeco/Schlage rekeying, and precision strike-plate mortising.', skills: ['Rekeying', 'Smart Deadbolts', 'Non-Destructive Entry', 'Mortise Locks'] },
  { name: 'Nolan Price', cat: 'locksmith', area: 'North Hills', exp: 7, rate: 75, visit: 49, rating: 4.81, reviews: 89, comp: 0.96, onTime: 0.95, resp: 14, jobs: 310, headline: 'Residential Locksmith · Keypads & Patio Latches', bio: 'Upgrades worn cylinders and sliding glass door security bars with transparent upfront quotes.', skills: ['Keypad Locks', 'Patio Latches', 'Master Keying', 'Strike Alignment'] },
  // Window & Glass (2)
  { name: 'Arthur Pendelton', cat: 'window-glass', area: 'Westside', exp: 13, rate: 84, visit: 55, rating: 4.86, reviews: 92, comp: 0.97, onTime: 0.95, resp: 19, jobs: 355, headline: 'Glazing Specialist · Sliders & Acoustic Seals', bio: 'Restores heavy glass patio sliders to finger-tip glide and replaces fogged insulated glass units.', skills: ['Slider Rollers', 'IGU Measurement', 'Draft Seals', 'Sash Balances'] },
  { name: 'Sonia Patel', cat: 'window-glass', area: 'Oakridge', exp: 6, rate: 74, visit: 49, rating: 4.79, reviews: 58, comp: 0.95, onTime: 0.93, resp: 22, jobs: 195, headline: 'Window Tech · Weatherstripping & Screens', bio: 'Draft diagnostics, crank casement operators, and pet-resistant screen mesh replacements.', skills: ['Casement Cranks', 'Weatherstripping', 'Pet Screens', 'Track Cleaning'] },
  // Lawn & Patio (2)
  { name: 'Gabriel Ortiz', cat: 'lawn-garden', area: 'Oakridge', exp: 9, rate: 68, visit: 45, rating: 4.88, reviews: 121, comp: 0.97, onTime: 0.95, resp: 16, jobs: 445, headline: 'Landscape & Irrigation Tech · Drip & Pressure Wash', bio: 'Fixes leaking sprinkler solenoids, tunes smart Rachio timers, and restores stone patios.', skills: ['Sprinkler Valves', 'Pressure Washing', 'Hedge Shaping', 'Gutter Clearing'] },
  { name: 'Chloe Vance', cat: 'lawn-garden', area: 'North Hills', exp: 5, rate: 60, visit: 39, rating: 4.82, reviews: 73, comp: 0.96, onTime: 0.94, resp: 20, jobs: 240, headline: 'Outdoor Care Specialist · Pruning & Drainage', bio: 'Eco-conscious courtyard upkeep, French drain clearing, and seasonal perennial care.', skills: ['Courtyard Care', 'Drain Clearing', 'Seasonal Pruning', 'Mulching'] },
  // Air Quality (2)
  { name: 'Dr. Ethan Park', cat: 'air-quality', area: 'Harborview', exp: 10, rate: 95, visit: 69, rating: 4.93, reviews: 104, comp: 0.99, onTime: 0.97, resp: 15, jobs: 360, headline: 'Indoor Air Quality Specialist · Ducts & Mold Audit', bio: 'Particle-counter airflow testing, negative-pressure duct cleaning, and safe EPA-registered remediation.', skills: ['Duct Sanitization', 'VOC Testing', 'Exhaust Fans', 'HEPA Filtration'] },
  { name: 'Amina Diallo', cat: 'air-quality', area: 'Midtown', exp: 7, rate: 84, visit: 59, rating: 4.84, reviews: 68, comp: 0.96, onTime: 0.95, resp: 19, jobs: 220, headline: 'Ventilation & Humidity Tech · ERV & Dehumidifiers', bio: 'Solves bath condensation, musty closets, and stagnant bedroom airflow with balanced ventilation.', skills: ['Humidity Control', 'Bath Vent Ducting', 'Surface Mold', 'Filter Upgrades'] },
];

function capitalizeName(name) {
  return name.replace(/\b\w/g, (c) => c.toUpperCase());
}

function buildSlots(seedIndex) {
  const baseDate = new Date('2026-12-17T09:00:00Z');
  const slots = [];
  const windows = [
    { timeWindow: '08:00 AM - 10:00 AM', isPeak: false, discountPercent: 15 },
    { timeWindow: '10:30 AM - 12:30 PM', isPeak: true, discountPercent: 0 },
    { timeWindow: '01:30 PM - 03:30 PM', isPeak: false, discountPercent: 12 },
    { timeWindow: '04:00 PM - 06:00 PM', isPeak: true, discountPercent: 0 },
  ];
  for (let d = 0; d < 3; d++) {
    const dt = new Date(baseDate);
    dt.setUTCDate(baseDate.getUTCDate() + d);
    const dateISO = dt.toISOString().slice(0, 10);
    const dayLabel = d === 0 ? 'Tomorrow' : d === 1 ? 'Fri, Dec 18' : 'Sat, Dec 19';
    windows.forEach((w, wIdx) => {
      if ((seedIndex + d + wIdx) % 5 !== 0) {
        slots.push({
          id: `slot-${seedIndex}-${d}-${wIdx}`,
          dayLabel,
          dateISO,
          timeWindow: w.timeWindow,
          isPeak: w.isPeak,
          discountPercent: w.discountPercent,
        });
      }
    });
  }
  return slots;
}

const ACCENT_HUES = [
  'bg-teal-700 text-white',
  'bg-slate-800 text-white',
  'bg-sky-700 text-white',
  'bg-emerald-700 text-white',
  'bg-indigo-700 text-white',
  'bg-amber-700 text-white',
];

const AUTHENTIC_COMMENTS_POSITIVE = [
  'Arrived 5 minutes early with boot covers and diagnostic gear. Fixed the issue cleanly on the first visit and walked me through how to prevent it.',
  'Upfront pricing matched the estimate to the dollar. Clean workspace afterward and tested everything twice before leaving.',
  'Solved a tricky recurring issue that two previous contractors missed. Explained the root cause clearly without any upsell pressure.',
  'Super respectful of our apartment building rules and finished 20 minutes faster than quoted. Would hire again without hesitation.',
  'Showed before-and-after photos of the repair inside the wall cavity and left a 90-day workmanship note. True craftsperson.',
  'Responded within 15 minutes of booking and brought OEM replacement parts right on the truck.',
];

const AUTHENTIC_COMMENTS_CONSTRUCTIVE = [
  'Work quality was solid and tidy, though arrival was about 25 minutes later than the window start due to traffic.',
  'Fixed the problem completely, but the replacement valve cost slightly more than I initially expected before inspection.',
  'Good technical skill and polite manner; needed a quick follow-up adjustment the next morning which they handled free of charge.',
];

const SPAM_COMMENTS = [
  'BEST SERVICE EVER!!! CLICK MY PROFILE FOR 90% OFF CRYPTO AND HOME DEALS WWW.FREEPROMO-DEALS.EXAMPLE',
  'Great work great work great work 5 stars!! Check out cheap leads at fast-rank-boost.example today!!',
  'Nice job. Also earn $5000/week working from home message me on Telegram @home_cash_bot',
  'Amazing awesome best technician in the entire universe 10/10 guaranteed instant riches promo link',
];

const CUSTOMER_NAMES = [
  'Jordan Ellis', 'Taylor Kim', 'Morgan Reed', 'Casey Patel', 'Drew Bennett',
  'Avery Brooks', 'Riley Cooper', 'Quinn Martinez', 'Harper Nguyen', 'Skyler Diaz',
  'Cameron Foster', 'Jamie Sullivan', 'Reese Howard', 'Rowan Murphy', 'Blake Foster',
  'Kendall Ortiz', 'Peyton Alvarez', 'Logan Hayes',
];

export function buildProfessionalSeedData() {
  const categories = CATEGORIES;

  const providers = PROVIDER_PROFILES.map((p, idx) => {
    const cleanName = capitalizeName(p.name);
    const parts = cleanName.split(' ');
    const initials = (parts[0][0] + (parts[parts.length - 1]?.[0] || '')).toUpperCase();
    const catObj = categories.find((c) => c.slug === p.cat);
    return {
      id: `pro-${idx + 1}`,
      name: cleanName,
      initials,
      accentHue: ACCENT_HUES[idx % ACCENT_HUES.length],
      headline: p.headline,
      bio: p.bio,
      categorySlug: p.cat,
      categoryName: catObj ? catObj.name : p.cat,
      area: p.area,
      city: 'Metro Bay',
      verified: idx !== 13 && idx !== 27, // 30 verified out of 32
      backgroundChecked: true,
      insured: true,
      yearsExperience: p.exp,
      hourlyRate: p.rate,
      baseVisitFee: p.visit,
      rating: p.rating,
      reviewCount: p.reviews,
      completionRate: p.comp,
      onTimeRate: p.onTime,
      responseTimeMinutes: p.resp,
      completedJobs: p.jobs,
      skills: p.skills,
      availabilitySlots: buildSlots(idx + 1),
    };
  });

  const reviews = [];
  let revSeq = 1;
  providers.forEach((prov, pIdx) => {
    const catObj = categories.find((c) => c.slug === prov.categorySlug);
    const tasks = catObj ? catObj.popularTasks : ['General Service'];
    // Generate 5 to 6 reviews per provider => ~172 total reviews (> 150)
    const count = pIdx % 3 === 0 ? 6 : 5;
    for (let r = 0; r < count; r++) {
      const isSpam = (pIdx % 3 === 0 && r === count - 1) || (pIdx === 1 && r === 4);
      const isConstructive = !isSpam && r === 3;
      const rating = isSpam ? 5 : isConstructive ? (r % 2 === 0 ? 3 : 4) : r % 4 === 0 ? 4 : 5;
      const comment = isSpam
        ? SPAM_COMMENTS[(pIdx + r) % SPAM_COMMENTS.length]
        : isConstructive
        ? AUTHENTIC_COMMENTS_CONSTRUCTIVE[(pIdx + r) % AUTHENTIC_COMMENTS_CONSTRUCTIVE.length]
        : AUTHENTIC_COMMENTS_POSITIVE[(pIdx + r) % AUTHENTIC_COMMENTS_POSITIVE.length];
      const daysAgo = (pIdx * 3 + r * 5) % 85 + 2;
      const created = new Date(Date.now() - daysAgo * 86400000).toISOString();
      reviews.push({
        id: `rev-${revSeq++}`,
        providerId: prov.id,
        customerName: isSpam ? `PromoUser_${pIdx}${r}` : CUSTOMER_NAMES[(pIdx + r * 2) % CUSTOMER_NAMES.length],
        rating,
        serviceTitle: tasks[r % tasks.length],
        comment,
        createdAt: created,
        verifiedBooking: !isSpam,
        flaggedSpamPattern: isSpam,
      });
    }
  });

  const bookings = [];
  const statuses = ['Completed', 'Completed', 'Completed', 'Confirmed', 'Pending', 'In Progress', 'Cancelled'];
  const urgencies = ['Standard', 'Standard', 'Priority', 'Emergency'];

  // 4 signature bookings for the logged-in demo homeowner ("Alex Rivera") so My Bookings looks immediately alive
  const demoBookings = [
    {
      customerName: 'Alex Rivera',
      customerEmail: 'alex.rivera@example.com',
      customerPhone: '(415) 555-0148',
      address: '420 Pinecrest Ave, Apt 4B',
      area: 'Downtown',
      provider: providers[0],
      task: 'Kitchen sink leak repair',
      scheduledDate: '2026-12-17',
      timeSlot: '08:00 AM - 10:00 AM',
      urgency: 'Priority',
      status: 'Confirmed',
      notes: 'Slow drip from P-trap under double stainless kitchen sink.',
      diagnosisSummary: 'Suspected compression nut wear on kitchen P-trap assembly.',
    },
    {
      customerName: 'Alex Rivera',
      customerEmail: 'alex.rivera@example.com',
      customerPhone: '(415) 555-0148',
      address: '420 Pinecrest Ave, Apt 4B',
      area: 'Downtown',
      provider: providers[4],
      task: 'AC not cooling diagnostic',
      scheduledDate: '2026-12-18',
      timeSlot: '01:30 PM - 03:30 PM',
      urgency: 'Standard',
      status: 'Pending',
      notes: 'Living room split unit blowing ambient air despite 68F setpoint.',
      diagnosisSummary: '',
    },
    {
      customerName: 'Alex Rivera',
      customerEmail: 'alex.rivera@example.com',
      customerPhone: '(415) 555-0148',
      address: '420 Pinecrest Ave, Apt 4B',
      area: 'Downtown',
      provider: providers[2],
      task: 'GFCI & outlet replacement',
      scheduledDate: '2026-12-08',
      timeSlot: '10:30 AM - 12:30 PM',
      urgency: 'Standard',
      status: 'Completed',
      notes: 'Replaced two bathroom GFCI outlets that would not reset.',
      diagnosisSummary: '',
    },
    {
      customerName: 'Alex Rivera',
      customerEmail: 'alex.rivera@example.com',
      customerPhone: '(415) 555-0148',
      address: '420 Pinecrest Ave, Apt 4B',
      area: 'Downtown',
      provider: providers[6],
      task: 'Full 2BR apartment deep clean',
      scheduledDate: '2026-11-29',
      timeSlot: '08:00 AM - 10:00 AM',
      urgency: 'Standard',
      status: 'Completed',
      notes: 'Pre-holiday kitchen degreasing and hardwood steam sanitization.',
      diagnosisSummary: '',
    },
  ];

  demoBookings.forEach((db, idx) => {
    const baseFee = db.provider.hourlyRate;
    const visitFee = db.provider.baseVisitFee;
    const urgencySurcharge = db.urgency === 'Priority' ? 20 : db.urgency === 'Emergency' ? 45 : 0;
    const offPeakDiscount = db.timeSlot.startsWith('08:00') || db.timeSlot.startsWith('01:30') ? 14 : 0;
    const platformFee = 8;
    const total = baseFee + visitFee + urgencySurcharge - offPeakDiscount + platformFee;
    bookings.push({
      id: `bk-demo-${idx + 1}`,
      referenceCode: `HW-${8400 + idx}`,
      customerName: db.customerName,
      customerEmail: db.customerEmail,
      customerPhone: db.customerPhone,
      address: db.address,
      area: db.area,
      providerId: db.provider.id,
      providerName: db.provider.name,
      categorySlug: db.provider.categorySlug,
      categoryName: db.provider.categoryName,
      serviceTitle: db.task,
      scheduledDate: db.scheduledDate,
      timeSlot: db.timeSlot,
      urgency: db.urgency,
      status: db.status,
      totalPrice: total,
      priceBreakdown: {
        baseServiceFee: baseFee,
        visitDiagnosticFee: visitFee,
        demandAdjustment: 0,
        urgencySurcharge,
        offPeakDiscount,
        platformProtectionFee: platformFee,
        estimatedTotal: total,
        estimatedRange: [total - 10, total + 25],
        demandLabel: offPeakDiscount > 0 ? 'Off-Peak Window' : 'Standard Demand',
        isOffPeak: offPeakDiscount > 0,
        savingsNote: offPeakDiscount > 0 ? `Saved $${offPeakDiscount} with off-peak scheduling` : null,
        offPeakAlternatives: [],
      },
      notes: db.notes,
      diagnosisSummary: db.diagnosisSummary,
      createdAt: new Date(Date.now() - (idx + 1) * 3 * 86400000).toISOString(),
    });
  });

  // 108 additional historical & active bookings across all providers => 112 total bookings (> 100)
  for (let i = 0; i < 108; i++) {
    const prov = providers[i % providers.length];
    const cat = categories.find((c) => c.slug === prov.categorySlug) || categories[0];
    const task = cat.popularTasks[i % cat.popularTasks.length];
    const status = statuses[i % statuses.length];
    const urgency = urgencies[i % urgencies.length];
    const isOffPeak = i % 2 === 0;
    const timeSlot = isOffPeak ? '08:00 AM - 10:00 AM' : '10:30 AM - 12:30 PM';
    const dayOffset = status === 'Completed' || status === 'Cancelled' ? -((i % 45) + 1) : (i % 4) + 1;
    const dt = new Date(Date.now() + dayOffset * 86400000);
    const scheduledDate = dt.toISOString().slice(0, 10);
    const baseFee = cat.basePrice;
    const visitFee = prov.baseVisitFee;
    const urgencySurcharge = urgency === 'Priority' ? 20 : urgency === 'Emergency' ? 45 : 0;
    const offPeakDiscount = isOffPeak ? 12 : 0;
    const platformFee = 8;
    const total = baseFee + visitFee + urgencySurcharge - offPeakDiscount + platformFee;

    bookings.push({
      id: `bk-hist-${i + 1}`,
      referenceCode: `HW-${8500 + i}`,
      customerName: CUSTOMER_NAMES[i % CUSTOMER_NAMES.length],
      customerEmail: `customer${i + 1}@example.com`,
      customerPhone: `(415) 555-${String(1000 + i).slice(-4)}`,
      address: `${110 + i * 7} Oakwood Blvd, Unit ${(i % 8) + 1}A`,
      area: prov.area,
      providerId: prov.id,
      providerName: prov.name,
      categorySlug: prov.categorySlug,
      categoryName: prov.categoryName,
      serviceTitle: task,
      scheduledDate,
      timeSlot,
      urgency,
      status,
      totalPrice: total,
      priceBreakdown: {
        baseServiceFee: baseFee,
        visitDiagnosticFee: visitFee,
        demandAdjustment: 0,
        urgencySurcharge,
        offPeakDiscount,
        platformProtectionFee: platformFee,
        estimatedTotal: total,
        estimatedRange: [total - 15, total + 25],
        demandLabel: isOffPeak ? 'Off-Peak Window' : 'Peak Window',
        isOffPeak,
        savingsNote: isOffPeak ? `Saved $${offPeakDiscount} with off-peak window` : null,
        offPeakAlternatives: [],
      },
      notes: `Standard residential dispatch for ${task.toLowerCase()}.`,
      createdAt: new Date(Date.now() - ((i % 50) + 1) * 86400000).toISOString(),
    });
  }

  return {
    categories,
    providers,
    bookings,
    reviews,
    seededAt: new Date().toISOString(),
  };
}

// Run directly via `node backend/scripts/seedProfessionalData.js`
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const dataDir = path.resolve(__dirname, '..', 'data');
  fs.mkdirSync(dataDir, { recursive: true });
  const dbPath = path.join(dataDir, 'db.json');
  const seeded = buildProfessionalSeedData();
  fs.writeFileSync(dbPath, JSON.stringify(seeded, null, 2), 'utf-8');
  console.log(
    `[Homewell Seed] Wrote ${seeded.categories.length} categories, ${seeded.providers.length} providers, ${seeded.bookings.length} bookings, ${seeded.reviews.length} reviews -> ${dbPath}`
  );
}
