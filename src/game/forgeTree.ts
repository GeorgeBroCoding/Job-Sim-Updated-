export const FORGE_TREE: Record<string, string[]> = {
  "Real-World": ["Trades", "Food & Service", "Healthcare", "Tech & Business", "Education", "Surprise Me"],
  "Historical": ["Ancient Civilizations", "Medieval", "Industrial Era", "Wild West", "Wartime", "Surprise Me"],
  "Fantasy": ["Dungeon-related", "Royalty & Courts", "Wilderness & Beasts", "Arcane Study", "Underworld", "Surprise Me"],
  "Sci-Fi": ["Space Exploration", "Robotics & AI", "Post-Apocalyptic", "Cyberpunk", "Alien Diplomacy", "Surprise Me"],
};

export const FORGE_ROOTS = Object.keys(FORGE_TREE) as ForgeRoot[];
export type ForgeRoot = "Real-World" | "Historical" | "Fantasy" | "Sci-Fi";

export const FORGE_LEAVES: Record<string, string[]> = {
  "Trades": ["Plumber", "Carpenter", "Welder", "Roofer", "Surprise Me"],
  "Food & Service": ["Sommelier", "Butcher", "Food Truck Operator", "Catering Chef", "Surprise Me"],
  "Healthcare": ["Paramedic", "Veterinarian", "Radiologist", "Physical Therapist", "Surprise Me"],
  "Tech & Business": ["Data Scientist", "Product Manager", "Venture Capitalist", "Cybersecurity Analyst", "Surprise Me"],
  "Education": ["Kindergarten Teacher", "University Professor", "Debate Coach", "Museum Curator", "Surprise Me"],
  "Ancient Civilizations": ["Pyramid Architect", "Roman Centurion", "Greek Oracle", "Egyptian Scribe", "Surprise Me"],
  "Medieval": ["Castle Steward", "Traveling Merchant", "Royal Herald", "Blacksmith Apprentice", "Surprise Me"],
  "Industrial Era": ["Steam Engineer", "Factory Foreman", "Telegraph Operator", "Victorian Detective", "Surprise Me"],
  "Wild West": ["Sheriff's Deputy", "Snake Oil Salesman", "Gold Rush Prospector", "Stagecoach Driver", "Surprise Me"],
  "Wartime": ["Field Medic", "War Correspondent", "Codebreaker", "Supply Sergeant", "Surprise Me"],
  "Dungeon-related": ["Dungeon Janitor", "Goblin Accountant", "Trap Disarmer", "Monster Wrangler", "Surprise Me"],
  "Royalty & Courts": ["Royal Food Taster", "Court Jester", "King's Spy", "Protocol Officer", "Surprise Me"],
  "Wilderness & Beasts": ["Griffon Trainer", "Troll Negotiator", "Forest Ranger (Enchanted)", "Unicorn Vet", "Surprise Me"],
  "Arcane Study": ["Spell Proofreader", "Magic Item Appraiser", "Enchantment QA Tester", "Arcane Librarian", "Surprise Me"],
  "Underworld": ["Demon Lawyer", "Soul Ferry Operator", "Underworld Tax Collector", "Shadow Broker", "Surprise Me"],
  "Space Exploration": ["Planet Surveyor", "Asteroid Miner", "Galactic Cartographer", "Warp Drive Mechanic", "Surprise Me"],
  "Robotics & AI": ["Robot Therapist", "Android Rights Lawyer", "Drone Traffic Controller", "AI Ethics Officer", "Surprise Me"],
  "Post-Apocalyptic": ["Wasteland Trader", "Vault Overseer", "Scavenger Scout", "Water Purification Tech", "Surprise Me"],
  "Cyberpunk": ["Netrunner", "Corporate Fixer", "Black Market Pharmacist", "Memory Dealer", "Surprise Me"],
  "Alien Diplomacy": ["First Contact Translator", "Galactic Trade Liaison", "Xenoanthropologist", "Space Ambassador", "Surprise Me"],
};
