function updateAuthUI(isLoggedIn) {
    document.getElementById('loginBtn').style.display = isLoggedIn ? 'none' : 'inline-block';
    document.getElementById('registerBtn').style.display = isLoggedIn ? 'none' : 'inline-block';
    document.getElementById('profileBtn').style.display = isLoggedIn ? 'inline-block' : 'none';
    document.getElementById('logoutBtn').style.display = isLoggedIn ? 'inline-block' : 'none';
  }
  
  async function register() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    if (!username || !password) {
      alert('Please enter username and password');
      return;
    }
    const steamProfile = prompt('Enter your Steam profile link (optional)');
  
    const res = await fetch('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, steamId: steamProfile || '' })
    });
    const data = await res.json();
    if (res.ok) {
      alert('Registered successfully, now you can login');
      await loginAfterRegister(username, password);
    } else {
      alert(data.error || 'Registration failed');
    }
  }
  
  async function loginAfterRegister(username, password) {
    const res = await fetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, password })
    });
    if (res.ok) {
      updateAuthUI(true);
      loadGames();
    } else alert('Auto login failed after registration.');
  }
  
  async function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    if (!username || !password) {
      alert('Please enter username and password');
      return;
    }
    const res = await fetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, password })
    });
    if (res.ok) {
      updateAuthUI(true);
      alert('Logged in');
      loadGames();
    } else alert('Login failed');
  }
  
  async function logout() {
    await fetch('/auth/logout', { method: 'POST', credentials: 'include' });
    updateAuthUI(false);
    alert('Logged out');
  }
  
  function goToProfile() {
    window.location.href = '/profile.html';
  }
  
  async function loadGames() {
    const games = [
      { id: "10", name: "Counter-Strike" },
      { id: "20", name: "Team Fortress Classic" },
      { id: "1245620", name: "ELDEN RING" },
      { id: "686810", name: "Hell Let Loose" },
      { id: "949230", name: "Cities: Skylines II" },
      { id: "292030", name: "The Witcher 3: Wild Hunt" },
      { id: "1086940", name: "Baldur's Gate 3" }
    ];
  
    const gameList = document.getElementById('game-list');
    gameList.innerHTML = '';
  
    games.forEach(game => {
      const div = document.createElement('div');
      div.classList.add('game-card');
      div.innerHTML = `
        <h3>${game.name}</h3>
        <img src="https://steamcdn-a.akamaihd.net/steam/apps/${game.id}/capsule_184x69.jpg" alt="${game.name}">
        <div class="star-rating" data-gameid="${game.id}">
          ${createStarsHTML(0)}
        </div>
        <textarea placeholder="Write your review here..." rows="3" cols="25" id="review-${game.id}"></textarea>
        <button onclick="submitRating('${game.id}')">Submit Review</button>
      `;
      gameList.appendChild(div);
    });
  
    document.querySelectorAll('.star-rating').forEach(starDiv => {
      starDiv.querySelectorAll('.star').forEach((star, i) => {
        star.addEventListener('click', () => setStarRating(starDiv, i + 1));
      });
    });
  
    const latestReviewRes = await fetch('/ratings/latest', { credentials: 'include' });
    const latestReview = await latestReviewRes.json();
    const latestReviewContainer = document.getElementById('latest-review-content');
    if (latestReview && latestReview.review) {
      latestReviewContainer.innerHTML = `
        <p><strong>Game:</strong> ${latestReview.gameName}</p>
        <p><strong>Rating:</strong> ${latestReview.rating} stars</p>
        <p><strong>Review:</strong> ${latestReview.review}</p>
        <p><em>By user ${latestReview.username}</em></p>
      `;
    } else {
      latestReviewContainer.innerText = 'No reviews yet.';
    }
  }
  
  function createStarsHTML(rating) {
    let html = '';
    for (let i = 1; i <= 5; i++) {
      html += `<span class="star${i <= rating ? ' filled' : ''}">&#9733;</span>`;
    }
    return html;
  }
  
  function setStarRating(starDiv, rating) {
    starDiv.innerHTML = createStarsHTML(rating);
    starDiv.dataset.rating = rating;
  }
  
  function submitRating(gameId) {
    const starDiv = document.querySelector(`.star-rating[data-gameid="${gameId}"]`);
    const rating = parseInt(starDiv.dataset.rating) || 0;
    const review = document.getElementById(`review-${gameId}`).value.trim();
  
    if (rating < 1 || rating > 5) {
      alert('Please select a star rating from 1 to 5.');
      return;
    }
    if (!review) {
      alert('Please write a review.');
      return;
    }
  
    fetch('/ratings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ gameId, rating, review })
    }).then(res => {
      if (res.ok) {
        alert('Review submitted');
        document.getElementById(`review-${gameId}`).value = '';
        setStarRating(starDiv, 0);
        loadGames();
      } else {
        alert('Failed to submit review');
      }
    });
  }
  