"""
Agrinexa — Master District Directory & Location Intelligence
Comprehensive directory of Maharashtra districts and major agricultural districts across India.
Provides alias normalization, dataset coverage verification, and coordinate lookup.
"""

from typing import Dict, List, Optional, Any, Tuple
import requests
import math

# ============================================================================
# MAHARASHTRA DISTRICT MASTER LIST (All 36 Districts)
# ============================================================================

MAHARASHTRA_DISTRICTS: List[Dict[str, Any]] = [
    {
        "id": "ahmednagar",
        "name": "Ahmednagar",
        "official_name": "Ahilyanagar",
        "mr": "अहिल्यानगर (अहमदनगर)",
        "hi": "अहिल्यानगर (अहमदनगर)",
        "division": "Nashik",
        "state": "Maharashtra",
        "lat": 19.0952,
        "lon": 74.7496,
        "aliases": ["ahmednagar", "ahilyanagar", "nagar", "ahmadnagar"],
        "has_yield_data": True,
        "soil_type": "Medium Black Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "akola",
        "name": "Akola",
        "official_name": "Akola",
        "mr": "अकोला",
        "hi": "अकोला",
        "division": "Amravati",
        "state": "Maharashtra",
        "lat": 20.7002,
        "lon": 77.0082,
        "aliases": ["akola"],
        "has_yield_data": True,
        "soil_type": "Deep Black Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "amravati",
        "name": "Amravati",
        "official_name": "Amravati",
        "mr": "अमरावती",
        "hi": "अमरावती",
        "division": "Amravati",
        "state": "Maharashtra",
        "lat": 20.9320,
        "lon": 77.7523,
        "aliases": ["amravati", "amraoti"],
        "has_yield_data": True,
        "soil_type": "Deep Black Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "aurangabad",
        "name": "Aurangabad",
        "official_name": "Chhatrapati Sambhajinagar",
        "mr": "छत्रपती संभाजीनगर (औरंगाबाद)",
        "hi": "छत्रपति संभाजीनगर (औरंगाबाद)",
        "division": "Chhatrapati Sambhajinagar",
        "state": "Maharashtra",
        "lat": 19.8762,
        "lon": 75.3433,
        "aliases": ["aurangabad", "chhatrapati sambhajinagar", "sambhajinagar", "chhatrapati sambhaji nagar"],
        "has_yield_data": True,
        "soil_type": "Medium to Deep Black Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "beed",
        "name": "Beed",
        "official_name": "Beed",
        "mr": "बीड",
        "hi": "बीड",
        "division": "Chhatrapati Sambhajinagar",
        "state": "Maharashtra",
        "lat": 18.9891,
        "lon": 75.7601,
        "aliases": ["beed", "bhir", "bid"],
        "has_yield_data": True,
        "soil_type": "Medium Black Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "bhandara",
        "name": "Bhandara",
        "official_name": "Bhandara",
        "mr": "भंडारा",
        "hi": "भंडारा",
        "division": "Nagpur",
        "state": "Maharashtra",
        "lat": 21.1667,
        "lon": 79.6500,
        "aliases": ["bhandara"],
        "has_yield_data": True,
        "soil_type": "Red Sandy & Loamy Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "buldhana",
        "name": "Buldhana",
        "official_name": "Buldhana",
        "mr": "बुलढाणा",
        "hi": "बुलढाणा",
        "division": "Amravati",
        "state": "Maharashtra",
        "lat": 20.5292,
        "lon": 76.1842,
        "aliases": ["buldhana", "buldana"],
        "has_yield_data": True,
        "soil_type": "Deep Black Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "chandrapur",
        "name": "Chandrapur",
        "official_name": "Chandrapur",
        "mr": "चंद्रपूर",
        "hi": "चंद्रपुर",
        "division": "Nagpur",
        "state": "Maharashtra",
        "lat": 19.9615,
        "lon": 79.2961,
        "aliases": ["chandrapur", "chanda"],
        "has_yield_data": True,
        "soil_type": "Black & Red Sandy Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "dhule",
        "name": "Dhule",
        "official_name": "Dhule",
        "mr": "धुळे",
        "hi": "धुले",
        "division": "Nashik",
        "state": "Maharashtra",
        "lat": 20.9042,
        "lon": 74.7749,
        "aliases": ["dhule", "dhulia"],
        "has_yield_data": True,
        "soil_type": "Medium Black Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "gadchiroli",
        "name": "Gadchiroli",
        "official_name": "Gadchiroli",
        "mr": "गडचिरोली",
        "hi": "गडचिरोली",
        "division": "Nagpur",
        "state": "Maharashtra",
        "lat": 20.1849,
        "lon": 80.0030,
        "aliases": ["gadchiroli"],
        "has_yield_data": True,
        "soil_type": "Red Loam & Sandy Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "gondia",
        "name": "Gondia",
        "official_name": "Gondia",
        "mr": "गोंदिया",
        "hi": "गोंदिया",
        "division": "Nagpur",
        "state": "Maharashtra",
        "lat": 21.4598,
        "lon": 80.1961,
        "aliases": ["gondia", "gondiya"],
        "has_yield_data": True,
        "soil_type": "Red & Yellow Loamy Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "hingoli",
        "name": "Hingoli",
        "official_name": "Hingoli",
        "mr": "हिंगोली",
        "hi": "हिंगोली",
        "division": "Chhatrapati Sambhajinagar",
        "state": "Maharashtra",
        "lat": 19.7196,
        "lon": 77.1481,
        "aliases": ["hingoli"],
        "has_yield_data": True,
        "soil_type": "Medium to Deep Black Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "jalgaon",
        "name": "Jalgaon",
        "official_name": "Jalgaon",
        "mr": "जळगाव",
        "hi": "जलगांव",
        "division": "Nashik",
        "state": "Maharashtra",
        "lat": 21.0077,
        "lon": 75.5626,
        "aliases": ["jalgaon", "east khandesh"],
        "has_yield_data": True,
        "soil_type": "Deep Black Alluvial Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "jalna",
        "name": "Jalna",
        "official_name": "Jalna",
        "mr": "जालना",
        "hi": "जालना",
        "division": "Chhatrapati Sambhajinagar",
        "state": "Maharashtra",
        "lat": 19.8347,
        "lon": 75.8816,
        "aliases": ["jalna"],
        "has_yield_data": True,
        "soil_type": "Medium Black Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "kolhapur",
        "name": "Kolhapur",
        "official_name": "Kolhapur",
        "mr": "कोल्हापूर",
        "hi": "कोल्हापुर",
        "division": "Pune",
        "state": "Maharashtra",
        "lat": 16.7050,
        "lon": 74.2433,
        "aliases": ["kolhapur"],
        "has_yield_data": True,
        "soil_type": "Rich Red Laterite & Brown Loam",
        "has_direct_soil_data": True
    },
    {
        "id": "latur",
        "name": "Latur",
        "official_name": "Latur",
        "mr": "लातूर",
        "hi": "लातूर",
        "division": "Chhatrapati Sambhajinagar",
        "state": "Maharashtra",
        "lat": 18.4088,
        "lon": 76.5604,
        "aliases": ["latur"],
        "has_yield_data": True,
        "soil_type": "Medium Black Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "mumbai",
        "name": "Mumbai City",
        "official_name": "Mumbai City",
        "mr": "मुंबई शहर",
        "hi": "मुंबई शहर",
        "division": "Konkan",
        "state": "Maharashtra",
        "lat": 18.9220,
        "lon": 72.8347,
        "aliases": ["mumbai", "mumbai city", "bombay"],
        "has_yield_data": True,
        "soil_type": "Coastal Alluvial Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "mumbai_suburban",
        "name": "Mumbai Suburban",
        "official_name": "Mumbai Suburban",
        "mr": "मुंबई उपनगर",
        "hi": "मुंबई उपनगर",
        "division": "Konkan",
        "state": "Maharashtra",
        "lat": 19.0760,
        "lon": 72.8777,
        "aliases": ["mumbai suburban", "suburban mumbai", "bandra"],
        "has_yield_data": True,
        "soil_type": "Coastal Alluvial Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "nagpur",
        "name": "Nagpur",
        "official_name": "Nagpur",
        "mr": "नागपूर",
        "hi": "नागपुर",
        "division": "Nagpur",
        "state": "Maharashtra",
        "lat": 21.1458,
        "lon": 79.0882,
        "aliases": ["nagpur"],
        "has_yield_data": True,
        "soil_type": "Black & Red Loamy Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "nanded",
        "name": "Nanded",
        "official_name": "Nanded",
        "mr": "नांदेड",
        "hi": "नांदेड़",
        "division": "Chhatrapati Sambhajinagar",
        "state": "Maharashtra",
        "lat": 19.1383,
        "lon": 77.3210,
        "aliases": ["nanded"],
        "has_yield_data": True,
        "soil_type": "Deep Black Vertisols",
        "has_direct_soil_data": False
    },
    {
        "id": "nandurbar",
        "name": "Nandurbar",
        "official_name": "Nandurbar",
        "mr": "नंदुरबार",
        "hi": "नंदुरबार",
        "division": "Nashik",
        "state": "Maharashtra",
        "lat": 21.3684,
        "lon": 74.2415,
        "aliases": ["nandurbar"],
        "has_yield_data": True,
        "soil_type": "Medium Black & Hilly Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "nashik",
        "name": "Nashik",
        "official_name": "Nashik",
        "mr": "नाशिक",
        "hi": "नासिक",
        "division": "Nashik",
        "state": "Maharashtra",
        "lat": 19.9975,
        "lon": 73.7898,
        "aliases": ["nashik", "nasik"],
        "has_yield_data": True,
        "soil_type": "Reddish Brown to Medium Black Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "osmanabad",
        "name": "Osmanabad",
        "official_name": "Dharashiv",
        "mr": "धाराशिव (उस्मानाबाद)",
        "hi": "धाराशिव (उस्मानाबाद)",
        "division": "Chhatrapati Sambhajinagar",
        "state": "Maharashtra",
        "lat": 18.1856,
        "lon": 76.0419,
        "aliases": ["osmanabad", "dharashiv", "usmanabad"],
        "has_yield_data": True,
        "soil_type": "Medium Black Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "palghar",
        "name": "Palghar",
        "official_name": "Palghar",
        "mr": "पालघर",
        "hi": "पालघर",
        "division": "Konkan",
        "state": "Maharashtra",
        "lat": 19.6967,
        "lon": 72.7699,
        "aliases": ["palghar"],
        "has_yield_data": True,
        "soil_type": "Coastal Alluvium & Laterite",
        "has_direct_soil_data": False
    },
    {
        "id": "parbhani",
        "name": "Parbhani",
        "official_name": "Parbhani",
        "mr": "परभणी",
        "hi": "परभणी",
        "division": "Chhatrapati Sambhajinagar",
        "state": "Maharashtra",
        "lat": 19.2612,
        "lon": 76.7766,
        "aliases": ["parbhani"],
        "has_yield_data": True,
        "soil_type": "Deep Black Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "pune",
        "name": "Pune",
        "official_name": "Pune",
        "mr": "पुणे",
        "hi": "पुणे",
        "division": "Pune",
        "state": "Maharashtra",
        "lat": 18.5204,
        "lon": 73.8567,
        "aliases": ["pune", "poona"],
        "has_yield_data": True,
        "soil_type": "Medium Black to Reddish Brown Soil",
        "has_direct_soil_data": True
    },
    {
        "id": "raigad",
        "name": "Raigad",
        "official_name": "Raigad",
        "mr": "रायगड",
        "hi": "रायगढ़",
        "division": "Konkan",
        "state": "Maharashtra",
        "lat": 18.5158,
        "lon": 73.1822,
        "aliases": ["raigad", "kolaba", "alibag"],
        "has_yield_data": True,
        "soil_type": "Coastal Alluvial & Lateritic Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "ratnagiri",
        "name": "Ratnagiri",
        "official_name": "Ratnagiri",
        "mr": "रत्नागिरी",
        "hi": "रत्नागिरि",
        "division": "Konkan",
        "state": "Maharashtra",
        "lat": 16.9902,
        "lon": 73.3120,
        "aliases": ["ratnagiri"],
        "has_yield_data": True,
        "soil_type": "Lateritic Red Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "sangli",
        "name": "Sangli",
        "official_name": "Sangli",
        "mr": "सांगली",
        "hi": "सांगली",
        "division": "Pune",
        "state": "Maharashtra",
        "lat": 16.8524,
        "lon": 74.5815,
        "aliases": ["sangli"],
        "has_yield_data": True,
        "soil_type": "Deep Black Alluvial & Loamy Soil",
        "has_direct_soil_data": True
    },
    {
        "id": "satara",
        "name": "Satara",
        "official_name": "Satara",
        "mr": "सातारा",
        "hi": "सतारा",
        "division": "Pune",
        "state": "Maharashtra",
        "lat": 17.6805,
        "lon": 73.9997,
        "aliases": ["satara"],
        "has_yield_data": True,
        "soil_type": "Red Laterite & Medium Black Soil",
        "has_direct_soil_data": True
    },
    {
        "id": "sindhudurg",
        "name": "Sindhudurg",
        "official_name": "Sindhudurg",
        "mr": "सिंधुदुर्ग",
        "hi": "सिंधुदुर्ग",
        "division": "Konkan",
        "state": "Maharashtra",
        "lat": 16.1189,
        "lon": 73.6934,
        "aliases": ["sindhudurg"],
        "has_yield_data": True,
        "soil_type": "Lateritic Acidic Red Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "solapur",
        "name": "Solapur",
        "official_name": "Solapur",
        "mr": "सोलापूर",
        "hi": "सोलापुर",
        "division": "Pune",
        "state": "Maharashtra",
        "lat": 17.6599,
        "lon": 75.9064,
        "aliases": ["solapur", "sholapur"],
        "has_yield_data": True,
        "soil_type": "Deep Black Calcareous Clay Soil",
        "has_direct_soil_data": True
    },
    {
        "id": "thane",
        "name": "Thane",
        "official_name": "Thane",
        "mr": "ठाणे",
        "hi": "ठाणे",
        "division": "Konkan",
        "state": "Maharashtra",
        "lat": 19.2183,
        "lon": 72.9781,
        "aliases": ["thane", "thana"],
        "has_yield_data": True,
        "soil_type": "Coastal Alluvium & Medium Black Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "wardha",
        "name": "Wardha",
        "official_name": "Wardha",
        "mr": "वर्धा",
        "hi": "वर्धा",
        "division": "Nagpur",
        "state": "Maharashtra",
        "lat": 20.7453,
        "lon": 78.6022,
        "aliases": ["wardha"],
        "has_yield_data": True,
        "soil_type": "Deep Black Cotton Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "washim",
        "name": "Washim",
        "official_name": "Washim",
        "mr": "वाशीम",
        "hi": "वाशिम",
        "division": "Amravati",
        "state": "Maharashtra",
        "lat": 20.1084,
        "lon": 77.1350,
        "aliases": ["washim"],
        "has_yield_data": True,
        "soil_type": "Medium to Deep Black Soil",
        "has_direct_soil_data": False
    },
    {
        "id": "yavatmal",
        "name": "Yavatmal",
        "official_name": "Yavatmal",
        "mr": "यवतमाळ",
        "hi": "यवतमाल",
        "division": "Amravati",
        "state": "Maharashtra",
        "lat": 20.3888,
        "lon": 78.1204,
        "aliases": ["yavatmal", "yeotmal"],
        "has_yield_data": True,
        "soil_type": "Deep Black Cotton Soil",
        "has_direct_soil_data": False
    }
]

# ============================================================================
# MAJOR DISTRICTS ACROSS OTHER INDIAN STATES (Expanded Master List)
# ============================================================================

OTHER_INDIA_DISTRICTS: List[Dict[str, Any]] = [
    # Gujarat
    {"id": "ahmedabad", "name": "Ahmedabad", "state": "Gujarat", "lat": 23.0225, "lon": 72.5714, "has_yield_data": True},
    {"id": "surat", "name": "Surat", "state": "Gujarat", "lat": 21.1702, "lon": 72.8311, "has_yield_data": True},
    {"id": "rajkot", "name": "Rajkot", "state": "Gujarat", "lat": 22.3039, "lon": 70.8022, "has_yield_data": True},
    {"id": "vadodara", "name": "Vadodara", "state": "Gujarat", "lat": 22.3072, "lon": 73.1812, "has_yield_data": True},
    {"id": "junagadh", "name": "Junagadh", "state": "Gujarat", "lat": 21.5222, "lon": 70.4579, "has_yield_data": True},
    {"id": "bhavnagar", "name": "Bhavnagar", "state": "Gujarat", "lat": 21.7645, "lon": 72.1519, "has_yield_data": True},
    
    # Madhya Pradesh
    {"id": "indore", "name": "Indore", "state": "Madhya Pradesh", "lat": 22.7196, "lon": 75.8577, "has_yield_data": True},
    {"id": "bhopal", "name": "Bhopal", "state": "Madhya Pradesh", "lat": 23.2599, "lon": 77.4126, "has_yield_data": True},
    {"id": "ujjain", "name": "Ujjain", "state": "Madhya Pradesh", "lat": 23.1765, "lon": 75.7885, "has_yield_data": True},
    {"id": "jabalpur", "name": "Jabalpur", "state": "Madhya Pradesh", "lat": 23.1815, "lon": 79.9864, "has_yield_data": True},
    {"id": "gwalior", "name": "Gwalior", "state": "Madhya Pradesh", "lat": 26.2183, "lon": 78.1828, "has_yield_data": True},
    {"id": "dhar", "name": "Dhar", "state": "Madhya Pradesh", "lat": 22.5975, "lon": 75.2974, "has_yield_data": True},
    
    # Karnataka
    {"id": "belagavi", "name": "Belagavi", "state": "Karnataka", "lat": 15.8497, "lon": 74.4977, "has_yield_data": True, "aliases": ["belgaum"]},
    {"id": "dharwad", "name": "Dharwad", "state": "Karnataka", "lat": 15.4589, "lon": 75.0078, "has_yield_data": True},
    {"id": "vijayapura", "name": "Vijayapura", "state": "Karnataka", "lat": 16.8302, "lon": 75.7100, "has_yield_data": True, "aliases": ["bijapur"]},
    {"id": "mysuru", "name": "Mysuru", "state": "Karnataka", "lat": 12.2958, "lon": 76.6394, "has_yield_data": True, "aliases": ["mysore"]},
    {"id": "bengaluru", "name": "Bengaluru Rural", "state": "Karnataka", "lat": 12.9716, "lon": 77.5946, "has_yield_data": True, "aliases": ["bangalore"]},
    {"id": "kalaburagi", "name": "Kalaburagi", "state": "Karnataka", "lat": 17.3297, "lon": 76.8343, "has_yield_data": True, "aliases": ["gulbarga"]},
    
    # Telangana & Andhra Pradesh
    {"id": "hyderabad", "name": "Hyderabad", "state": "Telangana", "lat": 17.3850, "lon": 78.4867, "has_yield_data": True},
    {"id": "warangal", "name": "Warangal", "state": "Telangana", "lat": 17.9689, "lon": 79.5941, "has_yield_data": True},
    {"id": "nizamabad", "name": "Nizamabad", "state": "Telangana", "lat": 18.6725, "lon": 78.0941, "has_yield_data": True},
    {"id": "guntur", "name": "Guntur", "state": "Andhra Pradesh", "lat": 16.3067, "lon": 80.4365, "has_yield_data": True},
    {"id": "krishna", "name": "Krishna", "state": "Andhra Pradesh", "lat": 16.1800, "lon": 81.1300, "has_yield_data": True},
    
    # Punjab & Haryana
    {"id": "ludhiana", "name": "Ludhiana", "state": "Punjab", "lat": 30.9010, "lon": 75.8573, "has_yield_data": True},
    {"id": "amritsar", "name": "Amritsar", "state": "Punjab", "lat": 31.6340, "lon": 74.8723, "has_yield_data": True},
    {"id": "bathinda", "name": "Bathinda", "state": "Punjab", "lat": 30.2110, "lon": 74.9455, "has_yield_data": True},
    {"id": "karnal", "name": "Karnal", "state": "Haryana", "lat": 29.6857, "lon": 76.9905, "has_yield_data": True},
    {"id": "hisar", "name": "Hisar", "state": "Haryana", "lat": 29.1492, "lon": 75.7217, "has_yield_data": True},
    
    # Rajasthan & Uttar Pradesh
    {"id": "jaipur", "name": "Jaipur", "state": "Rajasthan", "lat": 26.9124, "lon": 75.7873, "has_yield_data": True},
    {"id": "kota", "name": "Kota", "state": "Rajasthan", "lat": 25.2138, "lon": 75.8648, "has_yield_data": True},
    {"id": "lucknow", "name": "Lucknow", "state": "Uttar Pradesh", "lat": 26.8467, "lon": 80.9462, "has_yield_data": True},
    {"id": "varanasi", "name": "Varanasi", "state": "Uttar Pradesh", "lat": 25.3176, "lon": 82.9739, "has_yield_data": True},
    {"id": "agra", "name": "Agra", "state": "Uttar Pradesh", "lat": 27.1767, "lon": 78.0081, "has_yield_data": True}
]

# Combined master list
ALL_DISTRICTS = MAHARASHTRA_DISTRICTS + OTHER_INDIA_DISTRICTS


# ============================================================================
# SEARCH & AUTOCOMPLETE FUNCTIONALITY
# ============================================================================

def search_districts(query: str, state: Optional[str] = None, limit: int = 10) -> List[Dict[str, Any]]:
    """
    Search districts with instant prefix & fuzzy substring matching across
    English name, Marathi, Hindi, and known historical/administrative aliases.
    Strictly prioritizes prefix matches over middle substring matches.
    """
    if not query or not query.strip():
        # Default popular districts in Maharashtra if empty
        defaults = [d for d in MAHARASHTRA_DISTRICTS if d["name"] in ["Pune", "Nashik", "Kolhapur", "Ahmednagar", "Satara", "Nagpur", "Chhatrapati Sambhajinagar", "Solapur"]]
        return defaults[:limit]

    q = query.strip().lower()

    exact_matches = []
    prefix_matches = []
    alias_prefix_matches = []
    substring_matches = []

    for d in ALL_DISTRICTS:
        if state and d["state"].lower() != state.strip().lower():
            continue

        name_lower = d["name"].lower()
        official_lower = d.get("official_name", "").lower()
        aliases = [a.lower() for a in d.get("aliases", [])]

        if name_lower == q or official_lower == q or q in aliases:
            exact_matches.append(d)
        elif name_lower.startswith(q) or official_lower.startswith(q):
            prefix_matches.append(d)
        elif any(a.startswith(q) for a in aliases):
            alias_prefix_matches.append(d)
        elif q in name_lower or q in official_lower or any(q in a for a in aliases):
            substring_matches.append(d)
        elif d.get("mr", "") and q in d.get("mr", "").lower():
            substring_matches.append(d)
        elif d.get("hi", "") and q in d.get("hi", "").lower():
            substring_matches.append(d)

    # Sort prefix matches alphabetically
    prefix_matches.sort(key=lambda x: (x["state"] != "Maharashtra", x["name"]))
    alias_prefix_matches.sort(key=lambda x: (x["state"] != "Maharashtra", x["name"]))

    # Maharashtra districts take precedence in substring matches as well
    substring_matches.sort(key=lambda x: (x["state"] != "Maharashtra", x["name"]))

    combined = exact_matches + prefix_matches + alias_prefix_matches + substring_matches
    seen_ids = set()
    deduped = []
    for item in combined:
        if item["id"] not in seen_ids:
            seen_ids.add(item["id"])
            deduped.append(item)

    return deduped[:limit]



# ============================================================================
# DISTRICT NORMALIZATION & LOOKUP
# ============================================================================

def normalize_district_name(district_name: str) -> Optional[Dict[str, Any]]:
    """
    Safely resolves any raw district string (e.g. from GPS reverse geocoding or user input)
    into a structured district object from our master list.
    """
    if not district_name:
        return None

    raw = district_name.strip().lower()
    # Strip common administrative suffixes from reverse geocoding
    for suffix in [" district", " subdistrict", " taluka", " division", " city"]:
        if raw.endswith(suffix):
            raw = raw[:-len(suffix)].strip()

    # 1. Direct match on id or name
    for d in ALL_DISTRICTS:
        if d["name"].lower() == raw or d["id"] == raw:
            return d
        if d.get("official_name", "").lower() == raw:
            return d

    # 2. Match on aliases
    for d in ALL_DISTRICTS:
        for alias in d.get("aliases", []):
            if alias.lower() == raw:
                return d

    # 3. Substring match
    for d in ALL_DISTRICTS:
        if raw in d["name"].lower() or d["name"].lower() in raw:
            return d

    return None


# ============================================================================
# REVERSE GEOCODING SERVICE (OpenStreetMap Nominatim + BigDataCloud Fallback)
# ============================================================================

def reverse_geocode_coordinates(lat: float, lon: float) -> Dict[str, Any]:
    """
    Converts GPS latitude and longitude into administrative state and district
    using OpenStreetMap Nominatim with proper User-Agent, with client-compatible
    BigDataCloud fallback.
    """
    headers = {
        "User-Agent": "AgrinexaAI-Agricultural-Platform/1.0 (contact@agrinexa.ai)"
    }

    # Primary: Nominatim OpenStreetMap
    try:
        url = "https://nominatim.openstreetmap.org/reverse"
        params = {
            "format": "json",
            "lat": lat,
            "lon": lon,
            "zoom": 10,
            "addressdetails": 1
        }
        res = requests.get(url, params=params, headers=headers, timeout=6)
        if res.status_code == 200:
            data = res.json()
            address = data.get("address", {})

            # Extract raw administrative district
            raw_district = (
                address.get("state_district") or
                address.get("district") or
                address.get("county") or
                address.get("city") or
                address.get("town")
            )
            raw_state = address.get("state", "Maharashtra")
            country = address.get("country", "India")

            matched_district = normalize_district_name(raw_district) if raw_district else None

            district_name = matched_district["name"] if matched_district else (raw_district or "Pune")
            state_name = matched_district["state"] if matched_district else raw_state

            return {
                "status": "Success",
                "district": district_name,
                "district_display": matched_district.get("official_name", district_name) if matched_district else district_name,
                "state": state_name,
                "country": country,
                "latitude": float(lat),
                "longitude": float(lon),
                "matched_master": matched_district is not None,
                "has_yield_data": matched_district.get("has_yield_data", False) if matched_district else False,
                "soil_type": matched_district.get("soil_type", "Regional Soil") if matched_district else "Regional Soil",
                "display_name": data.get("display_name", f"{district_name}, {state_name}"),
                "source": "OpenStreetMap Nominatim"
            }
    except Exception as e:
        print(f"Nominatim reverse geocoding warning: {e}")

    # Fallback: BigDataCloud Reverse Geocoding
    try:
        bdc_url = "https://api.bigdatacloud.net/data/reverse-geocode-client"
        bdc_params = {
            "latitude": lat,
            "longitude": lon,
            "localityLanguage": "en"
        }
        res2 = requests.get(bdc_url, params=bdc_params, timeout=5)
        if res2.status_code == 200:
            bdc_data = res2.json()
            raw_dist = bdc_data.get("principalSubdivision") or bdc_data.get("locality")
            raw_state = bdc_data.get("principalSubdivision") or "Maharashtra"

            matched_district = normalize_district_name(raw_dist)

            district_name = matched_district["name"] if matched_district else (raw_dist or "Pune")
            state_name = matched_district["state"] if matched_district else raw_state

            return {
                "status": "Success",
                "district": district_name,
                "district_display": district_name,
                "state": state_name,
                "country": bdc_data.get("countryName", "India"),
                "latitude": float(lat),
                "longitude": float(lon),
                "matched_master": matched_district is not None,
                "has_yield_data": matched_district.get("has_yield_data", False) if matched_district else False,
                "soil_type": matched_district.get("soil_type", "Regional Soil") if matched_district else "Regional Soil",
                "display_name": f"{district_name}, {state_name}",
                "source": "BigDataCloud Fallback"
            }
    except Exception as e:
        print(f"BigDataCloud fallback error: {e}")

    # Fallback 3: Offline Geodetic Proximity Calculation (Mathematical nearest district)
    closest, dist_km = find_closest_district(lat, lon)
    if closest:
        official_title = closest.get("official_name", closest["name"])
        state_title = closest.get("state", "Maharashtra")
        return {
            "status": "Success",
            "district": closest["name"],
            "district_display": official_title,
            "state": state_title,
            "country": "India",
            "latitude": float(lat),
            "longitude": float(lon),
            "matched_master": True,
            "has_yield_data": closest.get("has_yield_data", True),
            "soil_type": closest.get("soil_type", "Regional Soil Profile"),
            "display_name": f"{official_title}, {state_title}",
            "source": f"Offline Geodetic Proximity (~{round(dist_km, 1)} km)",
            "approximate": True
        }

    # If all resolution fails, return coordinates
    return {
        "status": "Partial",
        "district": None,
        "state": "Maharashtra",
        "latitude": float(lat),
        "longitude": float(lon),
        "message": "Coordinates retrieved. Please select your district manually."
    }


def find_closest_district(lat: float, lon: float) -> Tuple[Optional[Dict[str, Any]], float]:
    """
    Finds the geographically closest district from MAHARASHTRA_DISTRICTS
    using Haversine distance formula. Works 100% offline with zero dependencies.
    """
    closest: Optional[Dict[str, Any]] = None
    min_dist: float = float("inf")

    # Check Maharashtra master districts
    for d in MAHARASHTRA_DISTRICTS:
        d_lat = d.get("lat")
        d_lon = d.get("lon")
        if d_lat is not None and d_lon is not None:
            dlat = math.radians(d_lat - lat)
            dlon = math.radians(d_lon - lon)
            a = math.sin(dlat / 2) ** 2 + math.cos(math.radians(lat)) * math.cos(math.radians(d_lat)) * math.sin(dlon / 2) ** 2
            c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
            dist_km = 6371 * c
            if dist_km < min_dist:
                min_dist = dist_km
                closest = d

    # Also check national districts list if available
    try:
        from districts import ALL_INDIA_DISTRICTS
        for d in ALL_INDIA_DISTRICTS:
            d_lat = d.get("lat")
            d_lon = d.get("lon")
            if d_lat is not None and d_lon is not None:
                dlat = math.radians(d_lat - lat)
                dlon = math.radians(d_lon - lon)
                a = math.sin(dlat / 2) ** 2 + math.cos(math.radians(lat)) * math.cos(math.radians(d_lat)) * math.sin(dlon / 2) ** 2
                c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
                dist_km = 6371 * c
                if dist_km < min_dist:
                    min_dist = dist_km
                    closest = d
    except Exception:
        pass

    return closest, min_dist
