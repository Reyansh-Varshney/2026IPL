// --- DATA & CONFIG ---

// Copied from original file
const roleMap = {
    // KKR
    'Cameron Green': 'All-Rounder', 'Matheesha Pathirana': 'Bowler', 'Rinku Singh': 'Batter', 'Varun Chakravarthy': 'Bowler', 'Mustafizur Rahman': 'Bowler',
    'Sunil Narine': 'All-Rounder', 'Harshit Rana': 'Bowler', 'Umran Malik': 'Bowler', 'Tejasvi Singh': 'WK-Batter', 'Finn Allen': 'Batter',
    'Rachin Ravindra': 'All-Rounder', 'Tim Seifert': 'WK-Batter', 'Ajinkya Rahane': 'Batter', 'Rovman Powell': 'Batter', 'Akash Deep': 'Bowler',
    'Rahul Tripathi': 'Batter', 'Manish Pandey': 'Batter', 'Daksh Kamra': 'All-Rounder', 'Sarthak Ranjan': 'All-Rounder', 'Kartik Tyagi': 'Bowler',
    'Prashant Solanki': 'Bowler', 'Ramandeep Singh': 'All-Rounder', 'Angkrish Raghuvanshi': 'Batter', 'Vaibhav Arora': 'Bowler', 'Anukul Roy': 'All-Rounder',

    // CSK
    'Ruturaj Gaikwad': 'Batter', 'Sanju Samson': 'WK-Batter', 'Kartik Sharma': 'WK-Batter', 'Prashant Veer': 'All-Rounder', 'Shivam Dube': 'All-Rounder',
    'Noor Ahmad': 'Bowler', 'Khaleel Ahmed': 'Bowler', 'Rahul Chahar': 'Bowler', 'MS Dhoni': 'WK-Batter', 'Matt Henry': 'Bowler',
    'Akeal Hosein': 'Bowler', 'Nathan Ellis': 'Bowler', 'Jamie Overton': 'All-Rounder', 'Matthew Short': 'All-Rounder', 'Sarfaraz Khan': 'Batter',
    'Zak Foulkes': 'All-Rounder', 'Aman Khan': 'All-Rounder', 'Dewald Brevis': 'Batter', 'Ayush Mhatre': 'Batter', 'Ramakrishna Ghosh': 'All-Rounder',
    'Mukesh Choudhary': 'Bowler', 'Shreyas Gopal': 'Bowler', 'Gurjapneet Singh': 'Bowler', 'Anshul Kamboj': 'Bowler', 'Urvil Patel': 'WK-Batter',

    // MI
    'Jasprit Bumrah': 'Bowler', 'Hardik Pandya': 'All-Rounder', 'Suryakumar Yadav': 'Batter', 'Rohit Sharma': 'Batter', 'Trent Boult': 'Bowler',
    'Deepak Chahar': 'Bowler', 'Tilak Varma': 'Batter', 'Naman Dhir': 'All-Rounder', 'Will Jacks': 'All-Rounder', 'Allah Ghazanfar': 'Bowler',
    'Sherfane Rutherford': 'Batter', 'Shardul Thakur': 'All-Rounder', 'Mitchell Santner': 'All-Rounder', 'Ryan Rickelton': 'WK-Batter', 'Quinton de Kock': 'WK-Batter',
    'Robin Minz': 'WK-Batter', 'Mayank Markande': 'Bowler', 'Corbin Bosch': 'All-Rounder', 'Raj Bawa': 'All-Rounder', 'Ashwani Kumar': 'Bowler',
    'Raghu Sharma': 'Bowler', 'Danish Malewar': 'Batter', 'Mohammad Izhar': 'Bowler', 'Atharva Ankolekar': 'All-Rounder', 'Mayank Rawat': 'All-Rounder',

    // RCB
    'Virat Kohli': 'Batter', 'Mohammed Siraj': 'Bowler', 'Rajat Patidar': 'Batter', 'Phil Salt': 'WK-Batter', 'Tim David': 'Batter',
    'Devdutt Padikkal': 'Batter', 'Josh Hazlewood': 'Bowler', 'Venkatesh Iyer': 'All-Rounder', 'Krunal Pandya': 'All-Rounder', 'Mangesh Yadav': 'All-Rounder',
    'Yash Dayal': 'Bowler', 'Romario Shepherd': 'All-Rounder', 'Jitesh Sharma': 'WK-Batter', 'Bhuvneshwar Kumar': 'Bowler', 'Jacob Duffy': 'Bowler',
    'Jordan Cox': 'WK-Batter', 'Vicky Ostwal': 'All-Rounder', 'Vihaan Malhotra': 'Batter', 'Kanishk Chouhan': 'All-Rounder', 'Satvik Deswal': 'All-Rounder',
    'Suyash Sharma': 'Bowler', 'Abhinandan Singh': 'Batter', 'Jacob Bethell': 'All-Rounder', 'Nuwan Thushara': 'Bowler', 'Rasikh Dar': 'Bowler', 'Swapnil Singh': 'All-Rounder',

    // LSG
    'Rishabh Pant': 'WK-Batter', 'Nicholas Pooran': 'WK-Batter', 'Mayank Yadav': 'Bowler', 'Avesh Khan': 'Bowler', 'Mohammed Shami': 'Bowler',
    'Aiden Markram': 'Batter', 'Josh Inglis': 'WK-Batter', 'Mitchell Marsh': 'All-Rounder', 'Ayush Badoni': 'Batter', 'Abdul Samad': 'Batter',
    'Mohsin Khan': 'Bowler', 'Manimaran Siddharth': 'Bowler', 'Mukul Choudhary': 'Bowler', 'Akshat Raghuwanshi': 'Batter', 'Wanindu Hasaranga': 'All-Rounder',
    'Anrich Nortje': 'Bowler', 'Naman Tiwari': 'Bowler', 'Arjun Tendulkar': 'All-Rounder', 'Arshin Kulkarni': 'All-Rounder', 'Matthew Breetzke': 'Batter',
    'Digvesh Rathi': 'Bowler', 'Akash Singh': 'Bowler', 'Prince Yadav': 'Bowler', 'Himmat Singh': 'Batter',

    // SRH
    'Heinrich Klaasen': 'WK-Batter', 'Pat Cummins': 'Bowler', 'Ishan Kishan': 'WK-Batter', 'Travis Head': 'Batter', 'Abhishek Sharma': 'All-Rounder',
    'Liam Livingstone': 'All-Rounder', 'Harshal Patel': 'Bowler', 'Nitish Kumar Reddy': 'All-Rounder', 'Jack Edwards': 'All-Rounder', 'Jaydev Unadkat': 'Bowler',
    'Salil Arora': 'WK-Batter', 'Eshan Malinga': 'Bowler', 'Shivam Mavi': 'Bowler', 'Zeeshan Ansari': 'Bowler', 'Shivang Kumar': 'All-Rounder',
    'Krains Fuletra': 'Bowler', 'Praful Hinge': 'Bowler', 'Amit Kumar': 'All-Rounder', 'Onkar Tarmale': 'All-Rounder', 'Sakib Hussain': 'Bowler',
    'Brydon Carse': 'Bowler', 'Kamindu Mendis': 'All-Rounder', 'Aniket Verma': 'Batter', 'R. Smaran': 'Batter', 'Harsh Dubey': 'All-Rounder',

    // DC
    'KL Rahul': 'WK-Batter', 'Axar Patel': 'All-Rounder', 'Kuldeep Yadav': 'Bowler', 'Mitchell Starc': 'Bowler', 'T. Natarajan': 'Bowler',
    'Tristan Stubbs': 'Batter', 'Auqib Nabi Dar': 'Bowler', 'Mukesh Kumar': 'Bowler', 'Nitish Rana': 'Batter', 'Pathum Nissanka': 'Batter',
    'Ashutosh Sharma': 'Batter', 'Abishek Porel': 'WK-Batter', 'David Miller': 'Batter', 'Ben Duckett': 'WK-Batter', 'Lungi Ngidi': 'Bowler',
    'Kyle Jamieson': 'Bowler', 'Sameer Rizvi': 'Batter', 'Prithvi Shaw': 'Batter', 'Dushmantha Chameera': 'Bowler', 'Karun Nair': 'Batter',
    'Madhav Tiwari': 'Bowler', 'Sahil Parakh': 'All-Rounder', 'Ajay Mandal': 'All-Rounder', 'Vipraj Nigam': 'All-Rounder', 'Tripurana Vijay': 'All-Rounder',

    // RR
    'Yashasvi Jaiswal': 'Batter', 'Ravindra Jadeja': 'All-Rounder', 'Riyan Parag': 'All-Rounder', 'Dhruv Jurel': 'WK-Batter', 'Shimron Hetmyer': 'Batter',
    'Jofra Archer': 'Bowler', 'Ravi Bishnoi': 'Bowler', 'Shubham Dubey': 'Batter', 'Sandeep Sharma': 'Bowler', 'Tushar Deshpande': 'Bowler',
    'Adam Milne': 'Bowler', 'Sam Curran': 'All-Rounder', 'Donovan Ferreira': 'All-Rounder', 'Kwena Maphaka': 'Bowler', 'Ravi Singh': 'Bowler',
    'Sushant Mishra': 'Bowler', 'Nandre Burger': 'Bowler', 'Kuldeep Sen': 'Bowler', 'Brijesh Sharma': 'All-Rounder', 'Vignesh Puthur': 'Bowler',
    'Yash Raj Punja': 'Bowler', 'Aman Rao Perala': 'All-Rounder', 'Lhuan-Dre Pretorius': 'WK-Batter', 'Vaibhav Suryavanshi': 'Batter', 'Yudhvir Singh Charak': 'All-Rounder',

    // PBKS
    'Shreyas Iyer': 'Batter', 'Arshdeep Singh': 'Bowler', 'Yuzvendra Chahal': 'Bowler', 'Marcus Stoinis': 'All-Rounder', 'Marco Jansen': 'All-Rounder',
    'Shashank Singh': 'Batter', 'Ben Dwarshuis': 'Bowler', 'Nehal Wadhera': 'Batter', 'Prabhsimran Singh': 'WK-Batter', 'Harpreet Brar': 'All-Rounder',
    'Vijaykumar Vyshak': 'Bowler', 'Yash Thakur': 'Bowler', 'Cooper Connolly': 'All-Rounder', 'Mitchell Owen': 'All-Rounder', 'Azmatullah Omarzai': 'All-Rounder',
    'Lockie Ferguson': 'Bowler', 'Xavier Bartlett': 'Bowler', 'Pravin Dubey': 'Bowler', 'Vishal Nishad': 'All-Rounder', 'Harnoor Singh': 'Batter',
    'Musheer Khan': 'All-Rounder', 'Priyansh Arya': 'Batter', 'Suryansh Shedge': 'Batter', 'Vishnu Vinod': 'WK-Batter', 'Pyla Avinash': 'Bowler',

    // GT
    'Rashid Khan': 'Bowler', 'Shubman Gill': 'Batter', 'Kagiso Rabada': 'Bowler', 'Prasidh Krishna': 'Bowler', 'Sai Sudharsan': 'Batter',
    'Jason Holder': 'All-Rounder', 'Rahul Tewatia': 'All-Rounder', 'Shahrukh Khan': 'Batter', 'Washington Sundar': 'All-Rounder', 'R. Sai Kishore': 'Bowler',
    'Glenn Phillips': 'All-Rounder', 'Tom Banton': 'WK-Batter', 'Gurnoor Brar': 'Bowler', 'Arshad Khan': 'All-Rounder', 'Ashok Sharma': 'Bowler',
    'Luke Wood': 'Bowler', 'Ishant Sharma': 'Bowler', 'Jayant Yadav': 'All-Rounder', 'Kumar Kushagra': 'WK-Batter', 'Prithviraj Yarra': 'Bowler',
    'Anuj Rawat': 'WK-Batter', 'Manav Suthar': 'Bowler', 'Nishant Sindhu': 'All-Rounder', 'Jos Buttler': 'WK-Batter',
};

// Overseas Players List (Based on 2026 Data)
const overseasPlayers = new Set([
    // KKR
    "Cameron Green", "Matheesha Pathirana", "Mustafizur Rahman", "Sunil Narine", "Finn Allen", "Rachin Ravindra", "Tim Seifert", "Rovman Powell",
    // CSK
    "Noor Ahmad", "Matt Henry", "Akeal Hosein", "Nathan Ellis", "Jamie Overton", "Matthew Short", "Zak Foulkes", "Dewald Brevis",
    // MI
    "Trent Boult", "Will Jacks", "Allah Ghazanfar", "Sherfane Rutherford", "Mitchell Santner", "Quinton de Kock", "Corbin Bosch", "Ryan Rickelton",
    // RCB
    "Phil Salt", "Tim David", "Josh Hazlewood", "Romario Shepherd", "Jacob Duffy", "Jordan Cox", "Jacob Bethell", "Nuwan Thushara",
    // LSG
    "Nicholas Pooran", "Aiden Markram", "Josh Inglis", "Mitchell Marsh", "Wanindu Hasaranga", "Anrich Nortje", "Matthew Breetzke",
    // SRH
    "Heinrich Klaasen", "Pat Cummins", "Travis Head", "Liam Livingstone", "Jack Edwards", "Eshan Malinga", "Brydon Carse", "Kamindu Mendis",
    // DC
    "Mitchell Starc", "Tristan Stubbs", "Pathum Nissanka", "David Miller", "Ben Duckett", "Lungi Ngidi", "Kyle Jamieson", "Dushmantha Chameera",
    // RR
    "Shimron Hetmyer", "Jofra Archer", "Adam Milne", "Sam Curran", "Donovan Ferreira", "Kwena Maphaka", "Nandre Burger", "Lhuan-Dre Pretorius",
    // PBKS
    "Marcus Stoinis", "Marco Jansen", "Ben Dwarshuis", "Cooper Connolly", "Mitchell Owen", "Azmatullah Omarzai", "Lockie Ferguson", "Xavier Bartlett",
    // GT
    "Rashid Khan", "Kagiso Rabada", "Jason Holder", "Glenn Phillips", "Tom Banton", "Luke Wood", "Jos Buttler"
]);

function isOverseas(name) {
    return overseasPlayers.has(name);
}

function getRole(name) {
    return Object.hasOwn(roleMap, name) ? roleMap[name] : "Role unknown";
}

const rawData = {
    "KKR": { name: "Kolkata Knight Riders", colorClass: "team-grad-KKR", colorHex: "#3A225D", captain: "Rinku Singh", players: ["Cameron Green", "Matheesha Pathirana", "Rinku Singh", "Varun Chakravarthy", "Mustafizur Rahman", "Sunil Narine", "Harshit Rana", "Umran Malik", "Tejasvi Singh", "Finn Allen", "Rachin Ravindra", "Tim Seifert", "Ajinkya Rahane", "Rovman Powell", "Akash Deep", "Rahul Tripathi", "Manish Pandey", "Daksh Kamra", "Sarthak Ranjan", "Kartik Tyagi", "Prashant Solanki", "Ramandeep Singh", "Angkrish Raghuvanshi", "Vaibhav Arora", "Anukul Roy"] },
    "CSK": { name: "Chennai Super Kings", colorClass: "team-grad-CSK", colorHex: "#F9CD05", captain: "Ruturaj Gaikwad", players: ["Ruturaj Gaikwad", "Sanju Samson", "Kartik Sharma", "Prashant Veer", "Shivam Dube", "Noor Ahmad", "Khaleel Ahmed", "Rahul Chahar", "MS Dhoni", "Matt Henry", "Akeal Hosein", "Nathan Ellis", "Jamie Overton", "Matthew Short", "Sarfaraz Khan", "Zak Foulkes", "Aman Khan", "Dewald Brevis", "Ayush Mhatre", "Ramakrishna Ghosh", "Mukesh Choudhary", "Shreyas Gopal", "Gurjapneet Singh", "Anshul Kamboj", "Urvil Patel"] },
    "MI": { name: "Mumbai Indians", colorClass: "team-grad-MI", colorHex: "#004BA0", captain: "Hardik Pandya", players: ["Jasprit Bumrah", "Hardik Pandya", "Suryakumar Yadav", "Rohit Sharma", "Trent Boult", "Deepak Chahar", "Tilak Varma", "Naman Dhir", "Will Jacks", "Allah Ghazanfar", "Sherfane Rutherford", "Shardul Thakur", "Mitchell Santner", "Ryan Rickelton", "Quinton de Kock", "Robin Minz", "Mayank Markande", "Corbin Bosch", "Raj Bawa", "Ashwani Kumar", "Raghu Sharma", "Danish Malewar", "Mohammad Izhar", "Atharva Ankolekar", "Mayank Rawat"] },
    "RCB": { name: "Royal Challengers Bengaluru", colorClass: "team-grad-RCB", colorHex: "#EC1C24", captain: "Rajat Patidar", players: ["Virat Kohli", "Mohammed Siraj", "Rajat Patidar", "Phil Salt", "Tim David", "Devdutt Padikkal", "Josh Hazlewood", "Venkatesh Iyer", "Krunal Pandya", "Mangesh Yadav", "Yash Dayal", "Romario Shepherd", "Jitesh Sharma", "Bhuvneshwar Kumar", "Jacob Duffy", "Jordan Cox", "Vicky Ostwal", "Vihaan Malhotra", "Kanishk Chouhan", "Satvik Deswal", "Suyash Sharma", "Abhinandan Singh", "Jacob Bethell", "Nuwan Thushara", "Rasikh Dar", "Swapnil Singh"] },
    "LSG": { name: "Lucknow Super Giants", colorClass: "team-grad-LSG", colorHex: "#0084CA", captain: "Rishabh Pant", players: ["Rishabh Pant", "Nicholas Pooran", "Mayank Yadav", "Avesh Khan", "Mohammed Shami", "Aiden Markram", "Josh Inglis", "Mitchell Marsh", "Ayush Badoni", "Abdul Samad", "Mohsin Khan", "Manimaran Siddharth", "Mukul Choudhary", "Akshat Raghuwanshi", "Wanindu Hasaranga", "Anrich Nortje", "Naman Tiwari", "Arjun Tendulkar", "Arshin Kulkarni", "Matthew Breetzke", "Digvesh Rathi", "Akash Singh", "Prince Yadav", "Himmat Singh"] },
    "SRH": { name: "Sunrisers Hyderabad", colorClass: "team-grad-SRH", colorHex: "#F76419", captain: "Pat Cummins", players: ["Heinrich Klaasen", "Pat Cummins", "Ishan Kishan", "Travis Head", "Abhishek Sharma", "Liam Livingstone", "Harshal Patel", "Nitish Kumar Reddy", "Jack Edwards", "Jaydev Unadkat", "Salil Arora", "Eshan Malinga", "Shivam Mavi", "Zeeshan Ansari", "Shivang Kumar", "Krains Fuletra", "Praful Hinge", "Amit Kumar", "Onkar Tarmale", "Sakib Hussain", "Brydon Carse", "Kamindu Mendis", "Aniket Verma", "R. Smaran", "Harsh Dubey"] },
    "DC": { name: "Delhi Capitals", colorClass: "team-grad-DC", colorHex: "#0078BC", captain: "KL Rahul", players: ["KL Rahul", "Axar Patel", "Kuldeep Yadav", "Mitchell Starc", "T. Natarajan", "Tristan Stubbs", "Auqib Nabi Dar", "Mukesh Kumar", "Nitish Rana", "Pathum Nissanka", "Ashutosh Sharma", "Abishek Porel", "David Miller", "Ben Duckett", "Lungi Ngidi", "Kyle Jamieson", "Sameer Rizvi", "Prithvi Shaw", "Dushmantha Chameera", "Karun Nair", "Madhav Tiwari", "Sahil Parakh", "Ajay Mandal", "Vipraj Nigam", "Tripurana Vijay"] },
    "RR": { name: "Rajasthan Royals", colorClass: "team-grad-RR", colorHex: "#EB839D", captain: "Ravindra Jadeja", players: ["Yashasvi Jaiswal", "Ravindra Jadeja", "Riyan Parag", "Dhruv Jurel", "Shimron Hetmyer", "Jofra Archer", "Ravi Bishnoi", "Shubham Dubey", "Sandeep Sharma", "Tushar Deshpande", "Adam Milne", "Sam Curran", "Donovan Ferreira", "Kwena Maphaka", "Ravi Singh", "Sushant Mishra", "Nandre Burger", "Kuldeep Sen", "Brijesh Sharma", "Vignesh Puthur", "Yash Raj Punja", "Aman Rao Perala", "Lhuan-Dre Pretorius", "Vaibhav Suryavanshi", "Yudhvir Singh Charak"] },
    "PBKS": { name: "Punjab Kings", colorClass: "team-grad-PBKS", colorHex: "#DD1F2D", captain: "Shreyas Iyer", players: ["Shreyas Iyer", "Arshdeep Singh", "Yuzvendra Chahal", "Marcus Stoinis", "Marco Jansen", "Shashank Singh", "Ben Dwarshuis", "Nehal Wadhera", "Prabhsimran Singh", "Harpreet Brar", "Vijaykumar Vyshak", "Yash Thakur", "Cooper Connolly", "Mitchell Owen", "Azmatullah Omarzai", "Lockie Ferguson", "Xavier Bartlett", "Pravin Dubey", "Vishal Nishad", "Harnoor Singh", "Musheer Khan", "Priyansh Arya", "Suryansh Shedge", "Vishnu Vinod", "Pyla Avinash"] },
    "GT": { name: "Gujarat Titans", colorClass: "team-grad-GT", colorHex: "#1B2133", captain: "Shubman Gill", players: ["Rashid Khan", "Shubman Gill", "Kagiso Rabada", "Prasidh Krishna", "Sai Sudharsan", "Jason Holder", "Rahul Tewatia", "Shahrukh Khan", "Washington Sundar", "R. Sai Kishore", "Glenn Phillips", "Tom Banton", "Gurnoor Brar", "Arshad Khan", "Ashok Sharma", "Luke Wood", "Ishant Sharma", "Jayant Yadav", "Kumar Kushagra", "Prithviraj Yarra", "Anuj Rawat", "Manav Suthar", "Nishant Sindhu", "Jos Buttler"] },
    "CUSTOM": { name: "MY DREAM TEAM", colorClass: "bg-black", colorHex: "#222222", captain: null, players: [] }
};

// --- STATE ---
let APP_STATE = {
    managerName: "MY",
    currentTeam: "CSK",
    teams: {} // { "CSK": { xi: [], impact: null, captain: null, notes: {} } }
};

// Init State
Object.keys(rawData).forEach(code => {
    const teamInfo = rawData[code];
    APP_STATE.teams[code] = {
        xi: [],
        impact: null,
        captain: teamInfo.captain,
        notes: Object.create(null),
        customPlayers: [] // Array to store user-added players for this team
    };
});

// Draw the original composition chart without requiring a network connection.
function drawComposition(stats) {
    const canvas = document.getElementById('compositionChart');
    const width = canvas.parentElement.clientWidth;
    const height = canvas.parentElement.clientHeight;
    if (!width || !height) return;
    const scale = window.devicePixelRatio || 1;
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    const colors = ['#3b82f6', '#ef4444', '#22c55e', '#a855f7'];
    const total = Object.values(stats).reduce((sum, count) => sum + count, 0);
    const x = (width - 62) / 2;
    const radius = Math.min(x, height / 2) * 0.77;
    const y = height / 2;
    let start = -Math.PI / 2;
    Object.entries(stats).forEach(([label, count], index) => {
        ctx.fillStyle = colors[index];
        ctx.fillRect(width - 55, y - 34 + index * 18, 10, 10);
        ctx.strokeStyle = '#000';
        ctx.strokeRect(width - 55, y - 34 + index * 18, 10, 10);
        ctx.font = 'bold 12px Public Sans, sans-serif';
        ctx.fillStyle = '#000';
        ctx.fillText(label, width - 39, y - 25 + index * 18);
        if (!total || !count) return;
        const end = start + count / total * 2 * Math.PI;
        ctx.beginPath();
        ctx.arc(x, y, radius, start, end);
        ctx.arc(x, y, radius * 0.6, end, start, true);
        ctx.closePath();
        ctx.fillStyle = colors[index];
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.stroke();
        start = end;
    });
}

// --- LOGIC ---

function updateManagerName(val, persist = true) {
    APP_STATE.managerName = val.trim() || "MY";
    if (persist) {
        try {
            localStorage.setItem(window.managerNameStorageKey || 'ipl-manager-name:guest', val.trim().slice(0, 60));
        } catch { /* Keep the current name for this session if storage is unavailable. */ }
    }
    document.querySelectorAll('.dynamic-manager-name').forEach(el => el.textContent = APP_STATE.managerName);
}

function switchTeam(code) {
    APP_STATE.currentTeam = code;
    renderAll();
}

function getTeam() {
    return APP_STATE.teams[APP_STATE.currentTeam];
}

function addPlayer(name) {
    const t = getTeam();
    // Check if already in
    if (t.xi.includes(name) || t.impact === name) return;

    if (t.xi.length < 11) {
        // Overseas Check
        if (isOverseas(name)) {
            const currentOverseas = t.xi.filter(p => isOverseas(p)).length + (t.impact && isOverseas(t.impact) ? 1 : 0);
            if (currentOverseas >= 4) {
                return alert("Limit Reached: Max 4 Overseas Players allowed!");
            }
        }

        t.xi.push(name);
        // Auto set captain if none
        if (!t.captain) t.captain = name;
    } else if (!t.impact) {
        if (isOverseas(name)) {
            const currentOverseas = t.xi.filter(p => isOverseas(p)).length;
            if (currentOverseas >= 4) {
                return alert("Limit Reached: Max 4 Overseas Players allowed (including Impact)!");
            }
        }
        if (confirm("XI is full. Add as Impact Player?")) {
            t.impact = name;
        }
    } else {
        alert("Squad Full! Remove a player first.");
    }
    renderAll();
}

function removePlayer(name, isImpact = false) {
    const t = getTeam();
    const originalData = rawData[APP_STATE.currentTeam];

    if (isImpact) {
        t.impact = null;
    } else {
        t.xi = t.xi.filter(p => p !== name);
        // If we removed the captain, reset to default or first player
        if (t.captain === name) {
            // Try to revert to original captain if available in squad, else first player
            if (t.xi.includes(originalData.captain)) {
                t.captain = originalData.captain;
            } else {
                t.captain = t.xi.length > 0 ? t.xi[0] : null;
            }
        }
    }
    renderAll();
}

function setCaptain(name) {
    const t = getTeam();
    t.captain = name;
    renderAll();
}

function editNote(name) {
    const t = getTeam();
    const current = t.notes[name] || "";
    const newVal = prompt(`Note for ${name}:`, current);
    if (newVal !== null) {
        t.notes[name] = newVal;
        renderAll();
    }
}

function resetTeam() {
    if (!confirm("Clear this playing XI?")) return;
    const t = getTeam();
    const originalData = rawData[APP_STATE.currentTeam];
    t.xi = [];
    t.impact = null;
    t.captain = originalData.captain;
    t.notes = Object.create(null);
    renderAll();
}

// --- DRAG & DROP ---
let dragSrcIndex = null;

function handleDragStart(e, index) {
    dragSrcIndex = index;
    e.target.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
}

function handleDragOver(e) {
    if (e.preventDefault) e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    return false;
}

function moveLineupPlayer(from, to) {
    const lineup = getTeam().xi;
    if (from === to || from < 0 || to < 0 || from >= lineup.length || to >= lineup.length) return;
    const [player] = lineup.splice(from, 1);
    lineup.splice(to, 0, player);
    renderPlayingXI();
}

function handleDrop(e, dropIndex) {
    e.preventDefault();
    e.stopPropagation();
    if (dragSrcIndex !== null) moveLineupPlayer(dragSrcIndex, dropIndex);
    dragSrcIndex = null;
    return false;
}

function handleDragEnd(e) {
    dragSrcIndex = null;
    e.target.classList.remove('dragging');
}

// --- RENDERERS ---

function renderAll() {
    renderTeamSelector();
    renderSquadList();
    renderPlayingXI();
    renderStats();
    renderRosterSource();
}

function renderTeamSelector() {
    const container = document.getElementById('team-selector');
    container.innerHTML = '';

    Object.keys(rawData).forEach(code => {
        const isActive = APP_STATE.currentTeam === code;
        const d = rawData[code];

        const btn = document.createElement('button');
        btn.className = `neo-btn py-2 text-sm font-black transition-transform ${isActive ? 'scale-110 z-10 border-black' : 'opacity-60 hover:opacity-100'}`;
        btn.style.backgroundColor = d.colorHex;
        // Simple contrast logic
        const isDark = ['MI', 'KKR', 'GT', 'DC', 'RCB', 'PBKS', 'CUSTOM'].includes(code);
        btn.style.color = isActive ? (isDark ? 'white' : 'black') : (isDark ? 'white' : 'black');

        btn.textContent = code;
        btn.onclick = () => switchTeam(code);
        container.appendChild(btn);
    });

    // Show Edit Button if CUSTOM
    const editBtn = document.getElementById('edit-custom-btn');
    if (APP_STATE.currentTeam === 'CUSTOM') {
        editBtn.classList.remove('hidden');
        // Pre-fill modal
        const d = rawData['CUSTOM'];
        document.getElementById('custom-team-name').value = d.name;
        document.getElementById('custom-team-color-text').value = d.colorHex;
        document.getElementById('custom-team-color-picker').value = d.colorHex;
    } else {
        editBtn.classList.add('hidden');
    }

    // Update Header Info
    const currentData = rawData[APP_STATE.currentTeam];
    const title = document.getElementById('team-name-display');
    title.textContent = currentData.name;
    title.className = `font-black text-3xl uppercase mb-1 ${currentData.colorClass.replace('team-grad-', 'text-')}`;
    // Hack for color since we don't have text classes, we use style or valid tailwind if available.
    // The logic from rawData uses custom classes like 'team-grad-CSK' which are gradients.
    // Let's manually set color for better text visibility
    title.style.color = currentData.colorHex;

    const hasUpdatedRoster = Object.hasOwn(rosterSnapshot?.teams ?? {}, APP_STATE.currentTeam);
    document.getElementById('team-captain-default').textContent = hasUpdatedRoster
        ? '2027 captain unconfirmed'
        : currentData.captain ? `2026 captain: ${currentData.captain}` : 'Custom roster';
    document.getElementById('slots-display').textContent = currentData.players.length || '—';
}

function renderSquadList() {
    const list = document.getElementById('squad-list');
    list.innerHTML = '';

    const t = getTeam();
    let allPlayers = [];

    // MERGE PLAYERS LOGIC
    // If CUSTOM team, gather everyone. If normal team, use its roster.
    if (APP_STATE.currentTeam === 'CUSTOM') {
        Object.keys(rawData).forEach(k => {
            if (k !== 'CUSTOM') {
                allPlayers = allPlayers.concat(rawData[k].players);
            }
        });
    } else {
        allPlayers = [...rawData[APP_STATE.currentTeam].players];
    }

    // Append ANY custom added players for this specific team bucket
    if (t.customPlayers) {
        allPlayers = allPlayers.concat(t.customPlayers);
    }

    // Deduplicate (just in case)
    allPlayers = [...new Set(allPlayers)];

    // Filter by Search
    const searchInput = document.getElementById('player-search');
    let query = searchInput ? searchInput.value.toLowerCase().trim() : "";

    let displayPlayers = allPlayers;
    if (query) {
        displayPlayers = allPlayers.filter(p => p.toLowerCase().includes(query));
    }

    displayPlayers.sort(); // Sort alphabetically for better browsing logic in massive lists

    displayPlayers.forEach(p => {
        const isSelected = t.xi.includes(p) || t.impact === p;
        const role = getRole(p);

        const div = document.createElement('div');
        div.className = `neo-box p-3 flex justify-between items-center ${isSelected ? 'bg-gray-200 opacity-50' : 'bg-white hover:translate-x-1'}`;

        div.innerHTML = `
            <div>
                <div class="font-bold text-sm uppercase flex items-center gap-2">
                    ${escapeHtml(p)}
                    ${isOverseas(p) ? '<span title="Overseas Player">✈️</span>' : ''}
                </div>
                <div class="text-[10px] font-black bg-black text-white px-1 w-fit rounded-sm">${escapeHtml(role)}</div>
            </div>
            ${!isSelected ? `<button data-action="addPlayer" class="neo-btn px-2 py-1 text-xs bg-black text-white hover:bg-gray-800">+</button>` : '<span class="text-xs font-bold">✓</span>'}
        `;
        const add = div.querySelector('[data-action]');
        if (add) {
            add.setAttribute('aria-label', 'Add ' + p);
            add.addEventListener('click', () => addPlayer(p));
        }
        list.appendChild(div);
    });

    document.getElementById('squad-count').textContent = `${displayPlayers.length} / ${allPlayers.length}`;
}

// --- CUSTOM PLAYERS ---
function submitNewPlayer() {
    const nameInp = document.getElementById('new-player-name');
    const roleInp = document.getElementById('new-player-role');
    const name = nameInp.value.trim();
    const role = roleInp.value;

    if (!name) return alert("Please enter a name.");

    // Add to Current Team's Custom List
    const t = getTeam();
    if (!t.customPlayers) t.customPlayers = [];

    // Prevent duplicates
    if (t.customPlayers.includes(name) || rawData[APP_STATE.currentTeam].players.includes(name)) {
        return alert("Player already exists in this team.");
    }

    Object.defineProperty(roleMap, name, { value: role, configurable: true, writable: true, enumerable: true });
    t.customPlayers.push(name);

    // Add straight to squad? No, just to pool.
    renderSquadList();

    // Reset & Close
    nameInp.value = "";
    document.getElementById('create-player-modal').close();

    // Auto add?
    if (confirm(`Player '${name}' created! Add to playing XI now?`)) {
        addPlayer(name);
    }
}

function renderPlayingXI() {
    const container = document.getElementById('playing-xi-list');
    container.innerHTML = '';
    const t = getTeam();

    if (t.xi.length === 0) {
        container.innerHTML = `<div class="text-center p-8 opacity-40 font-black text-2xl uppercase select-none">Add players from Squad<br>to build your XI</div>`;
    } else {
        t.xi.forEach((p, i) => {
            const role = getRole(p);
            const isCapt = t.captain === p;
            const note = t.notes[p];

            const item = document.createElement('div');
            item.className = "draggable-item neo-box p-3 flex items-center gap-3 bg-white relative group";
            item.draggable = true;

            item.addEventListener('dragstart', (e) => handleDragStart(e, i));
            item.addEventListener('dragover', handleDragOver);
            item.addEventListener('drop', (e) => handleDrop(e, i));
            item.addEventListener('dragend', handleDragEnd);

            item.innerHTML = `
                <div class="font-black text-2xl text-gray-200 select-none w-8 text-center cursor-move">#${i + 1}</div>
                <div class="flex-1">
                    <div class="flex items-center gap-2">
                        <span class="font-bold text-lg leading-none uppercase ${isCapt ? 'underline decoration-4 decoration-yellow-400' : ''}">${escapeHtml(p)}</span>
                        ${isOverseas(p) ? '<span class="text-xs" title="Overseas Player">✈️</span>' : ''}
                        ${isCapt ? '<span class="bg-black text-white text-[10px] px-1 font-bold">C</span>' : ''}
                    </div>
                    <div class="flex items-center gap-2 mt-1">
                        <span class="text-[10px] font-bold bg-gray-200 px-1 border border-black">${escapeHtml(role)}</span>
                        ${note ? `<span class="text-[10px] bg-yellow-100 border border-black px-1 truncate max-w-[150px]" title="${escapeHtml(note)}">📝 ${escapeHtml(note)}</span>` : ''}
                    </div>
                </div>
                <div class="lineup-actions">
                    <button type="button" data-move="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move ${escapeHtml(p)} up">↑</button>
                    <button type="button" data-move="1" ${i === t.xi.length - 1 ? 'disabled' : ''} aria-label="Move ${escapeHtml(p)} down">↓</button>
                    <button data-action="editNote" class="text-xs font-bold underline hover:text-blue-600" title="Note">Note</button>
                    ${!isCapt ? `<button data-action="setCaptain" class="text-xs font-bold underline hover:text-yellow-600" title="Captain">Capt</button>` : ''}
                    <button data-action="removePlayer" aria-label="Remove ${escapeHtml(p)}" class="neo-btn w-6 h-6 flex items-center justify-center bg-red-500 text-white text-xs">X</button>
                </div>
            `;
            item.querySelectorAll('[data-move]').forEach(button => {
                button.onclick = () => {
                    const next = i + Number(button.dataset.move);
                    moveLineupPlayer(i, next);
                    const row = container.children[next];
                    const same = row.querySelector('[data-move="' + button.dataset.move + '"]:not(:disabled)');
                    (same || row.querySelector('[data-move]:not(:disabled)'))?.focus();
                };
            });
            bindPlanActions(item, p);
            container.appendChild(item);
        });
    }

    // Impact
    const impactSlot = document.getElementById('impact-slot');
    impactSlot.innerHTML = '';

    if (t.impact) {
        const p = t.impact;
        const note = t.notes[p];
        impactSlot.innerHTML = `
            <div class="neo-box bg-yellow-100 p-4 border-dashed border-2 flex justify-between items-center group relative">
                <div>
                    <div class="font-bold text-xl uppercase flex items-center gap-2">
                        ${escapeHtml(p)}
                        ${isOverseas(p) ? '<span class="text-xs" title="Overseas Player">✈️</span>' : ''}
                    </div>
                    <div class="flex gap-2 text-xs">
                        <span class="font-black bg-yellow-400 px-1 text-black border border-black">${escapeHtml(getRole(p))}</span>
                        ${note ? `<span class="bg-white border border-black px-1 truncate max-w-[100px]">📝 ${escapeHtml(note)}</span>` : ''}
                    </div>
                </div>
                <div class="flex gap-2">
                    <button data-action="editNote" class="text-xs font-bold underline hover:text-blue-600">Note</button>
                    <button data-action="removePlayer" class="neo-btn px-2 py-1 bg-red-500 text-white text-xs">REMOVE</button>
                </div>
            </div>
        `;
        bindPlanActions(impactSlot, p, true);
    } else {
        impactSlot.innerHTML = `
            <div class="h-full flex items-center justify-center border-2 border-dashed border-gray-400 rounded bg-gray-50 text-gray-400 text-sm font-bold uppercase cursor-pointer hover:bg-yellow-50 hover:border-yellow-400 hover:text-yellow-600 transition-colors" onclick="alert('Select players from the left list to add. If XI is full, they can be added as Impact.')">
                + Add Impact Player
            </div>
        `;
    }



    // Save Custom Logic
    window.saveCustomTeamDetails = function () {
        const name = document.getElementById('custom-team-name').value.trim();
        const color = document.getElementById('custom-team-color-text').value.trim();
        if (!name || !/^#[0-9a-f]{6}$/i.test(color)) return alert("Invalid inputs");

        rawData['CUSTOM'].name = name;
        rawData['CUSTOM'].colorHex = color;

        renderTeamSelector(); // Refresh
        document.getElementById('edit-team-modal').close();
    };

    // Status
    const count = t.xi.length;
    const xiSt = document.getElementById('xi-status');
    xiSt.textContent = `${count}/11 Selected`;
    xiSt.className = `px-2 py-0.5 border border-black font-bold text-white max-w-fit ${count === 11 ? 'bg-green-600' : 'bg-red-500'}`;

    const impStat = document.getElementById('impact-status');
    impStat.textContent = t.impact ? "Impact Ready" : "Impact Missing";
    impStat.className = `px-2 py-0.5 border border-black font-bold text-white max-w-fit ${t.impact ? 'bg-green-600' : 'bg-gray-400'}`;
}

function renderStats() {
    const t = getTeam();
    const pool = [...t.xi];
    if (t.impact) pool.push(t.impact);

    let stats = { BAT: 0, BOWL: 0, AR: 0, WK: 0 };

    // Map roles roughly to 4 categories for chart
    function getCat(r) {
        if (r.includes('WK')) return 'WK';
        if (r.includes('Bowl')) return 'BOWL';
        if (r.includes('All')) return 'AR';
        return 'BAT';
    }

    pool.forEach(p => {
        const r = getRole(p);
        if (r !== 'Role unknown') stats[getCat(r)]++;
    });

    document.getElementById('stat-bat').textContent = stats.BAT;
    document.getElementById('stat-bowl').textContent = stats.BOWL;
    document.getElementById('stat-ar').textContent = stats.AR;
    document.getElementById('stat-wk').textContent = stats.WK;

    document.getElementById('team-captain-display').textContent = t.captain || "-";

    drawComposition(stats);
}

function escapeHtml(value) {
    const text = document.createElement('span');
    text.textContent = value;
    return text.innerHTML.replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function bindPlanActions(row, name, impact = false) {
    const actions = {
        editNote: () => editNote(name),
        setCaptain: () => setCaptain(name),
        removePlayer: () => removePlayer(name, impact)
    };
    row.querySelectorAll('[data-action]').forEach(button => {
        button.onclick = actions[button.dataset.action];
    });
}

document.addEventListener('DOMContentLoaded', () => {
    window.addEventListener("resize", renderStats);
    renderAll();
    const refreshButton = document.getElementById('refresh-rosters');
    if (refreshButton) refreshButton.onclick = refreshRosters;
    refreshRosters();
});
