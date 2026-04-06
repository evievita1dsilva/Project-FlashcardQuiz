//LOCALSTORAGE HELPERS
function getDecks() {
  return JSON.parse(localStorage.getItem('decks')) || [];
}

function saveDecks(decks) {
  localStorage.setItem('decks', JSON.stringify(decks));
}

//HOME PAGE 
if (window.location.pathname.includes('index') || window.location.pathname === '/') {

  const createDeckBtn = document.getElementById('createDeckBtn');
  const deckNameInput = document.getElementById('deckName');
  const deckList = document.getElementById('deckList');

  //Render all decks on screen
  function renderDecks() {
    const decks = getDecks();
    deckList.innerHTML = '';

    if (decks.length === 0) {
      deckList.innerHTML = '<p class="empty-state">No decks yet. Create your first deck! 🚀</p>';
      return;
    }

    decks.forEach((deck, index) => {
      const div = document.createElement('div');
      div.classList.add('deck-card');
      div.innerHTML = `
        <div>
          <h3>${deck.name}</h3>
          <span>${deck.cards.length} card${deck.cards.length !== 1 ? 's' : ''}</span>
        </div>
        <div class="deck-card-actions">
          <button class="open-btn" onclick="openDeck(${index})">Open</button>
          <button class="delete-btn" onclick="deleteDeck(${index})">Delete</button>
        </div>
      `;
      deckList.appendChild(div);
    });
  }

  //Create a new deck
  createDeckBtn.addEventListener('click', () => {
    const name = deckNameInput.value.trim();

    if (!name) {
      alert('Please enter a deck name!');
      return;
    }

    const decks = getDecks();
    decks.push({ name, cards: [] });
    saveDecks(decks);

    deckNameInput.value = '';
    renderDecks();
  });

  // Enter key OUTSIDE the click handler
  deckNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') createDeckBtn.click();
  });

  // Open a deck
  function openDeck(index) {
    localStorage.setItem('currentDeck', index);
    window.location.href = 'deck.html';
  }

  // Delete a deck
  function deleteDeck(index) {
    if (!confirm('Delete this deck?')) return;
    const decks = getDecks();
    decks.splice(index, 1);
    saveDecks(decks);
    renderDecks();
  }

  window.openDeck = openDeck;
  window.deleteDeck = deleteDeck;

  renderDecks();
}

//DECK PAGE
if (window.location.pathname.includes('deck') && !window.location.pathname.includes('quiz')) {

  const deckIndex = localStorage.getItem('currentDeck');
  const deckTitle = document.getElementById('deckTitle');
  const questionInput = document.getElementById('questionInput');
  const answerInput = document.getElementById('answerInput');
  const addCardBtn = document.getElementById('addCardBtn');
  const cardList = document.getElementById('cardList');
  const startQuizBtn = document.getElementById('startQuizBtn');

  // Show deck name
  const initialDecks = getDecks();
  deckTitle.textContent = initialDecks[deckIndex].name;

  // Render all cards
  function renderCards() {
    const decks = getDecks();
    const deck = decks[deckIndex];
    cardList.innerHTML = '';

    if (deck.cards.length === 0) {
      cardList.innerHTML = '<p class="empty-state">No cards yet. Add your first card! 🃏</p>';
      return;
    }

    deck.cards.forEach((card, index) => {
      const div = document.createElement('div');
      div.classList.add('flash-card-item');
      div.innerHTML = `
        <div class="card-content">
          <p><span>Q:</span> ${card.question}</p>
          <p><span>A:</span> ${card.answer}</p>
        </div>
        <button class="delete-btn" onclick="deleteCard(${index})">Delete</button>
      `;
      cardList.appendChild(div);
    });
  }

  // Add a new card
  addCardBtn.addEventListener('click', () => {
    const question = questionInput.value.trim();
    const answer = answerInput.value.trim();

    if (!question || !answer) {
      alert('Please enter both a question and answer!');
      return;
    }

    const decks = getDecks();
    decks[deckIndex].cards.push({ question, answer });
    saveDecks(decks);

    questionInput.value = '';
    answerInput.value = '';
    renderCards();
  });

  // Enter key to add card
  answerInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addCardBtn.click();
  });

  // Delete a card
  function deleteCard(cardIndex) {
    if (!confirm('Delete this card?')) return;
    const decks = getDecks();
    decks[deckIndex].cards.splice(cardIndex, 1);
    saveDecks(decks);
    renderCards();
  }

  // Start quiz
  startQuizBtn.addEventListener('click', () => {
    const decks = getDecks();
    const deck = decks[deckIndex];

    if (deck.cards.length === 0) {
      alert('Add at least one card before starting the quiz!');
      return;
    }

    window.location.href = 'quiz.html';
  });

  window.deleteCard = deleteCard;

  renderCards();
}

//QUIZ PAGE
if (window.location.pathname.includes('quiz')) {

  const deckIndex = localStorage.getItem('currentDeck');
  const decks = getDecks();
  const deck = decks[deckIndex];

  const quizDeckTitle = document.getElementById('quizDeckTitle');
  const flipCard = document.getElementById('flipCard');
  const questionText = document.getElementById('questionText');
  const answerText = document.getElementById('answerText');
  const cardProgress = document.getElementById('cardProgress');
  const correctBtn = document.getElementById('correctBtn');
  const wrongBtn = document.getElementById('wrongBtn');
  const answerBtns = document.getElementById('answerBtns');
  const scoreSummary = document.getElementById('scoreSummary');
  const scoreText = document.getElementById('scoreText');
  const retryBtn = document.getElementById('retryBtn');
  const flipHint = document.querySelector('.flip-hint');
  const wrongAnswers = document.getElementById('wrongAnswers');
  const wrongList = document.getElementById('wrongList');

  let cards = [];
  let currentIndex = 0;
  let score = 0;
  let isFlipped = false;
  let wrongCards = [];

  quizDeckTitle.textContent = deck.name;

  // Shuffle cards
  function shuffleCards(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Load a card
  function loadCard() {
    const card = cards[currentIndex];

    isFlipped = false;
    flipCard.classList.remove('flipped');

    questionText.textContent = card.question;
    answerText.textContent = card.answer;
    cardProgress.textContent = `Card ${currentIndex + 1} of ${cards.length}`;

    answerBtns.style.display = 'none';
    flipHint.style.display = 'block';
  }

  // Flip card
  flipCard.addEventListener('click', () => {
    if (isFlipped) return;
    isFlipped = true;
    flipCard.classList.add('flipped');
    answerBtns.style.display = 'flex';
    flipHint.style.display = 'none';
  });

  // Correct
  correctBtn.addEventListener('click', () => {
    score++;
    nextCard();
  });

  // Wrong 
  wrongBtn.addEventListener('click', () => {
    wrongCards.push(cards[currentIndex]);
    nextCard();
  });

  // Next card or show summary
  function nextCard() {
    currentIndex++;
    if (currentIndex >= cards.length) {
      showSummary();
    } else {
      loadCard();
    }
  }

  // Show summary
  function showSummary() {
    // Hide quiz elements
    flipCard.style.display = 'none';
    answerBtns.style.display = 'none';
    flipHint.style.display = 'none';
    cardProgress.style.display = 'none';

    // Show score box
    scoreSummary.style.display = 'flex';

    const percent = Math.round((score / cards.length) * 100);
    scoreText.textContent = `You got ${score} out of ${cards.length} correct! (${percent}%)`;

    if (percent === 100) {
      scoreSummary.style.background = '#d1fae5';
      scoreText.textContent = '🏆 Perfect Score! ' + scoreText.textContent;
    } else if (percent >= 60) {
      scoreSummary.style.background = '#fef9c3';
      scoreText.textContent = '👍 Good Job! ' + scoreText.textContent;
    } else {
      scoreSummary.style.background = '#fee2e2';
      scoreText.textContent = '💪 Keep Practicing! ' + scoreText.textContent;
    }

    // Show wrong cards separately
    wrongList.innerHTML = '';

    if (wrongCards.length === 0) {
      wrongAnswers.style.display = 'none';
    } else {
      wrongAnswers.style.display = 'block';
      wrongCards.forEach(card => {
        const div = document.createElement('div');
        div.classList.add('wrong-card-item');
        div.innerHTML = `
          <p class="wrong-q">❓ ${card.question}</p>
          <p class="wrong-a">✅ ${card.answer}</p>
        `;
        wrongList.appendChild(div);
      });
    }
  }

  //Retry — full reset 
  retryBtn.addEventListener('click', () => {
    score = 0;
    currentIndex = 0;
    wrongCards = [];
    wrongList.innerHTML = '';
    cards = shuffleCards(deck.cards);

    // Show quiz elements
    flipCard.style.display = 'block';
    flipHint.style.display = 'block';
    cardProgress.style.display = 'block';

    // Hide summary and wrong answers
    scoreSummary.style.display = 'none';
    wrongAnswers.style.display = 'none';

    loadCard();
  });

  // Start quiz
  cards = shuffleCards(deck.cards);
  loadCard();
}