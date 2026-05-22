const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

app.use(express.json());

// IN-MEMORY DATABASE
let competitors = [
    { id: "1", title: "Grade 12 - Maths", votes: 0, image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=300&q=80" },
    { id: "2", title: "Grade 12 - BIo", votes: 0, image: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=300&q=80" },
    { id: "3", title: "Grade 12- Tech", votes: 0, image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=300&q=80" },
    { id: "3", title: "Grade 12- Commerce", votes: 0, image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=300&q=80" }
];

let castVotes = []; 

// BACKEND API ENDPOINTS
app.get('/api/competitors', (req, res) => {
    res.json(competitors);
});

app.post('/api/vote', (req, res) => {
    const { competitorId, voterToken } = req.body;

    if (!competitorId || !voterToken) {
        return res.status(400).json({ success: false, message: "Missing required voting data." });
    }

    const alreadyVoted = castVotes.includes(voterToken);
    if (alreadyVoted) {
        return res.status(400).json({ success: false, message: "Security Warning: You have already cast your vote!" });
    }

    const competitor = competitors.find(c => c.id === competitorId);
    if (!competitor) {
        return res.status(404).json({ success: false, message: "Competitor entry not found." });
    }

    castVotes.push(voterToken);
    competitor.votes += 1;

    res.json({ success: true, message: "Thank you! Your vote has been recorded successfully." });
});

// FRONTEND UI (Served directly)
app.get('/', (req, res) => {
    res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Vesak Lantern Competition Voting</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        body { background-color: rgb(21, 31, 43); color: #ffffff; }
    </style>
</head>
<body class="min-h-screen font-sans">

    <header class="text-center py-10 bg-slate-900 border-b border-amber-500/30 shadow-lg shadow-amber-500/5">
        <h1 class="text-3xl md:text-4xl font-bold text-amber-400 tracking-wide">Vesak Festival Competition</h1>
        <p class="text-slate-400 mt-2 text-sm md:text-base">Cast your vote for the best lantern creation. One vote per device!.</p>
    </header>

    <main class="max-w-6xl mx-auto px-4 py-10">
        <div id="notification" class="hidden max-w-xl mx-auto mb-8 p-4 rounded-lg text-center font-semibold border"></div>
        <div id="competitors-grid" class="grid grid-cols-1 md:grid-cols-3 gap-8"></div>
    </main>

    <script>
        function getOrCreateVoterToken() {
            let token = localStorage.getItem('vesak_voter_token');
            if (!token) {
                token = 'voter_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
                localStorage.setItem('vesak_voter_token', token);
            }
            return token;
        }

        const voterToken = getOrCreateVoterToken();

        function showNotification(message, isError = false) {
            const notif = document.getElementById('notification');
            notif.textContent = message;
            notif.className = "max-w-xl mx-auto mb-8 p-4 rounded-lg text-center font-semibold border " + 
                (isError ? 'bg-red-900/40 border-red-500 text-red-200' : 'bg-emerald-900/40 border-emerald-500 text-emerald-200');
            notif.classList.remove('hidden');
        }

        async function loadCompetitors() {
            try {
                const response = await fetch('/api/competitors');
                const data = await response.json();
                const grid = document.getElementById('competitors-grid');
                grid.innerHTML = '';

                data.forEach(item => {
                    const card = document.createElement('div');
                    card.className = "bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl hover:border-amber-500/40 transition-all duration-300 flex flex-col";
                    card.innerHTML = \`
                        <img src="\${item.image}" alt="\${item.title}" class="w-full h-48 object-cover opacity-80 bg-slate-800">
                        <div class="p-6 flex-grow flex flex-col justify-between">
                            <div>
                                <h3 class="text-xl font-bold text-slate-100 mb-1">\${item.title}</h3>
                                <p class="text-amber-400 font-medium text-sm">\${item.votes} Votes</p>
                            </div>
                            <button onclick="castVote('\${item.id}')" class="mt-6 w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg transition-colors shadow-md shadow-amber-500/10">
                                Cast Vote
                            </button>
                        </div>
                    \`;
                    grid.appendChild(card);
                });
            } catch (err) {
                console.error("Failed to load records:", err);
            }
        }

        async function castVote(competitorId) {
            try {
                const response = await fetch('/api/vote', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ competitorId, voterToken })
                });
                
                const result = await response.json();
                
                if (response.ok) {
                    showNotification(result.message, false);
                } else {
                    showNotification(result.message, true);
                }
                
                loadCompetitors();
            } catch (error) {
                showNotification("Network error. Unable to connect to server.", true);
            }
        }

        loadCompetitors();
    </script>
</body>
</html>
    `);
});

app.listen(PORT, () => {
    console.log("==================================================");
    console.log(" Vesak Voting App is live at: http://localhost:" + PORT);
    console.log("==================================================");
});