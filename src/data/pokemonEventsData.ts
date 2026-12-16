export interface PokeEventTemplate {
  id: string;
  name: string;
  platform: 'Pokémon GO' | 'TCG' | 'Console / VGC' | 'Community Match';
  venue: string;
  city: string;
  state: string; // e.g. "MI", "CA", "TX", "NY", "FL", "IL", "OH", "NC", "WA", "GA", "GLOBAL"
  baseMonth: number; // 0 = Jan, 1 = Feb, ..., 11 = Dec
  day: number;
  start_time: string;
  end_time: string;
  is_free: boolean;
  admission_cost: number;
  featured: boolean;
  curatorId: string;
  highlights: string[];
  lat?: number;
  lng?: number;
  details: string;
}

export const US_STATES = [
  { code: "ALL", name: "All States & Territories" },
  { code: "MI", name: "Michigan (MI)" },
  { code: "CA", name: "California (CA)" },
  { code: "TX", name: "Texas (TX)" },
  { code: "NY", name: "New York (NY)" },
  { code: "IL", name: "Illinois (IL)" },
  { code: "FL", name: "Florida (FL)" },
  { code: "OH", name: "Ohio (OH)" },
  { code: "NC", name: "North Carolina (NC)" },
  { code: "WA", name: "Washington (WA)" },
  { code: "GA", name: "Georgia (GA)" },
  { code: "PA", name: "Pennsylvania (PA)" },
  { code: "GLOBAL", name: "Global / In-App Only" }
];

export const REGIONAL_COORDINATES = [
  // Michigan Hubs
  { label: "Saginaw (Riverfront)", city: "Saginaw", state: "MI", lat: 43.421, lng: -83.962 },
  { label: "Detroit (Hart Plaza)", city: "Detroit", state: "MI", lat: 42.329, lng: -83.044 },
  { label: "Ann Arbor (U-M Diag)", city: "Ann Arbor", state: "MI", lat: 42.277, lng: -83.738 },
  { label: "Grand Rapids (Elite Hub)", city: "Grand Rapids", state: "MI", lat: 42.963, lng: -85.668 },
  { label: "Lansing (MSU Campus)", city: "East Lansing", state: "MI", lat: 42.725, lng: -84.481 },
  { label: "Kalamazoo (Bronson Park)", city: "Kalamazoo", state: "MI", lat: 42.291, lng: -85.586 },
  { label: "Flint (Farmers Market)", city: "Flint", state: "MI", lat: 43.016, lng: -83.690 },
  // National Hubs
  { label: "Chicago (Navy Pier)", city: "Chicago", state: "IL", lat: 41.891, lng: -87.604 },
  { label: "Anaheim (Convention Ctr)", city: "Anaheim", state: "CA", lat: 33.800, lng: -117.920 },
  { label: "Los Angeles (Santa Monica)", city: "Los Angeles", state: "CA", lat: 34.010, lng: -118.496 },
  { label: "Dallas (Convention Ctr)", city: "Dallas", state: "TX", lat: 32.774, lng: -96.802 },
  { label: "New York (Central Park)", city: "New York", state: "NY", lat: 40.781, lng: -73.966 },
  { label: "Orlando (Convention Ctr)", city: "Orlando", state: "FL", lat: 28.428, lng: -81.467 },
  { label: "Seattle (Space Needle)", city: "Seattle", state: "WA", lat: 47.620, lng: -122.349 },
  { label: "Columbus (Convention Ctr)", city: "Columbus", state: "OH", lat: 39.970, lng: -83.001 }
];

export const comprehensiveEventTemplates: PokeEventTemplate[] = [
  // ==========================================
  // MICHIGAN (MI) - EXPANDED STATE-WIDE NETWORK
  // ==========================================
  {
    id: "target-30th-saginaw",
    name: "Target Pokémon 30th Anniversary Celebration",
    platform: "TCG",
    venue: "Target Saginaw (Tittabawassee Rd)",
    city: "Saginaw",
    state: "MI",
    baseMonth: 8, // September
    day: 27,
    start_time: "12:00",
    end_time: "16:00",
    is_free: true,
    admission_cost: 0.00,
    featured: true,
    curatorId: "target-retail",
    highlights: ["Free Giveaways", "Exclusive Promos"],
    lat: 43.456,
    lng: -83.991,
    details: "First ~98 attendees get an exclusive Mewtwo promo card. Card drawing stations, pack openings, and trade night."
  },
  {
    id: "detroit-hart-plaza-raid-train",
    name: "Detroit Riverwalk Mega Raid Hour Train",
    platform: "Pokémon GO",
    venue: "Hart Plaza to Riverwalk Gazebo",
    city: "Detroit",
    state: "MI",
    baseMonth: 9, // October
    day: 7,
    start_time: "18:00",
    end_time: "19:30",
    is_free: true,
    admission_cost: 0.00,
    featured: true,
    curatorId: "detroit-metro-trainers",
    highlights: ["3x Catch XP", "Shiny Boosted", "Raid Hour"],
    lat: 42.328,
    lng: -83.043,
    details: "High-density walking raid train covering 14 five-star gym raids in 90 minutes. Meet at the Dodge Fountain with lucky egg groups."
  },
  {
    id: "detroit-huntington-tcg-regional",
    name: "Motor City TCG Autumn Championship",
    platform: "TCG",
    venue: "Huntington Place Convention Hall B",
    city: "Detroit",
    state: "MI",
    baseMonth: 10, // November
    day: 14,
    start_time: "09:00",
    end_time: "19:00",
    is_free: false,
    admission_cost: 20.00,
    featured: true,
    curatorId: "detroit-metro-trainers",
    highlights: ["Championship Points", "Exclusive Promos", "Cash Prize Pool"],
    lat: 42.326,
    lng: -83.050,
    details: "Standard format 7-round Swiss with Top 8 cut. Official certified professors, live stream coverage, and vendor trading floor."
  },
  {
    id: "ann-arbor-diag-lure-marathon",
    name: "U-M Diag Midnight Lure Extravaganza",
    platform: "Pokémon GO",
    venue: "University of Michigan Diag (Hatcher Library)",
    city: "Ann Arbor",
    state: "MI",
    baseMonth: 9, // October
    day: 16,
    start_time: "19:00",
    end_time: "22:00",
    is_free: true,
    admission_cost: 0.00,
    featured: false,
    curatorId: "ann-arbor-guild",
    highlights: ["Double Stardust", "Shiny Boosted", "Lure Modules"],
    lat: 42.277,
    lng: -83.738,
    details: "All 18 central campus PokéStops quad-lured for three hours. Group trades at the block M."
  },
  {
    id: "ann-arbor-vault-tcg-cup",
    name: "Vault of Midnight Autumn League Challenge",
    platform: "TCG",
    venue: "Vault of Midnight (Main St)",
    city: "Ann Arbor",
    state: "MI",
    baseMonth: 10, // November
    day: 8,
    start_time: "13:00",
    end_time: "18:00",
    is_free: false,
    admission_cost: 10.00,
    featured: false,
    curatorId: "ann-arbor-guild",
    highlights: ["Exclusive Promos", "Championship Points"],
    lat: 42.280,
    lng: -83.748,
    details: "Official Play! Pokémon League Challenge. Decklists strictly required at registration. Store credit prizes for top 4 in each division."
  },
  {
    id: "grand-rapids-vgc-regional",
    name: "Great Lakes VGC Open Qualifier",
    platform: "Console / VGC",
    venue: "DeVos Place Ballrooms (Grand Rapids)",
    city: "Grand Rapids",
    state: "MI",
    baseMonth: 9, // October
    day: 24,
    start_time: "10:00",
    end_time: "18:30",
    is_free: false,
    admission_cost: 25.00,
    featured: true,
    curatorId: "elite-trainers",
    highlights: ["Championship Points", "Official Playmats", "VGC Battles Showcase"],
    lat: 42.968,
    lng: -85.673,
    details: "Nintendo Switch Regulation Double Battles. Top finishers earn travel stipends and official championship trophies."
  },
  {
    id: "grand-rapids-millennium-pogo",
    name: "Millennium Park Pokémon Safari Walk",
    platform: "Community Match",
    venue: "Millennium Park Beach Pavilion",
    city: "Grand Rapids",
    state: "MI",
    baseMonth: 9, // October
    day: 11,
    start_time: "13:00",
    end_time: "16:00",
    is_free: true,
    admission_cost: 0.00,
    featured: false,
    curatorId: "elite-trainers",
    highlights: ["Free Giveaways", "Family Friendly", "Shiny Boosted"],
    lat: 42.937,
    lng: -85.736,
    details: "Scenic lakeside group walk along paved trails. Golden lure modules, trade coordination, and rookie battle coaching."
  },
  {
    id: "lansing-msu-spartan-raids",
    name: "Spartan Stadium Legendary Raid Blitz",
    platform: "Pokémon GO",
    venue: "MSU Campus Red Cedar River Trail",
    city: "East Lansing",
    state: "MI",
    baseMonth: 10, // November
    day: 20,
    start_time: "14:00",
    end_time: "17:00",
    is_free: true,
    admission_cost: 0.00,
    featured: false,
    curatorId: "michigan-vgc",
    highlights: ["Double Catch Candy", "Shiny Boosted", "Raid Boss"],
    lat: 42.728,
    lng: -84.484,
    details: "High-yield campus raid loop hitting 8 campus gyms. Guaranteed full 20-trainer lobbies for effortless clears."
  },
  {
    id: "lansing-evolution-tcg",
    name: "Capital City Pre-Release Showcase",
    platform: "TCG",
    venue: "Evolution Games Lansing",
    city: "Lansing",
    state: "MI",
    baseMonth: 10, // November
    day: 6,
    start_time: "18:00",
    end_time: "21:30",
    is_free: false,
    admission_cost: 30.00,
    featured: false,
    curatorId: "michigan-vgc",
    highlights: ["Exclusive Promos", "Prerelease Kits", "Free Giveaways"],
    lat: 42.748,
    lng: -84.582,
    details: "Build-and-battle tournament. Every player receives an exclusive pre-release stamped promo card and 3 bonus packs upon completion."
  },
  {
    id: "kalamazoo-odyssey-games",
    name: "Southwest Michigan Gym Leader Challenge",
    platform: "TCG",
    venue: "Odyssey Games Kalamazoo",
    city: "Kalamazoo",
    state: "MI",
    baseMonth: 9, // October
    day: 18,
    start_time: "13:00",
    end_time: "17:30",
    is_free: false,
    admission_cost: 10.00,
    featured: false,
    curatorId: "saginaw-card-guild",
    highlights: ["Exclusive Promos", "Trading Zone"],
    lat: 42.274,
    lng: -85.592,
    details: "Single-prize mono-type singleton format. Custom laser-cut Gym Badges for Top 8 finalists."
  },
  {
    id: "flint-farmers-market-pogo",
    name: "Vehicle City Community Day Meetup",
    platform: "Pokémon GO",
    venue: "Flint Farmers' Market & Wilson Park",
    city: "Flint",
    state: "MI",
    baseMonth: 9, // October
    day: 12,
    start_time: "14:00",
    end_time: "17:00",
    is_free: true,
    admission_cost: 0.00,
    featured: false,
    curatorId: "community-host",
    highlights: ["3x Catch XP", "Shiny Boosted", "Free Giveaways"],
    lat: 43.016,
    lng: -83.690,
    details: "Community gathering at the historic market. Special research checkpoints, food trucks, and active lures across 9 adjacent stops."
  },
  {
    id: "troy-somerset-indoor-raid-walk",
    name: "Somerset Collection Climate-Controlled Raid Walk",
    platform: "Pokémon GO",
    venue: "Somerset Collection North & South",
    city: "Troy",
    state: "MI",
    baseMonth: 11, // December
    day: 12,
    start_time: "13:00",
    end_time: "16:00",
    is_free: true,
    admission_cost: 0.00,
    featured: false,
    curatorId: "detroit-metro-trainers",
    highlights: ["Double Stardust", "Indoor Comfort", "Lucky Trades"],
    lat: 42.560,
    lng: -83.184,
    details: "Warm indoor winter walking route across the pedestrian skybridge connecting Somerset North and South. 12 indoor stops and 4 gyms."
  },
  {
    id: "traverse-city-cherry-pokewalk",
    name: "Grand Traverse Bay Waterfront Raid Rally",
    platform: "Community Match",
    venue: "Clinch Park & Open Space",
    city: "Traverse City",
    state: "MI",
    baseMonth: 6, // July
    day: 10,
    start_time: "11:00",
    end_time: "15:00",
    is_free: true,
    admission_cost: 0.00,
    featured: true,
    curatorId: "community-host",
    highlights: ["Waterfront View", "Shiny Boosted", "Free Giveaways"],
    lat: 44.764,
    lng: -85.620,
    details: "Northern Michigan's signature summer trainer rally. Lake Michigan breezes, lure trails, and regional trading tables."
  },
  {
    id: "saginaw-riverfront-primal-day",
    name: "Pokémon GO: Primal Raid Weekend",
    platform: "Pokémon GO",
    venue: "Downtown Saginaw Riverfront Park",
    city: "Saginaw",
    state: "MI",
    baseMonth: 10, // November
    day: 21,
    start_time: "11:00",
    end_time: "17:00",
    is_free: true,
    admission_cost: 0.00,
    featured: true,
    curatorId: "niantic-labs",
    highlights: ["Double Stardust", "Shiny Boosted"],
    lat: 43.421,
    lng: -83.962,
    details: "Primal Groudon returns to Primal Raids. Active lures and local gathering coordinates at the Riverfront gazebo."
  },
  {
    id: "saginaw-haunt-ghost-fest",
    name: "Lavender Town Haunt & Ghost Festival",
    platform: "Community Match",
    venue: "Saginaw Public Library Lawn",
    city: "Saginaw",
    state: "MI",
    baseMonth: 9, // October
    day: 24,
    start_time: "18:00",
    end_time: "21:00",
    is_free: true,
    admission_cost: 0.00,
    featured: false,
    curatorId: "community-host",
    highlights: ["Free Giveaways", "Cosplay Contest"],
    lat: 43.415,
    lng: -83.945,
    details: "Community gathering for ghost-type hunting, trading, and autumn treats. Costume contest with physical Poké Ball replicas as prizes!"
  },
  {
    id: "port-huron-game-vault-premiere",
    name: "TCG: Scarlet & Violet Expansion Premiere",
    platform: "TCG",
    venue: "The Game Vault (Port Huron)",
    city: "Port Huron",
    state: "MI",
    baseMonth: 10, // November
    day: 13,
    start_time: "15:00",
    end_time: "20:00",
    is_free: false,
    admission_cost: 25.00,
    featured: false,
    curatorId: "game-vault",
    highlights: ["Exclusive Promos", "Prerelease Kits"],
    lat: 42.978,
    lng: -82.431,
    details: "Build and battle with the newest expansion before it officially hits shelves. Ticket includes 1 deck box and 4 booster packs."
  },

  // ==========================================
  // CALIFORNIA (CA) - WEST COAST HUBS
  // ==========================================
  {
    id: "anaheim-regional-championships",
    name: "Play! Pokémon Anaheim Regional Championship",
    platform: "Console / VGC",
    venue: "Anaheim Convention Center Hall D",
    city: "Anaheim",
    state: "CA",
    baseMonth: 11, // December
    day: 5,
    start_time: "08:30",
    end_time: "20:00",
    is_free: false,
    admission_cost: 35.00,
    featured: true,
    curatorId: "california-pogo",
    highlights: ["Championship Points", "Official Playmats", "Worlds Qualifier"],
    lat: 33.800,
    lng: -117.920,
    details: "Premier West Coast championship event for VGC and TCG Masters divisions. Streamed globally on Twitch and YouTube."
  },
  {
    id: "santa-monica-pier-raid-marathon",
    name: "Santa Monica Pier Legendary Water Lure Fest",
    platform: "Pokémon GO",
    venue: "Santa Monica Pier & Boardwalk",
    city: "Los Angeles",
    state: "CA",
    baseMonth: 9, // October
    day: 17,
    start_time: "13:00",
    end_time: "18:00",
    is_free: true,
    admission_cost: 0.00,
    featured: true,
    curatorId: "california-pogo",
    highlights: ["Water Boosted", "Shiny Boosted", "Double Catch Candy"],
    lat: 34.010,
    lng: -118.496,
    details: "Legendary water-type raid battles over the Pacific Ocean. Constant 24/7 golden lures along the historic wooden pier."
  },
  {
    id: "san-francisco-golden-gate-park",
    name: "Golden Gate Park Biome Safari Walk",
    platform: "Community Match",
    venue: "Golden Gate Park Music Concourse",
    city: "San Francisco",
    state: "CA",
    baseMonth: 10, // November
    day: 15,
    start_time: "11:00",
    end_time: "16:00",
    is_free: true,
    admission_cost: 0.00,
    featured: false,
    curatorId: "california-pogo",
    highlights: ["Grass Biome", "Free Giveaways", "Trading Zone"],
    lat: 37.771,
    lng: -122.468,
    details: "Explore the Botanical Gardens, de Young museum stops, and Japanese Tea Garden routes with hundreds of local Bay Area trainers."
  },
  {
    id: "san-diego-balboa-park-meetup",
    name: "Balboa Park Community Day Festival",
    platform: "Pokémon GO",
    venue: "Balboa Park Plaza de Panama",
    city: "San Diego",
    state: "CA",
    baseMonth: 9, // October
    day: 25,
    start_time: "14:00",
    end_time: "17:00",
    is_free: true,
    admission_cost: 0.00,
    featured: false,
    curatorId: "california-pogo",
    highlights: ["3x Catch XP", "Shiny Boosted", "Family Friendly"],
    lat: 32.731,
    lng: -117.150,
    details: "Massive outdoor park gathering surrounded by iconic Spanish-Renaissance architecture and 40+ PokéStops."
  },

  // ==========================================
  // TEXAS (TX) - SOUTHWEST HUBS
  // ==========================================
  {
    id: "dallas-regional-championship",
    name: "Dallas VGC & TCG Super Regional",
    platform: "Console / VGC",
    venue: "Kay Bailey Hutchison Convention Center",
    city: "Dallas",
    state: "TX",
    baseMonth: 0, // January
    day: 16,
    start_time: "09:00",
    end_time: "19:30",
    is_free: false,
    admission_cost: 30.00,
    featured: true,
    curatorId: "texas-pokemon-league",
    highlights: ["Championship Points", "Cash Prize Pool", "Official Playmats"],
    lat: 32.774,
    lng: -96.802,
    details: "The biggest competitive gathering in Texas! Over 1,200 masters competitors across Video Game and Trading Card divisions."
  },
  {
    id: "austin-zilker-park-raid-train",
    name: "Austin Zilker Park Barton Springs Raid Train",
    platform: "Pokémon GO",
    venue: "Zilker Metropolitan Park",
    city: "Austin",
    state: "TX",
    baseMonth: 9, // October
    day: 10,
    start_time: "12:00",
    end_time: "16:00",
    is_free: true,
    admission_cost: 0.00,
    featured: false,
    curatorId: "texas-pokemon-league",
    highlights: ["Shiny Boosted", "Water Biome", "Free Giveaways"],
    lat: 30.267,
    lng: -97.773,
    details: "Live music, food trucks, and non-stop raids around Barton Springs Pool and the Great Lawn."
  },
  {
    id: "houston-discovery-green-meetup",
    name: "Space City Pokémon GO Community Day",
    platform: "Pokémon GO",
    venue: "Discovery Green Downtown Park",
    city: "Houston",
    state: "TX",
    baseMonth: 10, // November
    day: 22,
    start_time: "14:00",
    end_time: "17:00",
    is_free: true,
    admission_cost: 0.00,
    featured: false,
    curatorId: "texas-pokemon-league",
    highlights: ["Double Stardust", "Shiny Boosted", "Lucky Trades"],
    lat: 29.753,
    lng: -95.358,
    details: "Shaded park walking loop with high spawn density, gym control contests, and team meetups at the Kinder Lake pier."
  },
  {
    id: "san-antonio-riverwalk-safari",
    name: "Alamo City River Walk Raid Expedition",
    platform: "Community Match",
    venue: "San Antonio River Walk (Arneson River Theatre)",
    city: "San Antonio",
    state: "TX",
    baseMonth: 11, // December
    day: 19,
    start_time: "16:00",
    end_time: "20:00",
    is_free: true,
    admission_cost: 0.00,
    featured: false,
    curatorId: "texas-pokemon-league",
    highlights: ["Holiday Lights", "Water Biome", "Trading Zone"],
    lat: 29.423,
    lng: -98.489,
    details: "Nighttime raid route illuminated by thousands of colorful holiday river lights. Great for water-type shiny encounters."
  },

  // ==========================================
  // ILLINOIS (IL) - MIDWEST HUBS
  // ==========================================
  {
    id: "chicago-navy-pier-raid-fest",
    name: "Chicago Lakefront Raid Marathon at Navy Pier",
    platform: "Pokémon GO",
    venue: "Navy Pier Aon Grand Ballroom Plaza",
    city: "Chicago",
    state: "IL",
    baseMonth: 9, // October
    day: 31,
    start_time: "11:00",
    end_time: "18:00",
    is_free: true,
    admission_cost: 0.00,
    featured: true,
    curatorId: "chicago-pastimes",
    highlights: ["Halloween Costume", "Ghost Boosted", "Shiny Boosted"],
    lat: 41.891,
    lng: -87.604,
    details: "Iconic Chicago landmark hosting hundreds of trainers. 16 PokéStops lured with spooky modules for Halloween day."
  },
  {
    id: "chicago-pastimes-midwest-tcg",
    name: "Pastimes Chicago TCG League Cup",
    platform: "TCG",
    venue: "Pastimes Comics & Games (Niles/Chicago)",
    city: "Chicago",
    state: "IL",
    baseMonth: 10, // November
    day: 28,
    start_time: "10:00",
    end_time: "18:00",
    is_free: false,
    admission_cost: 20.00,
    featured: true,
    curatorId: "chicago-pastimes",
    highlights: ["Championship Points", "Exclusive Promos", "Double Store Credits"],
    lat: 42.023,
    lng: -87.806,
    details: "Official Play! Pokémon League Cup hosted by premier tournament organizer Pastimes. Guaranteed championship points for top finishers."
  },
  {
    id: "chicago-millennium-park-meetup",
    name: "The Bean (Cloud Gate) Community Day Gathering",
    platform: "Community Match",
    venue: "Millennium Park Cloud Gate Plaza",
    city: "Chicago",
    state: "IL",
    baseMonth: 8, // September
    day: 19,
    start_time: "14:00",
    end_time: "17:00",
    is_free: true,
    admission_cost: 0.00,
    featured: false,
    curatorId: "chicago-pastimes",
    highlights: ["3x Catch XP", "Photo Ops", "Shiny Boosted"],
    lat: 41.882,
    lng: -87.623,
    details: "Meet at Chicago's famous mirrored bean for shiny checking, friend code exchanges, and group photos."
  },

  // ==========================================
  // NEW YORK (NY) - EAST COAST HUBS
  // ==========================================
  {
    id: "nyc-central-park-great-lawn",
    name: "Central Park Mega Legendary Raid Hour",
    platform: "Pokémon GO",
    venue: "Central Park Great Lawn & Bethesda Terrace",
    city: "New York",
    state: "NY",
    baseMonth: 9, // October
    day: 21,
    start_time: "18:00",
    end_time: "19:30",
    is_free: true,
    admission_cost: 0.00,
    featured: true,
    curatorId: "nyc-pokemon-trainers",
    highlights: ["Raid Hour", "Instant 20-Player Lobbies", "Shiny Boosted"],
    lat: 40.781,
    lng: -73.966,
    details: "New York City's legendary hotspot! Raids fill instantly with 20 trainers in seconds without missing a single hatch."
  },
  {
    id: "nyc-nintendo-store-launch",
    name: "Nintendo New York TCG Launch Party",
    platform: "TCG",
    venue: "Nintendo New York (Rockefeller Center)",
    city: "New York",
    state: "NY",
    baseMonth: 10, // November
    day: 7,
    start_time: "10:00",
    end_time: "16:00",
    is_free: true,
    admission_cost: 0.00,
    featured: true,
    curatorId: "nyc-pokemon-trainers",
    highlights: ["Exclusive Promos", "Official Merchandise", "Free Giveaways"],
    lat: 40.758,
    lng: -73.978,
    details: "Celebration at the flagship store in Rockefeller Plaza. Stamped promo cards, life-size Pikachu photo-ops, and deck clinics."
  },
  {
    id: "brooklyn-prospect-park-safari",
    name: "Brooklyn Prospect Park PokéGathering",
    platform: "Community Match",
    venue: "Prospect Park Boathouse Plaza",
    city: "Brooklyn",
    state: "NY",
    baseMonth: 10, // November
    day: 1,
    start_time: "12:00",
    end_time: "16:00",
    is_free: true,
    admission_cost: 0.00,
    featured: false,
    curatorId: "nyc-pokemon-trainers",
    highlights: ["Free Giveaways", "Trading Zone", "Autumn Foliage"],
    lat: 40.660,
    lng: -73.968,
    details: "Casual outdoor trade tables, rookie coaching, and leaf-peeping while hatching 10km eggs around the park lake."
  },

  // ==========================================
  // FLORIDA (FL) - SOUTHEAST HUBS
  // ==========================================
  {
    id: "orlando-regional-championships",
    name: "Orlando Regional Championships 2026",
    platform: "Console / VGC",
    venue: "Orange County Convention Center (West Concourse)",
    city: "Orlando",
    state: "FL",
    baseMonth: 1, // February
    day: 13,
    start_time: "08:30",
    end_time: "20:00",
    is_free: false,
    admission_cost: 35.00,
    featured: true,
    curatorId: "florida-trainers",
    highlights: ["Championship Points", "Worlds Qualifier", "Playmats"],
    lat: 28.428,
    lng: -81.467,
    details: "Top-flight regional tournament attracting premier international trainers. Full vendor hall, side events, and live main stage finals."
  },
  {
    id: "orlando-lake-eola-pogo",
    name: "Downtown Lake Eola Swan Boat PokéWalk",
    platform: "Pokémon GO",
    venue: "Lake Eola Park Amphitheater",
    city: "Orlando",
    state: "FL",
    baseMonth: 9, // October
    day: 14,
    start_time: "15:00",
    end_time: "18:00",
    is_free: true,
    admission_cost: 0.00,
    featured: false,
    curatorId: "florida-trainers",
    highlights: ["Water Biome", "Shiny Boosted", "Lure Party"],
    lat: 28.543,
    lng: -81.373,
    details: "Scenic 1-mile walking loop around Lake Eola with 22 PokéStops constantly running active lures."
  },
  {
    id: "miami-bayfront-park-safari",
    name: "Miami Bayfront Park Tropical Safari Rally",
    platform: "Pokémon GO",
    venue: "Bayfront Park Amphitheater & Bayside",
    city: "Miami",
    state: "FL",
    baseMonth: 10, // November
    day: 21,
    start_time: "13:00",
    end_time: "17:30",
    is_free: true,
    admission_cost: 0.00,
    featured: false,
    curatorId: "florida-trainers",
    highlights: ["Corsola Regional Spawn", "Tropical Biome", "Lucky Trades"],
    lat: 25.775,
    lng: -80.186,
    details: "Prime hotspot for catching regional-exclusive Corsola and Heracross along Biscayne Bay with palm trees and ocean views."
  },

  // ==========================================
  // OHIO (OH) - MIDWEST HUBS
  // ==========================================
  {
    id: "columbus-vgc-championships",
    name: "Buckeye VGC Open Championship",
    platform: "Console / VGC",
    venue: "Greater Columbus Convention Center",
    city: "Columbus",
    state: "OH",
    baseMonth: 2, // March
    day: 14,
    start_time: "09:00",
    end_time: "18:30",
    is_free: false,
    admission_cost: 25.00,
    featured: true,
    curatorId: "elite-trainers",
    highlights: ["Championship Points", "Official Playmats"],
    lat: 39.970,
    lng: -83.001,
    details: "Midwest championship double battles for Regulation H. Over 400 competitive players battling for World Championship points."
  },
  {
    id: "cleveland-edgewater-pogo",
    name: "Lake Erie Edgewater Beach Raid Day",
    platform: "Pokémon GO",
    venue: "Edgewater Park Pier & Beach House",
    city: "Cleveland",
    state: "OH",
    baseMonth: 9, // October
    day: 18,
    start_time: "13:00",
    end_time: "16:00",
    is_free: true,
    admission_cost: 0.00,
    featured: false,
    curatorId: "elite-trainers",
    highlights: ["Shiny Boosted", "Lakefront View", "Water Biome"],
    lat: 41.488,
    lng: -81.737,
    details: "Fresh Lake Erie breezes and uninterrupted coastal spawn clusters. Great sunset views with 10 lakefront stops."
  },

  // ==========================================
  // NORTH CAROLINA (NC) - ATLANTIC HUBS
  // ==========================================
  {
    id: "charlotte-regional-championship",
    name: "Charlotte Regional Championships 2026",
    platform: "TCG",
    venue: "Charlotte Convention Center Hall C",
    city: "Charlotte",
    state: "NC",
    baseMonth: 0, // January
    day: 9,
    start_time: "08:30",
    end_time: "20:00",
    is_free: false,
    admission_cost: 35.00,
    featured: true,
    curatorId: "texas-pokemon-league",
    highlights: ["Championship Points", "Worlds Qualifier", "Cash Prize Pool"],
    lat: 35.223,
    lng: -80.846,
    details: "Record-setting East Coast regional tournament featuring competitive TCG and VGC matches broadcast live with commentary."
  },
  {
    id: "raleigh-pnc-arena-meetup",
    name: "Triangle Area Trainer Community Day",
    platform: "Pokémon GO",
    venue: "PNC Arena & Carter-Finley Grounds",
    city: "Raleigh",
    state: "NC",
    baseMonth: 9, // October
    day: 11,
    start_time: "14:00",
    end_time: "17:00",
    is_free: true,
    admission_cost: 0.00,
    featured: false,
    curatorId: "community-host",
    highlights: ["Double Catch Candy", "Shiny Boosted", "Spacious Parking"],
    lat: 35.803,
    lng: -78.721,
    details: "Open walking loops with plentiful parking, gym raid rotations, and trading tables."
  },

  // ==========================================
  // WASHINGTON (WA) - PACIFIC NORTHWEST HUBS
  // ==========================================
  {
    id: "seattle-space-needle-raid-train",
    name: "Seattle Center Space Needle Raid Hour",
    platform: "Pokémon GO",
    venue: "Seattle Center Armory & Space Needle Lawn",
    city: "Seattle",
    state: "WA",
    baseMonth: 9, // October
    day: 28,
    start_time: "18:00",
    end_time: "19:30",
    is_free: true,
    admission_cost: 0.00,
    featured: true,
    curatorId: "california-pogo",
    highlights: ["Raid Hour", "High Density PokéStops", "Shiny Boosted"],
    lat: 47.620,
    lng: -122.349,
    details: "The emerald city's top trainer meetup! Walking loop hitting the International Fountain, Museum of Pop Culture, and Space Needle gyms."
  },
  {
    id: "seattle-mox-boarding-house-tcg",
    name: "Mox Boarding House TCG Invitational",
    platform: "TCG",
    venue: "Mox Boarding House (Ballard/Seattle)",
    city: "Seattle",
    state: "WA",
    baseMonth: 10, // November
    day: 21,
    start_time: "12:00",
    end_time: "18:00",
    is_free: false,
    admission_cost: 15.00,
    featured: false,
    curatorId: "california-pogo",
    highlights: ["Exclusive Promos", "Craft Dining", "Store Credits"],
    lat: 47.666,
    lng: -122.383,
    details: "Premier tournament gaming with full restaurant service. Top players receive custom acrylic trophies and booster boxes."
  },

  // ==========================================
  // GLOBAL / IN-APP / REMOTE EVENTS
  // ==========================================
  {
    id: "pogo-mega-squads",
    name: "Pokémon GO: Mega Squads Global Launch",
    platform: "Pokémon GO",
    venue: "Global / In-App Event",
    city: "Global",
    state: "GLOBAL",
    baseMonth: 8, // September
    day: 26,
    start_time: "10:00",
    end_time: "18:00",
    is_free: true,
    admission_cost: 0.00,
    featured: true,
    curatorId: "niantic-labs",
    highlights: ["3x Catch XP", "Shiny Boosted", "Exclusive Promos"],
    details: "Specialized event featuring active Mega Evolution raid bonuses, custom Field Research pools, and boosted target shiny encounter tracking."
  },
  {
    id: "pogo-oct-community",
    name: "Pokémon GO: Seasonal Community Day",
    platform: "Pokémon GO",
    venue: "Global / Local Parks Worldwide",
    city: "Global",
    state: "GLOBAL",
    baseMonth: 9, // October
    day: 10,
    start_time: "14:00",
    end_time: "17:00",
    is_free: true,
    admission_cost: 0.00,
    featured: false,
    curatorId: "niantic-labs",
    highlights: ["Shiny Boosted", "3x Catch XP"],
    details: "Featured in-app wild spawns with signature exclusive move evolutions, 3× catch XP parameters, and event-limited special research tracking."
  },
  {
    id: "holiday-ice-fest",
    name: "Holiday Ice Festival & Delibird Delivery",
    platform: "Pokémon GO",
    venue: "Global / In-App Event",
    city: "Global",
    state: "GLOBAL",
    baseMonth: 11, // December
    day: 19,
    start_time: "10:00",
    end_time: "20:00",
    is_free: true,
    admission_cost: 0.00,
    featured: false,
    curatorId: "niantic-labs",
    highlights: ["Double Stardust", "Free Giveaways"],
    details: "Delibird will carry rare items. Complete custom field research for exclusive holiday-themed costumed Pikachu and Spheal."
  },
  {
    id: "tour-global",
    name: "Pokémon GO Tour: Sinnoh Global",
    platform: "Pokémon GO",
    venue: "Global / Worldwide In-App",
    city: "Global",
    state: "GLOBAL",
    baseMonth: 0, // January
    day: 23,
    start_time: "09:00",
    end_time: "18:00",
    is_free: true,
    admission_cost: 0.00,
    featured: true,
    curatorId: "niantic-labs",
    highlights: ["Shiny Boosted", "Exclusive Promos", "Origin Forms"],
    details: "Capture Origin Forme Dialga and Palkia with Roar of Time and Spacial Rend adventure effects worldwide."
  },
  {
    id: "pogo-fest-global",
    name: "Pokémon GO Fest: Global Finale",
    platform: "Pokémon GO",
    venue: "Global / All Territories",
    city: "Global",
    state: "GLOBAL",
    baseMonth: 6, // July
    day: 17,
    start_time: "10:00",
    end_time: "18:00",
    is_free: true,
    admission_cost: 0.00,
    featured: true,
    curatorId: "niantic-labs",
    highlights: ["Shiny Boosted", "Exclusive Promos", "Mythical Encounter"],
    details: "The biggest event of the year! Global spawns, habitat rotations, special raid pass distributions, and an exclusive Mythical Pokémon storyline."
  },
  {
    id: "pokemon-day-stream",
    name: "Global Pokémon Day Presents Showcase",
    platform: "TCG",
    venue: "Global Live Stream & Participating Stores",
    city: "Global",
    state: "GLOBAL",
    baseMonth: 1, // February
    day: 27,
    start_time: "17:00",
    end_time: "21:00",
    is_free: true,
    admission_cost: 0.00,
    featured: true,
    curatorId: "saginaw-card-guild",
    highlights: ["Free Giveaways", "Trading Zone"],
    details: "Watch the Pokemon Presents live broadcast, followed by binder trades, card grading reviews, and free booster pack giveaways."
  }
];
