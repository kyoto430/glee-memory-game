let difficulty = 'easy';
let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let currentPlayer = 'player';
let playerScore = 0;
let botScore = 0;
let isProcessing = false;
let botMemory = [];

const emojis = [
  'images/1.png',
  'images/2.png',
  'images/3.png',
  'images/4.png',
  'images/5.png',
  'images/6.png',
  'images/7.png',
  'images/8.png',
  'images/9.png',
  'images/10.png',
  'images/11.png',
  'images/12.png',
];

const difficultySettings = {
  easy: { pairs: 8, grid: 'easy' },
  medium: { pairs: 10, grid: 'medium' },
  hard: { pairs: 12, grid: 'hard' },
};

function startGame(selectedDifficulty) {
  difficulty = selectedDifficulty;
  document.getElementById('difficulty-screen').classList.remove('active');
  document.getElementById('game-screen').classList.add('active');

  initGame();
}

function initGame() {
  const settings = difficultySettings[difficulty];
  const gameBoard = document.getElementById('game-board');
  gameBoard.className = `game-board ${settings.grid}`;
  gameBoard.innerHTML = '';

  cards = [];
  flippedCards = [];
  matchedPairs = 0;
  currentPlayer = 'player';
  playerScore = 0;
  botScore = 0;
  isProcessing = false;
  botMemory = [];

  updateScores();
  updateTurn();

  const selectedEmojis = emojis.slice(0, settings.pairs);
  const cardValues = [...selectedEmojis, ...selectedEmojis];
  const shuffledCards = shuffle(cardValues);

  shuffledCards.forEach((imagePath, index) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.value = imagePath;
    card.dataset.index = index;
    card.innerHTML = `<span class="card-back"><img src="${imagePath}" alt="card"></span>`;
    card.addEventListener('click', () => flipCard(card));
    gameBoard.appendChild(card);
    cards.push(card);
  });
}

function shuffle(array) {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

function flipCard(card) {
  if (isProcessing || currentPlayer !== 'player') return;
  if (card.classList.contains('flipped') || card.classList.contains('matched'))
    return;
  if (flippedCards.length >= 2) return;

  card.classList.add('flipped');
  flippedCards.push(card);

  if (flippedCards.length === 2) {
    isProcessing = true;
    setTimeout(checkMatch, 1000);
  }
}

function checkMatch() {
  const [card1, card2] = flippedCards;
  const isMatch = card1.dataset.value === card2.dataset.value;

  if (isMatch) {
    card1.classList.add('matched');
    card2.classList.add('matched');
    matchedPairs++;

    if (currentPlayer === 'player') {
      playerScore++;
    } else {
      botScore++;
    }

    updateScores();

    if (matchedPairs === difficultySettings[difficulty].pairs) {
      setTimeout(endGame, 500);
      flippedCards = [];
      isProcessing = false;
      return;
    }
  } else {
    card1.classList.add('wrong');
    card2.classList.add('wrong');

    setTimeout(() => {
      card1.classList.remove('flipped', 'wrong');
      card2.classList.remove('flipped', 'wrong');
    }, 500);
  }

  if (currentPlayer === 'player') {
    botMemory.push({
      index1: parseInt(card1.dataset.index),
      value1: card1.dataset.value,
      index2: parseInt(card2.dataset.index),
      value2: card2.dataset.value,
    });
  }

  flippedCards = [];
  isProcessing = false;

  switchTurn();
}

function switchTurn() {
  currentPlayer = currentPlayer === 'player' ? 'bot' : 'player';
  updateTurn();

  if (currentPlayer === 'bot') {
    setTimeout(botTurn, 1500);
  }
}

function botTurn() {
  if (isProcessing) return;

  const availableCards = cards.filter(
    (card) =>
      !card.classList.contains('matched') && !card.classList.contains('flipped')
  );

  if (availableCards.length === 0) return;

  let card1, card2;

  const memoryChance =
    difficulty === 'easy' ? 0.5 : difficulty === 'medium' ? 0.7 : 0.9;

  if (Math.random() < memoryChance && botMemory.length > 0) {
    for (let memory of botMemory) {
      if (memory.value1 === memory.value2) {
        const c1 = cards[memory.index1];
        const c2 = cards[memory.index2];

        if (
          !c1.classList.contains('matched') &&
          !c2.classList.contains('matched')
        ) {
          card1 = c1;
          card2 = c2;
          break;
        }
      }
    }
  }

  if (!card1) {
    card1 = availableCards[Math.floor(Math.random() * availableCards.length)];
    const remaining = availableCards.filter((c) => c !== card1);
    card2 = remaining[Math.floor(Math.random() * remaining.length)];
  }

  isProcessing = true;
  card1.classList.add('flipped');
  flippedCards.push(card1);

  setTimeout(() => {
    card2.classList.add('flipped');
    flippedCards.push(card2);
    setTimeout(checkMatch, 1000);
  }, 800);
}

function updateScores() {
  document.getElementById('player-score').textContent = playerScore;
  document.getElementById('bot-score').textContent = botScore;
}

function updateTurn() {
  const turnText = document.getElementById('turn-text');
  turnText.textContent =
    currentPlayer === 'player' ? 'Your turn!' : 'AI turn...';
  turnText.style.color = currentPlayer === 'player' ? '#667eea' : '#f5576c';
}

function endGame() {
  document.getElementById('game-screen').classList.remove('active');
  document.getElementById('result-screen').classList.add('active');

  const resultTitle = document.getElementById('result-title');
  const resultStats = document.getElementById('result-stats');

  let winner;
  if (playerScore > botScore) {
    winner = 'player';
  } else if (botScore > playerScore) {
    winner = 'bot';
  } else {
    winner = 'draw';
  }

  if (winner === 'player') {
    resultTitle.textContent = '🎉 You won!';
    resultTitle.style.color = '#FFD527';
  } else if (winner === 'bot') {
    resultTitle.textContent = '😔 You lost!';
    resultTitle.style.color = '#dc3545';
  } else {
    resultTitle.textContent = '🤝 Draw!';
    resultTitle.style.color = '#054FF0';
  }

  resultStats.innerHTML = `
        <p><strong>Your score:</strong> ${playerScore} pairs</p>
        <p><strong>AI score:</strong> ${botScore} pairs</p>
        <p><strong>Total pairs:</strong> ${difficultySettings[difficulty].pairs}</p>
    `;
}

function restartGame() {
  document.getElementById('game-screen').classList.remove('active');
  document.getElementById('difficulty-screen').classList.add('active');
}
