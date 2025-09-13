// Initialize sentiment analyzer
const sentiment = new Sentiment();

// Load data from localStorage
function loadData() {
    const data = localStorage.getItem('wellnessData');
    return data ? JSON.parse(data) : [];
}

// Save data to localStorage
function saveData(data) {
    localStorage.setItem('wellnessData', JSON.stringify(data));
}

// Handle check-in form submission
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('moodForm');
    if (form) {
        const moodSlider = document.getElementById('mood');
        const moodValue = document.getElementById('moodValue');
        moodSlider.addEventListener('input', function() {
            moodValue.textContent = this.value;
        });

        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const mood = parseInt(moodSlider.value);
            const notes = document.getElementById('notes').value;
            const sentimentResult = sentiment.analyze(notes);
            const entry = {
                date: new Date().toISOString().split('T')[0],
                mood: mood,
                notes: notes,
                sentiment: sentimentResult.score
            };
            const data = loadData();
            data.push(entry);
            saveData(data);
            document.getElementById('feedback').innerHTML = '<div class="success">Check-in submitted successfully!</div>';
            form.reset();
            moodValue.textContent = '5';
        });
    }

    // Dashboard functionality
    if (document.getElementById('moodChart')) {
        const data = loadData();
        if (data.length > 0) {
            const ctx = document.getElementById('moodChart').getContext('2d');
            const dates = data.map(d => d.date);
            const moods = data.map(d => d.mood);
            new Chart(ctx, {
                type: 'line',
                data: {
                    labels: dates,
                    datasets: [{
                        label: 'Mood Level',
                        data: moods,
                        borderColor: 'rgba(75, 192, 192, 1)',
                        backgroundColor: 'rgba(75, 192, 192, 0.2)',
                    }]
                },
                options: {
                    responsive: true,
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 10
                        }
                    }
                }
            });
        }

        // Generate recommendations
        const recsDiv = document.getElementById('recs');
        if (data.length > 0) {
            const avgMood = data.reduce((sum, d) => sum + d.mood, 0) / data.length;
            let rec = '';
            if (avgMood < 4) {
                rec = 'Consider talking to a counselor. Practice deep breathing exercises.';
            } else if (avgMood < 7) {
                rec = 'Try journaling or going for a walk. Stay connected with friends.';
            } else {
                rec = 'Great job maintaining your wellness! Keep up the positive habits.';
            }
            recsDiv.innerHTML = `<p>${rec}</p>`;
        } else {
            recsDiv.innerHTML = '<p>No data yet. Start with your first check-in!</p>';
        }
    }
});
