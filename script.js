let playerName = '';
let startTime = 0;
let carPosition = 0;
let isGameRunning = false;
const FINISH_LINE = 370; // Posisi x untuk garis finish (400px lebar track - 30px lebar mobil)
const MOVE_AMOUNT = 15; // Jarak pergerakan mobil setiap kali tombol ditekan
let highScores = JSON.parse(localStorage.getItem('carRacerScores')) || [];

// --- Fungsi Utama Game ---

function startGame() {
    // 1. Ambil Nama Pemain
    const nameInput = document.getElementById('player-name');
    playerName = nameInput.value.trim();

    if (playerName === '') {
        alert('Mohon masukkan nama Anda untuk memulai balapan!');
        return;
    }

    // 2. Sembunyikan Start Screen, Tampilkan Game
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('game-container').classList.remove('hidden');
    document.getElementById('score-board').classList.add('hidden');

    // 3. Inisialisasi Game
    carPosition = 0;
    document.getElementById('car').style.left = carPosition + 'px';
    document.getElementById('timer').textContent = '0.000';
    startTime = performance.now(); // Mulai hitungan waktu
    isGameRunning = true;

    // 4. Tambahkan event listener untuk tombol Spasi/Spacebar
    document.addEventListener('keydown', handleKeyPress);
}

function handleKeyPress(event) {
    // Cek jika tombol yang ditekan adalah Spasi (keyCode 32 atau code 'Space')
    if (isGameRunning && (event.keyCode === 32 || event.code === 'Space')) {
        event.preventDefault(); // Mencegah scrolling halaman saat Spasi ditekan
        moveCar();
    }
}

function moveCar() {
    if (!isGameRunning) return;

    // 1. Pindahkan mobil
    carPosition += MOVE_AMOUNT;
    document.getElementById('car').style.left = carPosition + 'px';

    // 2. Update waktu
    const elapsed = performance.now() - startTime;
    document.getElementById('timer').textContent = (elapsed / 1000).toFixed(3);

    // 3. Cek Garis Finish
    if (carPosition >= FINISH_LINE) {
        finishGame(elapsed);
    }
}

function finishGame(timeElapsed) {
    isGameRunning = false;
    document.removeEventListener('keydown', handleKeyPress);

    // 1. Hitung dan Simpan Skor
    const finalTime = (timeElapsed / 1000).toFixed(3);
    const newScore = {
        name: playerName,
        time: parseFloat(finalTime)
    };

    highScores.push(newScore);
    updateHighScores();

    // 2. Tampilkan Score Board
    document.getElementById('game-container').classList.add('hidden');
    document.getElementById('score-board').classList.remove('hidden');

    alert(`Selamat, ${playerName}! Anda menyelesaikan balapan dalam ${finalTime} detik.`);
}

function updateHighScores() {
    // 1. Urutkan skor dari yang tercepat (waktu terendah)
    highScores.sort((a, b) => a.time - b.time);

    // Batasi skor tertinggi (misalnya, 10 teratas)
    highScores = highScores.slice(0, 10);

    // 2. Simpan ke Local Storage agar tetap ada setelah browser ditutup
    localStorage.setItem('carRacerScores', JSON.stringify(highScores));

    // 3. Tampilkan di tabel
    const tableBody = document.querySelector('#high-scores tbody');
    tableBody.innerHTML = ''; // Bersihkan tabel lama

    highScores.forEach((score, index) => {
        const row = tableBody.insertRow();
        row.insertCell().textContent = index + 1; // Peringkat
        row.insertCell().textContent = score.name;
        row.insertCell().textContent = score.time.toFixed(3);
    });
}

function resetGame() {
    // Kembali ke layar mulai
    document.getElementById('score-board').classList.add('hidden');
    document.getElementById('start-screen').classList.remove('hidden');
    document.getElementById('player-name').value = playerName; // Pertahankan nama
    updateHighScores(); // Pastikan skor terbaru ditampilkan saat kembali
}

// Panggil fungsi ini saat pertama kali halaman dimuat untuk menampilkan skor lama (jika ada)
updateHighScores();