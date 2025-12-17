import React, { useEffect, useMemo, useState } from "react";
import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously } from "firebase/auth";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";
 
// =========================================================
// ⬇️ PASTE YOUR FIREBASE CONFIG BELOW THIS LINE ⬇️
// Copy the text INSIDE the curly braces from your Firebase Console
// =========================================================
 
const firebaseConfig = {
  apiKey: "AIzaSyBw2fOQVdbO-908bJaUgBsQJ_ZcqH_ULts",
  authDomain: "vitalcheck-portal.firebaseapp.com",
  projectId: "vitalcheck-portal",
  storageBucket: "vitalcheck-portal.firebasestorage.app",
  messagingSenderId: "883884949846",
  appId: "1:883884949846:web:65185d2764c4a86c6c96f7"
};
 
// =========================================================
// ⬆️ END OF CONFIG SECTION ⬆️
// =========================================================
 
const appId = 'adelphi-portal';
 
// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
 
// --------------------- CONSTANTS ---------------------
 
const SERVICES = [
  {
    id: "bundle_titers",
    name: "Hep B + MMRV Immunity Titers (4-panel bundle)",
    price: 50,
    description: "Includes Hepatitis B surface antibody, Measles IgG, Mumps IgG, Rubella IgG, and Varicella IgG titers."
  },
  {
    id: "tb_test",
    name: "TB Blood Test (QuantiFERON or T-Spot)",
    price: 70,
    description: "Includes the TB IGRA (QuantiFERON or T-Spot), physician ordering, and electronic reporting."
  },
  {
    id: "drug_screen",
    name: "10-Panel Drug Test",
    price: 59,
    description: "Includes fentanyl & oxycodone screening."
  }
];
 
// --- ZIP CODE DATABASE ---
const ZIP_DATA = {
  "11530": { lat: 40.726, lng: -73.634 },
  "10025": { lat: 40.798, lng: -73.968 },
  "10001": { lat: 40.750, lng: -73.996 },
  "11001": { lat: 40.723, lng: -73.705 },
  "11501": { lat: 40.749, lng: -73.641 },
  "11553": { lat: 40.700, lng: -73.593 },
  "11570": { lat: 40.658, lng: -73.642 },
  "11791": { lat: 40.816, lng: -73.502 },
  "11743": { lat: 40.871, lng: -73.414 },
  "11714": { lat: 40.741, lng: -73.486 },
  "11102": { lat: 40.772, lng: -73.924 },
  "11354": { lat: 40.768, lng: -73.832 },
  "11201": { lat: 40.696, lng: -73.991 },
  "10461": { lat: 40.846, lng: -73.842 },
  "10314": { lat: 40.604, lng: -74.150 },
  "07012": { lat: 40.860, lng: -74.167 },
  "06905": { lat: 41.077, lng: -73.535 },
  "19115": { lat: 40.096, lng: -75.038 },
  "07747": { lat: 40.413, lng: -74.229 },
};
 
const ZIP_PREFIXES = {
  "060": { lat: 41.8, lng: -72.7 }, "061": { lat: 41.76, lng: -72.67 }, "062": { lat: 41.7, lng: -72.1 },
  "063": { lat: 41.4, lng: -72.1 }, "064": { lat: 41.4, lng: -72.8 }, "065": { lat: 41.3, lng: -72.9 },
  "066": { lat: 41.2, lng: -73.2 }, "067": { lat: 41.5, lng: -73.0 }, "068": { lat: 41.1, lng: -73.4 },
  "069": { lat: 41.0, lng: -73.5 }, "070": { lat: 40.8, lng: -74.2 }, "071": { lat: 40.7, lng: -74.2 },
  "072": { lat: 40.6, lng: -74.2 }, "073": { lat: 40.7, lng: -74.0 }, "074": { lat: 41.0, lng: -74.2 },
  "075": { lat: 40.9, lng: -74.1 }, "076": { lat: 40.9, lng: -74.0 }, "077": { lat: 40.3, lng: -74.1 },
  "078": { lat: 40.9, lng: -74.7 }, "079": { lat: 40.7, lng: -74.5 }, "080": { lat: 39.8, lng: -75.0 },
  "081": { lat: 39.9, lng: -75.1 }, "082": { lat: 39.3, lng: -74.6 }, "083": { lat: 39.5, lng: -75.0 },
  "084": { lat: 39.3, lng: -74.4 }, "085": { lat: 40.3, lng: -74.6 }, "086": { lat: 40.2, lng: -74.7 },
  "087": { lat: 40.0, lng: -74.2 }, "088": { lat: 40.5, lng: -74.4 }, "089": { lat: 40.5, lng: -74.5 },
  "100": { lat: 40.75, lng: -73.98 }, "101": { lat: 40.76, lng: -73.97 }, "102": { lat: 40.71, lng: -74.01 },
  "103": { lat: 40.60, lng: -74.15 }, "104": { lat: 40.85, lng: -73.86 }, "105": { lat: 41.1, lng: -73.8 },
  "106": { lat: 41.0, lng: -73.7 }, "107": { lat: 40.9, lng: -73.8 }, "108": { lat: 40.9, lng: -73.7 },
  "109": { lat: 41.1, lng: -74.0 }, "110": { lat: 40.7, lng: -73.7 }, "111": { lat: 40.7, lng: -73.9 },
  "112": { lat: 40.6, lng: -73.9 }, "113": { lat: 40.7, lng: -73.8 }, "114": { lat: 40.6, lng: -73.8 },
  "115": { lat: 40.7, lng: -73.6 }, "116": { lat: 40.5, lng: -73.8 }, "117": { lat: 40.8, lng: -73.2 },
  "118": { lat: 40.7, lng: -73.5 }, "119": { lat: 40.9, lng: -72.6 }, "120": { lat: 42.6, lng: -73.8 },
  "121": { lat: 42.6, lng: -73.7 }, "122": { lat: 42.6, lng: -73.8 }, "123": { lat: 42.8, lng: -73.9 },
  "124": { lat: 42.0, lng: -74.0 }, "125": { lat: 41.7, lng: -73.9 }, "126": { lat: 41.7, lng: -73.9 },
  "142": { lat: 42.8, lng: -78.8 }
};
 
const LOCATIONS_DB = [
  { id: "ct-hartford", name: "Quest Diagnostics - Hartford", address: "100 Retreat Ave, Ste 103, Hartford, CT 06106", phone: "860-522-1281", hours: "M-F 6:30 am-4:00 pm | Sat 7:00 am-11:00 am", zip: "06106", lat: 41.754, lng: -72.678, walkIn: true },
  { id: "ct-stamford", name: "Quest Diagnostics - Stamford", address: "1250 Summer St, Ste 203, Stamford, CT 06905", phone: "203-212-5824", hours: "M-F 6:00 am-5:00 pm | Sat 7:00 am-12:00 pm", zip: "06905", lat: 41.061, lng: -73.541, walkIn: true },
  { id: "ct-norwalk", name: "Quest Diagnostics - Norwalk", address: "148 East Ave, Norwalk, CT 06851", phone: "475-208-6952", hours: "M-F 7:00 am-4:00 pm", zip: "06851", lat: 41.115, lng: -73.407, walkIn: true },
  { id: "ct-danbury", name: "Quest Diagnostics - Danbury", address: "79 Sand Pit Rd, Ste 102, Danbury, CT 06810", phone: "203-790-8388", hours: "M-F 7:00 am-4:00 pm | Sat 7:00 am-11:00 am", zip: "06810", lat: 41.408, lng: -73.436, walkIn: true },
  { id: "ct-bridgeport", name: "Quest Diagnostics - Bridgeport", address: "4699 Main St, Bridgeport, CT 06606", phone: "203-372-9211", hours: "M-F 6:30 am-3:30 pm | Sat 6:30 am-11:30 am", zip: "06606", lat: 41.222, lng: -73.204, walkIn: true },
  { id: "ct-waterbury", name: "Quest Diagnostics - Waterbury", address: "1389 W Main St, Waterbury, CT 06708", phone: "203-757-9311", hours: "M-F 6:30 am-3:30 pm | Sat 7:00 am-11:00 am", zip: "06708", lat: 41.552, lng: -73.059, walkIn: true },
  { id: "ct-mystic", name: "Quest Diagnostics - Mystic", address: "23 Clara Dr, Mystic, CT 06355", phone: "860-572-8918", hours: "M-F 7:00 am-3:00 pm", zip: "06355", lat: 41.365, lng: -71.956, walkIn: true },
  { id: "ct-branford", name: "Quest Diagnostics - Branford", address: "1075 W Main St, Branford, CT 06405", phone: "475-321-7620", hours: "M-F 7:00 am-4:00 pm", zip: "06405", lat: 41.273, lng: -72.830, walkIn: true },
  { id: "ct-cheshire", name: "Quest Diagnostics - Cheshire", address: "280 S Main St, Cheshire, CT 06410", phone: "Check online", hours: "M-F 7:00 am-4:00 pm", zip: "06410", lat: 41.498, lng: -72.902, walkIn: true },
  { id: "ct-hamden", name: "Quest Diagnostics - Hamden", address: "3000 Dixwell Ave, Hamden, CT 06518", phone: "203-497-3157", hours: "Sat 6:30 am-11:00 am", zip: "06518", lat: 41.383, lng: -72.900, walkIn: true },
  { id: "ct-meriden", name: "Quest Diagnostics - Meriden", address: "816 Broad St, Meriden, CT 06450", phone: "203-427-9079", hours: "M-F 6:00 am-5:00 pm", zip: "06450", lat: 41.540, lng: -72.787, walkIn: true },
  { id: "ct-shelton", name: "Quest Diagnostics - Shelton", address: "515 Bridgeport Ave, Shelton, CT 06484", phone: "475-269-0338", hours: "M-F 6:00 am-5:00 pm", zip: "06484", lat: 41.289, lng: -73.112, walkIn: true },
  { id: "ct-southington-1", name: "Quest Diagnostics - Southington (Exec)", address: "99 Executive Blvd, Southington, CT 06489", phone: "Check online", hours: "M-F 6:00 am-5:00 pm", zip: "06489", lat: 41.600, lng: -72.880, walkIn: true },
  { id: "ct-southington-2", name: "Quest Diagnostics - Southington (Queen)", address: "365 Queen St, Southington, CT 06489", phone: "860-736-3632", hours: "M-F 7-12, 1-4", zip: "06489", lat: 41.627, lng: -72.872, walkIn: true },
  { id: "ct-stratford", name: "Quest Diagnostics - Stratford", address: "555 Lordship Blvd, Stratford, CT 06615", phone: "203-290-3145", hours: "M-F 7:00 am-2:00 pm", zip: "06615", lat: 41.168, lng: -73.150, walkIn: true },
  { id: "ct-wallingford", name: "Quest Diagnostics - Wallingford", address: "930 N Colony Rd, Wallingford, CT 06492", phone: "203-439-4116", hours: "M-F 6:30 am-5:00 pm", zip: "06492", lat: 41.484, lng: -72.807, walkIn: true },
  { id: "nj-clifton", name: "Quest Diagnostics - Clifton", address: "852 Route 3, Clifton, NJ 07012", phone: "973-778-5165", hours: "M-F 7-3:30; Sat 7-11", zip: "07012", lat: 40.838, lng: -74.153, walkIn: true },
  { id: "nj-hackensack", name: "Quest Diagnostics - Hackensack", address: "385 Prospect Ave, Hackensack, NJ 07601", phone: "201-487-4800", hours: "M-F 7-3; Sat 8-12", zip: "07601", lat: 40.892, lng: -74.045, walkIn: true },
  { id: "nj-englewood", name: "Quest Diagnostics - Englewood", address: "25 Rockwood Pl, Englewood, NJ 07631", phone: "201-503-1465", hours: "M-F 7-3", zip: "07631", lat: 40.879, lng: -73.983, walkIn: true },
  { id: "nj-teaneck", name: "Quest Diagnostics - Teaneck", address: "179 Cedar Ln, Teaneck, NJ 07666", phone: "201-836-0158", hours: "M-F 7:30-4 | Sat 7:30-11:30", zip: "07666", lat: 40.886, lng: -74.012, walkIn: true },
  { id: "nj-westny", name: "Quest Diagnostics - West New York", address: "4914 Kennedy Blvd, West New York, NJ 07093", phone: "201-867-6640", hours: "M-F 7-3 | Sat 7-11", zip: "07093", lat: 40.783, lng: -74.022, walkIn: true },
  { id: "nj-paramus", name: "Quest Diagnostics - Paramus", address: "37 W Century Rd, Paramus, NJ 07652", phone: "201-262-1133", hours: "M-F 6:30-3 | Sat 7-11", zip: "07652", lat: 40.930, lng: -74.073, walkIn: true },
  { id: "nj-edison", name: "Quest Diagnostics - Edison", address: "1199 Amboy Ave, Edison, NJ 08837", phone: "732-494-6380", hours: "M-F 7-3 | Sat 7-12", zip: "08837", lat: 40.534, lng: -74.347, walkIn: true },
  { id: "nj-freehold", name: "Quest Diagnostics - Freehold", address: "260 Mounts Corner Dr, Freehold, NJ 07728", phone: "732-431-1730", hours: "M-F 6-3 | Sat 7-11", zip: "07728", lat: 40.242, lng: -74.305, walkIn: true },
  { id: "nj-tomsriver", name: "Quest Diagnostics - Toms River", address: "1256 Indian Head Rd, Toms River, NJ 08755", phone: "732-240-0559", hours: "M-F 6-2 | Sat 7-11", zip: "08755", lat: 39.991, lng: -74.216, walkIn: true },
  { id: "nj-voorhees", name: "Quest Diagnostics - Voorhees", address: "1000 Haddonfield-Berlin Rd, Voorhees, NJ 08043", phone: "856-435-1833", hours: "M-F 6:30-3 | Sat 7-11", zip: "08043", lat: 39.849, lng: -74.981, walkIn: true },
  { id: "nj-riogrande", name: "Quest Diagnostics - Rio Grande", address: "3151 Route 9 South, Rio Grande, NJ 08242", phone: "609-886-2488", hours: "M-F 6-2 | Sat 7-11", zip: "08242", lat: 39.019, lng: -74.876, walkIn: true },
  { id: "nj-brick", name: "Quest Diagnostics - Brick", address: "101 Prosper Way, Brick, NJ 08723", phone: "848-241-5427", hours: "M-F 6:30-2:30 | Sat 7-11", zip: "08723", lat: 40.063, lng: -74.144, walkIn: true },
  { id: "nj-hamilton", name: "Quest Diagnostics - Hamilton", address: "1225 Whitehorse Mercerville, Hamilton, NJ 08619", phone: "609-581-7767", hours: "M-F 6-2:30 | Sat 8-12", zip: "08619", lat: 40.209, lng: -74.691, walkIn: true },
  { id: "nj-princeton", name: "Quest Diagnostics - Princeton", address: "601 Ewing St, Princeton, NJ 08540", phone: "609-688-9168", hours: "Sat 8-12", zip: "08540", lat: 40.370, lng: -74.659, walkIn: true },
  { id: "nj-montclair", name: "Quest Diagnostics - Montclair", address: "49 Claremont Ave, Montclair, NJ 07042", phone: "973-744-5500", hours: "M-F 7:00 am-3:30 pm", zip: "07042", lat: 40.813, lng: -74.207, walkIn: true },
  { id: "nj-bernardsville", name: "Quest Diagnostics - Bernardsville", address: "1 Anderson Hill Rd, Bernardsville, NJ 07924", phone: "908-766-1220", hours: "M-F 7:00 am-3:00 pm", zip: "07924", lat: 40.719, lng: -74.569, walkIn: true },
  { id: "nj-butler", name: "Quest Diagnostics - Butler", address: "1395 Route 23S, Butler, NJ 07405", phone: "973-838-3462", hours: "M-F 6:30 am-2:00 pm", zip: "07405", lat: 40.995, lng: -74.351, walkIn: true },
  { id: "nj-denville", name: "Quest Diagnostics - Denville", address: "276 E Main St, Denville, NJ 07834", phone: "973-627-4375", hours: "M-F 6:30 am-2:30 pm", zip: "07834", lat: 40.883, lng: -74.478, walkIn: true },
  { id: "nj-eastbrunswick", name: "Quest Diagnostics - East Brunswick", address: "1020 Route 18, East Brunswick, NJ 08816", phone: "732-967-1920", hours: "M-F 7:00 am-4:00 pm", zip: "08816", lat: 40.417, lng: -74.370, walkIn: true },
  { id: "nj-flemington", name: "Quest Diagnostics - Flemington", address: "3 Walter E Foran Blvd, Flemington, NJ 08822", phone: "908-806-0005", hours: "M-F 7:00 am-3:00 pm", zip: "08822", lat: 40.521, lng: -74.856, walkIn: true },
  { id: "nj-forkedriver", name: "Quest Diagnostics - Forked River", address: "800 Lacey Rd, Forked River, NJ 08731", phone: "609-242-4040", hours: "M-F 6:30 am-2:00 pm", zip: "08731", lat: 39.860, lng: -74.206, walkIn: true },
  { id: "nj-hackettstown", name: "Quest Diagnostics - Hackettstown", address: "78 Main St, Hackettstown, NJ 07840", phone: "908-850-5629", hours: "M-F 6:30 am-3:00 pm", zip: "07840", lat: 40.855, lng: -74.833, walkIn: true },
  { id: "nj-hazlet", name: "Quest Diagnostics - Hazlet", address: "3052 State Route 35, Hazlet, NJ 07730", phone: "732-335-8035", hours: "M-F 7:00 am-3:00 pm", zip: "07730", lat: 40.418, lng: -74.181, walkIn: true },
  { id: "nj-hillsborough", name: "Quest Diagnostics - Hillsborough", address: "649 Rte 206, Hillsborough, NJ 08844", phone: "Check online", hours: "M-F 7-11:30", zip: "08844", lat: 40.486, lng: -74.652, walkIn: true },
  { id: "nj-jamesburg", name: "Quest Diagnostics - Jamesburg", address: "333 Forsgate Dr, Jamesburg, NJ 08831", phone: "732-656-9651", hours: "Sat 8:00 am-12:00 pm", zip: "08831", lat: 40.345, lng: -74.448, walkIn: true },
  { id: "nj-lawrenceville", name: "Quest Diagnostics - Lawrenceville", address: "168 Franklin Corner Rd, Lawrenceville, NJ 08648", phone: "609-637-0300", hours: "Call for hours", zip: "08648", lat: 40.276, lng: -74.709, walkIn: true },
  { id: "nj-livingston", name: "Quest Diagnostics - Livingston", address: "280 Eisenhower Pkwy, Livingston, NJ 07039", phone: "973-422-0371", hours: "Sat 7:30 am-12:00 pm", zip: "07039", lat: 40.798, lng: -74.340, walkIn: true },
  { id: "nj-manahawkin", name: "Quest Diagnostics - Manahawkin", address: "100 Mckinley Ave, Manahawkin, NJ 08050", phone: "Check online", hours: "M-F 7:00 am-2:30 pm", zip: "08050", lat: 39.697, lng: -74.254, walkIn: true },
  { id: "nj-manalapan", name: "Quest Diagnostics - Manalapan", address: "50 Franklin Ln, Manalapan, NJ 07726", phone: "732-536-3245", hours: "M-F 7:00 am-3:00 pm", zip: "07726", lat: 40.312, lng: -74.302, walkIn: true },
  { id: "nj-neptune", name: "Quest Diagnostics - Neptune", address: "1809 Corlies Ave, Neptune, NJ 07753", phone: "732-774-2582", hours: "M-F 7:00 am-2:30 pm", zip: "07753", lat: 40.208, lng: -74.034, walkIn: true },
  { id: "nj-newton", name: "Quest Diagnostics - Newton", address: "125 Newton Sparta Rd, Newton, NJ 07860", phone: "973-383-3907", hours: "M-F 6:30 am-2:00 pm", zip: "07860", lat: 41.041, lng: -74.721, walkIn: true },
  { id: "nj-plainsboro", name: "Quest Diagnostics - Plainsboro", address: "3 Liberty St, Plainsboro, NJ 08536", phone: "609-897-1222", hours: "M-F 7:00 am-2:30 pm", zip: "08536", lat: 40.335, lng: -74.592, walkIn: true },
  { id: "nj-ramsey", name: "Quest Diagnostics - Ramsey", address: "500 N Franklin Tpke, Ramsey, NJ 07446", phone: "201-934-8514", hours: "Sat 8:00 am-12:00 pm", zip: "07446", lat: 41.074, lng: -74.136, walkIn: true },
  { id: "nj-redbank", name: "Quest Diagnostics - Red Bank", address: "240 Maple Ave, Red Bank, NJ 07701", phone: "732-530-3787", hours: "M-F 6:30 am-3:00 pm", zip: "07701", lat: 40.343, lng: -74.067, walkIn: true },
  { id: "nj-roselle", name: "Quest Diagnostics - Roselle", address: "711 E 1st Ave, Roselle, NJ 07203", phone: "908-245-1382", hours: "Sat 8:00 am-12:00 pm", zip: "07203", lat: 40.662, lng: -74.244, walkIn: true },
  { id: "nj-somerset", name: "Quest Diagnostics - Somerset", address: "49 Veronica Ave, Somerset, NJ 08873", phone: "732-873-3277", hours: "Sat 7:30 am-12:00 pm", zip: "08873", lat: 40.478, lng: -74.500, walkIn: true },
  { id: "nj-southplainfield", name: "Quest Diagnostics - South Plainfield", address: "904 Oak Tree Ave, South Plainfield, NJ 07080", phone: "908-822-1602", hours: "Sat 7:30 am-12:00 pm", zip: "07080", lat: 40.577, lng: -74.388, walkIn: true },
  { id: "nj-union", name: "Quest Diagnostics - Union", address: "1896 Morris Ave, Union, NJ 07083", phone: "908-964-8899", hours: "M-F 7:30 am-3:30 pm", zip: "07083", lat: 40.695, lng: -74.265, walkIn: true },
  { id: "nj-wayne", name: "Quest Diagnostics - Wayne", address: "468 Parish Dr, Wayne, NJ 07470", phone: "201-669-7100", hours: "Sat 7:30 am-12:00 pm", zip: "07470", lat: 40.916, lng: -74.244, walkIn: true },
  { id: "nj-westfield", name: "Quest Diagnostics - Westfield", address: "189 Elm St, Westfield, NJ 07090", phone: "908-232-1295", hours: "M-F 7-12, 1-3", zip: "07090", lat: 40.653, lng: -74.350, walkIn: true },
  { id: "nj-westwood", name: "Quest Diagnostics - Westwood", address: "261 Old Hook Rd, Westwood, NJ 07675", phone: "201-664-2525", hours: "M-F 7:30 am-3:30 pm", zip: "07675", lat: 40.983, lng: -74.013, walkIn: true },
  { id: "ny-gardcity", name: "Quest Diagnostics - Garden City", address: "520 Franklin Ave, Garden City, NY 11530", phone: "516-677-7706", hours: "M-F 6:30-3 | Sat 7-12", zip: "11530", lat: 40.725, lng: -73.635, walkIn: true },
  { id: "ny-mineola", name: "Quest Diagnostics - Mineola", address: "212 Station Plz N, Mineola, NY 11501", phone: "516-677-7712", hours: "M-F 7-3 | Sat 7-12", zip: "11501", lat: 40.741, lng: -73.641, walkIn: true },
  { id: "ny-uniondale", name: "Quest Diagnostics - Uniondale", address: "1350 Jerusalem Ave, Uniondale, NY 11553", phone: "516-555-0199", hours: "M-F 7-5 | Sat 8-12", zip: "11553", lat: 40.702, lng: -73.593, walkIn: true },
  { id: "pa-bustleton", name: "Quest Diagnostics - Bustleton", address: "9808 Bustleton Ave, Philadelphia, PA 19115", phone: "Check online", hours: "M-Th 7:30-4", zip: "19115", lat: 40.096, lng: -75.038, walkIn: true },
  { id: "pa-levittown", name: "Quest Diagnostics - Levittown", address: "153 Levittown Pkwy, Levittown, PA 19055", phone: "215-316-9489", hours: "M-F 7-3:30", zip: "19055", lat: 40.143, lng: -74.819, walkIn: true }
];
 
function getDistanceFromLatLonInMiles(lat1, lon1, lat2, lon2) {
  const R = 3959; 
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1); 
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon/2) * Math.sin(dLon/2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  const d = R * c; 
  return d;
}
 
function deg2rad(deg) {
  return deg * (Math.PI/180)
}
 
function BrandLogo({ className }) {
  const [error, setError] = useState(false);
  const src = https://www.adelphi.edu/wp-content/themes/adelphi/img/logo-brown.png; 
  if (error) {
    return (
      <div className={`flex items-center justify-center font-serif font-bold text-[#4e2a1e] tracking-tight border-2 border-[#4e2a1e] px-2 py-1 rounded ${className}`} style={{ minWidth: '160px' }}>
        <span className="text-xl">ADELPHI</span>
        <span className="ml-2 text-sm text-[#ffb700] uppercase tracking-widest">UNIVERSITY</span>
      </div>
    );
  }
  return <img src={src} alt="Adelphi University" className={className} onError={() => setError(true)} />;
}
 
function LocationCard({ loc, selected, onSelect }) {
  return (
    <button
      onClick={() => onSelect(loc)}
      type="button"
      className={`w-full rounded-2xl border p-4 text-left transition focus:outline-none focus:ring-2 focus:ring-[#ffb700] ${
        selected?.id === loc.id
          ? "border-[#4e2a1e] ring-1 ring-[#4e2a1e] bg-[#fffbf0]"
          : "hover:shadow hover:border-gray-300 bg-white"
      }`}
      aria-pressed={selected?.id === loc.id}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-gray-900">{loc.name}</h3>
            {loc.walkIn && (
              <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-semibold text-green-800">
                Walk-ins Accepted
              </span>
            )}
            {loc.miles !== undefined && (
              <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">
                {loc.miles.toFixed(1)} mi
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-gray-700">{loc.address}</p>
          <p className="text-sm text-gray-500">{loc.phone}</p>
        </div>
      </div>
      <div className="mt-2 text-xs text-gray-600 border-t pt-2">
        <span className="font-medium">Hours:</span> {loc.hours}
      </div>
    </button>
  );
}
 
function PaymentMethodSelection({ total, email, onConfirm, isSubmitting }) {
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [paymentHandle, setPaymentHandle] = useState("");
 
  useEffect(() => {
    if (email) setPaymentHandle(email);
  }, [email]);
 
  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedMethod && paymentHandle) {
      onConfirm({ method: selectedMethod, handle: paymentHandle });
    }
  };
 
  return (
    <div className="rounded-2xl border border-[#4e2a1e] bg-white shadow-sm overflow-hidden">
      <div className="bg-[#fffbf0] p-6 border-b border-[#4e2a1e]/10">
        <h3 className="text-xl font-bold text-[#4e2a1e] flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#4e2a1e] text-white text-sm">2</span>
          Payment Preference
        </h3>
        <p className="mt-2 text-gray-800">
          Total Due: <span className="font-bold text-xl">${total}</span>
        </p>
      </div>
 
      <div className="p-6">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 text-center mb-4">How would you like to pay?</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button 
                type="button"
                onClick={() => setSelectedMethod('venmo')}
                className={`flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all ${
                  selectedMethod === 'venmo' ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200' : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                }`}
              >
                <span className="font-bold text-gray-800 text-lg">Venmo</span>
              </button>
              <button 
                type="button"
                onClick={() => setSelectedMethod('zelle')}
                className={`flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all ${
                  selectedMethod === 'zelle' ? 'border-purple-500 bg-purple-50 ring-2 ring-purple-200' : 'border-gray-200 hover:border-purple-300 hover:bg-gray-50'
                }`}
              >
                <span className="font-bold text-gray-800 text-lg">Zelle</span>
              </button>
              <button 
                type="button"
                onClick={() => setSelectedMethod('apple_pay')}
                className={`flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all ${
                  selectedMethod === 'apple_pay' ? 'border-gray-800 bg-gray-50 ring-2 ring-gray-300' : 'border-gray-200 hover:border-gray-600 hover:bg-gray-50'
                }`}
              >
                <span className="font-bold text-gray-800 text-lg">Apple Pay</span>
              </button>
            </div>
          </div>
 
          {selectedMethod && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-4">
              <div className="p-5 bg-gray-50 rounded-xl border border-gray-200">
                <label htmlFor="paymentHandle" className="block text-sm font-bold text-gray-700 mb-2">
                  Where should we send the {selectedMethod === 'apple_pay' ? 'Apple Pay' : selectedMethod === 'venmo' ? 'Venmo' : 'Zelle'} request?
                </label>
                <input
                  id="paymentHandle"
                  type="text"
                  value={paymentHandle}
                  onChange={(e) => setPaymentHandle(e.target.value)}
                  placeholder="Enter email or mobile number"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-[#ffb700] focus:ring-[#ffb700]"
                />
                <p className="mt-2 text-xs text-gray-500">
                  Please confirm the email or phone number associated with your {selectedMethod === 'apple_pay' ? 'Apple Pay' : selectedMethod === 'venmo' ? 'Venmo' : 'Zelle'} account.
                </p>
              </div>
 
              <div className="p-4 bg-[#fffbf0] rounded-xl border border-[#4e2a1e]/10 text-center">
                <p className="text-gray-800 text-sm">
                  We will send a payment invoice to: <br/>
                  <span className="font-bold text-[#4e2a1e] text-lg break-all">{paymentHandle || '...'}</span>
                </p>
              </div>
 
              <button
                type="submit"
                disabled={isSubmitting || !paymentHandle}
                className="w-full rounded-xl bg-[#4e2a1e] py-3.5 text-white font-bold shadow-md hover:bg-[#3a1f16] transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Submitting Order..." : "Submit Order"}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
 
export default function AdelphiServicesPortal() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dob, setDob] = useState("");
  const [email, setEmail] = useState("");
  const [zip, setZip] = useState("11530"); 
  
  const [selectedServices, setSelectedServices] = useState([]);
  const [sortedLocations, setSortedLocations] = useState([]);
  const [selectedLoc, setSelectedLoc] = useState(null);
  const [sent, setSent] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
 
  const maxDate = useMemo(() => {
    const today = new Date();
    const d = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
    return d.toISOString().split('T')[0];
  }, []);
 
  const isAdelphiEmail = useMemo(() => {
    if (!email) return true; 
    return /@(?:mail\.)?adelphi\.edu$/i.test(email);
  }, [email]);
 
  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (err) {
        console.error("Auth initialization error:", err);
      }
    };
    initAuth();
  }, []);
 
  useEffect(() => {
    let targetLat, targetLng;
    let zipCoords = ZIP_DATA[zip];
    
    if (!zipCoords) {
        const locMatch = LOCATIONS_DB.find(l => l.zip === zip); 
        if (locMatch) {
            zipCoords = { lat: locMatch.lat, lng: locMatch.lng };
        }
    }
 
    if (zipCoords) {
      targetLat = zipCoords.lat;
      targetLng = zipCoords.lng;
    } else {
      const prefix = zip.substring(0, 3);
      if (ZIP_PREFIXES[prefix]) {
          targetLat = ZIP_PREFIXES[prefix].lat;
          targetLng = ZIP_PREFIXES[prefix].lng;
      } else {
          targetLat = 40.726;
          targetLng = -73.634;
      }
    }
 
    const locationsWithDist = LOCATIONS_DB.map(loc => {
      const dist = getDistanceFromLatLonInMiles(targetLat, targetLng, loc.lat, loc.lng);
      return { ...loc, miles: dist };
    });
 
    locationsWithDist.sort((a, b) => a.miles - b.miles);
    const top10 = locationsWithDist.slice(0, 10);
    setSortedLocations(top10);
    
    if (!selectedLoc || !top10.find(l => l.id === selectedLoc.id)) {
        setSelectedLoc(top10[0]);
    }
 
  }, [zip]);
 
  const totalDue = useMemo(() => {
    return selectedServices.reduce((sum, serviceId) => {
      const s = SERVICES.find(svc => svc.id === serviceId);
      return sum + (s ? s.price : 0);
    }, 0);
  }, [selectedServices]);
 
  const canSubmit = useMemo(() => {
    const emailValid = /@(?:mail\.)?adelphi\.edu$/i.test(email);
    const basic = firstName && lastName && dob && emailValid && selectedLoc;
    const servicesSelected = selectedServices.length > 0;
    return Boolean(basic && servicesSelected);
  }, [firstName, lastName, dob, email, selectedLoc, selectedServices]);
 
  function handleServiceToggle(id) {
    if (selectedServices.includes(id)) {
      setSelectedServices(prev => prev.filter(item => item !== id));
    } else {
      setSelectedServices(prev => [...prev, id]);
    }
  }
 
  function onSearch(e) {
    setZip(e.target.value.trim());
  }
 
  function onSubmitFirstStep(e) {
    e.preventDefault();
    if (!canSubmit) return;
    setSent(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
 
  const handlePaymentConfirm = async (paymentData) => {
    if (!auth.currentUser) {
        try {
            await signInAnonymously(auth);
        } catch (e) {
            console.error("Auth failed", e);
            setError("Could not sign in. Please try again.");
            return;
        }
    }
 
    setIsSubmitting(true);
    setError(null);
 
    try {
      const orderData = {
        firstName,
        lastName,
        dob,
        email, 
        zip,
        selectedServices,
        locationId: selectedLoc?.id,
        amount: totalDue,
        paymentMethodPreference: paymentData.method,
        paymentInvoiceContact: paymentData.handle,
        status: "payment_method_selected", 
        createdAt: serverTimestamp(),
        deviceUserAgent: navigator.userAgent
      };
 
      const collectionRef = collection(db, 'artifacts', appId, 'public', 'data', 'adelphi_orders');
      await addDoc(collectionRef, orderData);
      
      setConfirmed(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error("Error saving order:", err);
      setError("There was a problem saving your order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };
 
  if (confirmed) {
    return (
      <div className="min-h-screen bg-[#f8f5f2] flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-2xl border border-green-600 bg-green-50 p-8 shadow-lg text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600">
            <svg xmlns=http://www.w3.org/2000/svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-10 h-10">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-green-800 mb-3">Request Received!</h3>
          <p className="text-green-700 mb-8 leading-relaxed">
            Thank you, <span className="font-semibold">{firstName}</span>. We have received your request.
          </p>
          
          <div className="text-left rounded-xl bg-white p-6 border border-green-200 shadow-sm">
            <h4 className="font-bold text-green-900 mb-4 text-sm uppercase tracking-wide border-b border-green-100 pb-2">What Happens Next</h4>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-green-100 text-green-700 font-bold text-xs border border-green-200">1</div>
                <div>
                  <p className="text-sm font-bold text-gray-900">Watch your messages</p>
                  <p className="text-sm text-gray-600">We will send a payment invoice to the contact info you provided.</p>
                </div>
              </div>
 
              <div className="flex gap-3">
                <div className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-green-100 text-green-700 font-bold text-xs border border-green-200">2</div>
                <div>
                  <p className="text-sm font-bold text-gray-900">Sign Consent Forms</p>
                  <p className="text-sm text-gray-600">Once payment is confirmed, we will email you a link to complete your medical consent forms.</p>
                </div>
              </div>
 
              <div className="flex gap-3">
                <div className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-green-100 text-green-700 font-bold text-xs border border-green-200">3</div>
                <div>
                  <p className="text-sm font-bold text-gray-900">Receive Quest Order</p>
                  <p className="text-sm text-gray-600">
                    <strong>Only after</strong> you submit the consent forms, we will send your electronic order to Quest and email you the confirmation.
                  </p>
                </div>
              </div>
 
            </div>
          </div>
          
          <button 
            onClick={() => window.location.reload()}
            className="mt-8 text-sm font-bold text-green-700 hover:text-green-900 underline"
          >
            Start a New Order
          </button>
        </div>
      </div>
    );
  }
 
  return (
    <div className="min-h-screen bg-[#f8f5f2] font-sans text-slate-900">
      <header className="border-b bg-white sticky top-0 z-10 shadow-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center">
              <BrandLogo className="h-14 w-auto object-contain" />
            </div>
            <div className="h-8 w-px bg-gray-200 mx-2 hidden sm:block"></div>
            <div>
              <h1 className="text-lg font-bold text-[#4e2a1e] leading-tight">
                Student Health Services
              </h1>
              <p className="text-xs text-[#ffb700] font-bold tracking-wide uppercase">
                Clinical Clearance Portal
              </p>
            </div>
          </div>
        </div>
      </header>
 
      <main className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-8 lg:grid-cols-3">
        {sent ? (
          <div className="lg:col-span-3 max-w-4xl mx-auto w-full">
            <button 
              onClick={() => setSent(false)}
              className="mb-4 text-sm text-gray-500 hover:text-[#4e2a1e] flex items-center gap-1"
            >
              ← Back to Order Details
            </button>
            
            {error && (
              <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100">
                {error}
              </div>
            )}
 
            <PaymentMethodSelection 
              total={totalDue} 
              email={email} 
              onConfirm={handlePaymentConfirm}
              isSubmitting={isSubmitting}
            />
          </div>
        ) : (
          <>
            <section className="lg:col-span-2 space-y-6">
              
              <div className="rounded-2xl bg-white p-5 shadow-sm border border-gray-100">
                <h2 className="text-lg font-semibold text-[#4e2a1e] mb-2">Request Lab Services</h2>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Select the services required for your clinical rotation. You can choose a convenient 
                  Quest Diagnostics location and pay online. <span className="font-semibold">Note:</span> These are discounted all-in student rates.
                </p>
              </div>
 
              <form onSubmit={onSubmitFirstStep} className="space-y-6">
                
                <div className="rounded-2xl bg-white p-5 shadow-sm border border-gray-100">
                  <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-400">
                    1. Student Information
                  </h3>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label htmlFor="first" className="mb-1 block text-sm font-medium text-gray-700">First Name</label>
                      <input
                        id="first"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                        className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:border-[#ffb700] focus:ring-[#ffb700]"
                      />
                    </div>
                    <div>
                      <label htmlFor="last" className="mb-1 block text-sm font-medium text-gray-700">Last Name</label>
                      <input
                        id="last"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                        className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:border-[#ffb700] focus:ring-[#ffb700]"
                      />
                    </div>
                    <div>
                      <label htmlFor="dob" className="mb-1 block text-sm font-medium text-gray-700">Date of Birth</label>
                      <input
                        id="dob"
                        type="date"
                        max={maxDate}
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        required
                        className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:border-[#ffb700] focus:ring-[#ffb700]"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700">Adelphi Email</label>
                      <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        placeholder=user@adelphi.edu
                        className={`w-full rounded-xl border px-3 py-2 focus:ring-[#ffb700] ${
                          !isAdelphiEmail && email.length > 0
                            ? "border-red-500 focus:border-red-500"
                            : "border-gray-300 focus:border-[#ffb700]"
                        }`}
                      />
                      {!isAdelphiEmail && email.length > 0 && (
                        <p className="mt-1 text-xs text-red-500">
                          Please use a valid @adelphi.edu or @mail.adelphi.edu address.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
 
                <div className="rounded-2xl bg-white p-5 shadow-sm border border-gray-100">
                  <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-400">
                    2. Select Services
                  </h3>
                  <div className="space-y-3">
                    {SERVICES.map((svc) => {
                      const isSelected = selectedServices.includes(svc.id);
                      return (
                        <label 
                          key={svc.id}
                          className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                            isSelected 
                              ? "border-[#ffb700] bg-[#fffdf5] ring-1 ring-[#ffb700]" 
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          <input
                            type="checkbox"
                            className="mt-1 h-5 w-5 rounded border-gray-300 text-[#4e2a1e] focus:ring-[#ffb700]"
                            checked={isSelected}
                            onChange={() => handleServiceToggle(svc.id)}
                          />
                          <div className="flex-1">
                            <div className="flex justify-between items-center">
                              <span className="font-semibold text-gray-900">{svc.name}</span>
                              <span className="font-bold text-[#4e2a1e]">${svc.price}</span>
                            </div>
                            <p className="mt-1 text-sm text-gray-500">{svc.description}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                  {selectedServices.length === 0 && (
                    <p className="mt-2 text-xs text-red-500">* Please select at least one service.</p>
                  )}
                </div>
 
                <div className="rounded-2xl bg-white p-5 shadow-sm border border-gray-100">
                  <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-400">
                    3. Select Quest Location
                  </h3>
                  
                  <div className="mb-4">
                    <label htmlFor="zip" className="sr-only">Search</label>
                    <input 
                      id="zip"
                      type="text"
                      placeholder="Enter your Zip Code to find nearest locations..."
                      value={zip}
                      onChange={onSearch}
                      className="w-full rounded-xl border border-gray-300 px-4 py-2 text-sm focus:border-[#ffb700] focus:ring-[#ffb700]"
                    />
                  </div>
 
                  <div className="max-h-[400px] space-y-3 overflow-y-auto pr-2 custom-scrollbar">
                    {sortedLocations.length > 0 ? (
                        sortedLocations.map((loc) => (
                          <LocationCard 
                            key={loc.id} 
                            loc={loc} 
                            selected={selectedLoc} 
                            onSelect={setSelectedLoc} 
                          />
                        ))
                    ) : (
                        <p className="text-center text-sm text-gray-500 py-4">
                            No locations found near this Zip Code. Try a different Zip (e.g. 11530).
                        </p>
                    )}
                  </div>
                </div>
 
              </form>
            </section>
 
            <aside className="lg:col-span-1">
              <div className="sticky top-24 space-y-4">
                <div className="rounded-2xl bg-white p-5 shadow-lg border border-gray-100">
                  <h3 className="text-lg font-bold text-[#4e2a1e] mb-4">Order Summary</h3>
                  
                  {selectedServices.length > 0 ? (
                    <ul className="space-y-3 mb-6">
                      {selectedServices.map(id => {
                        const s = SERVICES.find(x => x.id === id);
                        return (
                          <li key={id} className="flex justify-between text-sm">
                            <span className="text-gray-600 truncate pr-2">{s.name}</span>
                            <span className="font-medium">${s.price}</span>
                          </li>
                        );
                      })}
                      <li className="border-t pt-3 mt-3 flex justify-between text-base font-bold text-gray-900">
                        <span>Total Due</span>
                        <span>${totalDue}</span>
                      </li>
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-500 mb-6 italic">No services selected.</p>
                  )}
 
                  <div className="space-y-3">
                     <button
                      onClick={onSubmitFirstStep}
                      disabled={!canSubmit}
                      className={`w-full rounded-xl py-3.5 px-4 text-center font-bold text-white shadow-sm transition-all
                        ${canSubmit 
                          ? "bg-[#4e2a1e] hover:bg-[#3a1f16] hover:shadow-md" 
                          : "bg-gray-300 cursor-not-allowed"
                        }`}
                    >
                      {canSubmit ? `Proceed to Payment ($${totalDue})` : "Complete Form"}
                    </button>
                    
                    <p className="text-xs text-center text-gray-500 px-2">
                      By clicking above, you agree to receive emails regarding your lab order status.
                    </p>
                  </div>
                </div>
                
                <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <h4 className="text-sm font-semibold text-blue-900 mb-1">Need Help?</h4>
                  <p className="text-xs text-blue-800">
                    Contact VitalCheck Support for assistance with your order or payment.
                    <br />
                    <span className="font-medium">support@vitalcheckwellness.com</span>
                  </p>
                </div>
              </div>
            </aside>
          </>
        )}
      </main>
    </div>
  );
}