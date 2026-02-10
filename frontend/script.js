// script.js - Frontend JavaScript for Ting

const API_BASE = 'http://localhost:5000/api';
// Utility functions
function getToken() {
  return localStorage.getItem('token');
}

function setToken(token) {
  localStorage.setItem('token', token);
}

function removeToken() {
  localStorage.removeItem('token');
}

function isLoggedIn() {
  return !!getToken();
}

function redirectToLogin() {
  window.location.href = 'index.html';
}

function redirectToFeed() {
  window.location.href = 'feed.html';
}

// Enter Button
if (document.getElementById('enterBtn')) {
  document.getElementById('enterBtn').addEventListener('click', () => {
    // Simulate login or just redirect
    setToken('dummy-token'); // For demo, set a dummy token
    redirectToFeed();
  });
}

// Login Form - removed
// Register Form - removed

// Logout
if (document.getElementById('logout')) {
  document.getElementById('logout').addEventListener('click', () => {
    removeToken();
    redirectToLogin();
  });
}

// Check if user is logged in before loading feed
if (document.getElementById('posts')) {
  const isLoggedIn = localStorage.getItem('ting_loggedIn');
  if (!isLoggedIn) {
    window.location.href = 'login.html';
  } else {
    loadSuggestions();
    loadVideos();
    loadStories();
    loadPosts();
  }
}

function showSection(section) {
  // Hide all sections
  document.querySelectorAll('.feed > div').forEach(div => div.style.display = 'none');
  if (section === 'home') {
    document.getElementById('stories').style.display = 'block';
    document.getElementById('posts').style.display = 'block';
    document.getElementById('videos').style.display = 'block';
  } else if (section === 'video') {
    document.getElementById('videos').style.display = 'block';
  } else if (section === 'story') {
    document.getElementById('stories').style.display = 'block';
  } else if (section === 'messages') {
    window.location.href = 'messages.html';
  } else if (section === 'profile') {
    window.location.href = 'profile.html';
  }
}

// Logout function
function logout() {
  if (confirm('Are you sure you want to logout? 🚪')) {
    localStorage.removeItem('ting_loggedIn');
    localStorage.removeItem('ting_currentUser');
    alert('Logged out successfully! 👋');
    window.location.href = 'index.html';
  }
}

async function loadPosts() {
  let posts = [];
  try {
    const res = await fetch(`${API_BASE}/posts`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    });
    if (res.ok) posts = await res.json();
  } catch (err) { console.log('Server offline, loading samples...'); }

    // Add sample posts for demo
    const samplePosts = [
      {
        _id: 'sample1',
        user: { username: 'Harsha' },
        content: 'Hello everyone! This is a normal post to showcase the features. Hope you\'re all having a great day! 🌟',
        image: 'https://www.bing.com/ck/a?!&&p=ac806fb25d04722022fdd22e620fa77888f807ce5c8a5051be4203c0a8b7ca14JmltdHM9MTc3MDI0OTYwMA&ptn=3&ver=2&hsh=4&fclid=0b6ffd68-6b18-6d40-3fc8-ebb96aa16ccc&u=a1L2ltYWdlcy9zZWFyY2g_cT13YXRlcmZhbGwraW1hZ2VzJmlkPUZCMEU4Q0Q1RjUxNEUxNEEwMEU5QkRCNTg0RjdEM0U1MEMwRTlBRTUmRk9STT1JQUNGSVI&ntb=1',
        video: null,
        likes: [],
        comments: []
      },
      {
        _id: 'sample2',
        user: { username: 'Rithika' },
        content: 'Beautiful sunset today! Nature is amazing. 📸 #SunsetVibes',
        image: 'https://picsum.photos/400/300?random=20',
        video: null,
        likes: [],
        comments: []
      }
    ];
    posts = [...samplePosts, ...posts];
    const postsDiv = document.getElementById('posts');
    postsDiv.innerHTML = '';
    posts.forEach(post => {
      const postDiv = document.createElement('div');
      postDiv.className = 'post';
      let commentsHtml = '';
      post.comments.forEach(comment => {
        commentsHtml += `<div class="comment"><strong>${comment.user.username}:</strong> ${comment.content}</div>`;
      });
      postDiv.innerHTML = `
        <h3>${post.user.username}</h3>
        <p>${post.content}</p>
        ${post.image ? (post.image.startsWith('http') ? `<img src="${post.image}" alt="Post image">` : `<img src="http://localhost:5000/${post.image}" alt="Post image">`) : ''}
        ${post.video ? (post.video.startsWith('http') ? `<video controls><source src="${post.video}" type="video/mp4"></video>` : `<video controls><source src="http://localhost:5000/${post.video}" type="video/mp4"></video>`) : ''}
        <div class="post-actions">
          <div class="action-item">
            <button class="like-btn" id="post-like-${post._id}" onclick="likePost('${post._id}')">🤍 (${post.likes.length})</button>
            <span class="action-label">Like</span>
          </div>
          <div class="action-item">
            <button onclick="sharePost('${post._id}')">➡️</button>
            <span class="action-label">Share</span>
          </div>
          <div class="action-item">
            <button onclick="commentPost('${post._id}')">💬</button>
            <span class="action-label">Comment</span>
          </div>
        </div>
        <div class="comments">${commentsHtml}</div>
        <div class="comment-form" id="comment-form-${post._id}" style="display:none;">
          <input type="text" id="comment-input-${post._id}" placeholder="Add a comment...">
          <button onclick="submitComment('${post._id}')">Post</button>
        </div>
      `;
      postsDiv.appendChild(postDiv);
    });
}

async function loadStories() {
  const stories = [
    { user: { username: 'Harsha', profilePic: '👦' } },
    { user: { username: 'Rithika', profilePic: '👧' } },
    { user: { username: 'Yamini', profilePic: '👩' } },
    { user: { username: 'Yuva', profilePic: '👨' } },
    { user: { username: 'Nasreen', profilePic: '👩‍🦰' } }
  ];
  const storiesDiv = document.getElementById('stories');
  storiesDiv.innerHTML = '<h2>Stories</h2><div class="stories-container">';
  stories.forEach(story => {
    const storyDiv = document.createElement('div');
    storyDiv.className = 'story';
    storyDiv.innerHTML = `
      <div class="story-circle">${story.user.profilePic}</div>
      <p>${story.user.username}</p>
    `;
    storiesDiv.querySelector('.stories-container').appendChild(storyDiv);
  });
  storiesDiv.innerHTML += '</div>';
}

async function loadSuggestions() {
  const suggestions = [
    { username: 'Harsha', profilePic: '👤' },
    { username: 'Rithika', profilePic: '👤' },
    { username: 'Yamini', profilePic: '👤' },
    { username: 'Yuva', profilePic: '👤' },
    { username: 'Nasreen', profilePic: '👤' },
    { username: 'Laks', profilePic: '👤' },
    { username: 'Sam', profilePic: '👤' },
    { username: 'Subhi', profilePic: '👤' },
    { username: 'Menaka', profilePic: '👤' }
  ];
  const suggestionsDiv = document.getElementById('suggestions');
  suggestionsDiv.innerHTML = `
    <h2>People You May Know</h2>
    <div class="friend-search">
      <input type="text" id="friendSearchInput" placeholder="Search users by name...">
      <button onclick="sendFriendRequestTo(document.getElementById('friendSearchInput').value)">Add</button>
    </div>
  `;
  suggestions.forEach(user => {
    const suggestionDiv = document.createElement('div');
    suggestionDiv.className = 'suggestion';
    suggestionDiv.innerHTML = `
      <div class="profile-pic">${user.profilePic}</div>
      <p>${user.username}</p>
      <button onclick="sendFriendRequest('${user.username}')">Add Friend</button>
    `;
    suggestionsDiv.appendChild(suggestionDiv);
  });
}

async function loadVideos() {
  const videosDiv = document.getElementById('videos');
  videosDiv.innerHTML = '<h2>Videos 🎬</h2><div class="videos-container"></div>';
  
  // Sample videos
  const videos = [
    {
      _id: 'video1',
      user: { username: 'Harsha' },
      content: 'Nature walk in the morning! 🌿 Beautiful sunrise and fresh air. #NatureLovers',
      videoUrl: 'https://media.w3.org/2016/07/sample-small.webm',
      thumbnail: 'https://picsum.photos/400/300?random=30',
      likes: 3,
      liked: false
    },
    {
      _id: 'video2',
      user: { username: 'Rithika' },
      content: 'Quick workout routine! 💪 Get fit in 10 minutes #FitnessGoals',
      videoUrl: 'https://media.w3.org/2016/07/sample-small.webm',
      thumbnail: 'https://picsum.photos/400/300?random=31',
      likes: 2,
      liked: false
    },
    {
      _id: 'video3',
      user: { username: 'Yuva' },
      content: 'Cooking delicious pasta! 🍝 Easy recipe for everyone #FoodBlog',
      videoUrl: 'https://media.w3.org/2016/07/sample-small.webm',
      thumbnail: 'https://picsum.photos/400/300?random=32',
      likes: 1,
      liked: false
    }
  ];
  
  const container = videosDiv.querySelector('.videos-container');
  videos.forEach(video => {
    const videoDiv = document.createElement('div');
    videoDiv.className = 'video-item';
    videoDiv.innerHTML = `
      <div class="video-card">
        <div class="video-thumbnail">
          <img src="${video.thumbnail}" alt="Video thumbnail">
          <button class="play-btn" onclick="toggleVideoPlay('${video._id}')">▶️</button>
        </div>
        <div class="video-info">
          <h4>${video.user.username}</h4>
          <p>${video.content}</p>
          <div class="video-actions">
            <button class="like-btn" id="like-btn-${video._id}" onclick="toggleLikeVideo('${video._id}')">${video.liked ? '💕 Liked' : '💕'} (${video.likes})</button>
          </div>
        </div>
        <video id="video-${video._id}" style="display: none; width: 100%; max-height: 400px;" controls>
          <source src="${video.videoUrl}" type="video/webm">
          Your browser does not support the video tag.
        </video>
      </div>
    `;
    container.appendChild(videoDiv);
  });
}

async function sendFriendRequest(username) {
  // Simulate adding friend
  let friends = JSON.parse(localStorage.getItem('friends') || '[]');
  if (!friends.includes(username)) {
    friends.push(username);
    localStorage.setItem('friends', JSON.stringify(friends));
    alert(`Friend request sent to ${username}`);
    loadChatList();
  } else {
    alert('Already friends');
  }
}

// Load Messages
if (document.getElementById('chat-list')) {
  if (!isLoggedIn()) {
    redirectToLogin();
  } else {
    loadChatList();
  }
}

function loadChatList() {
  const friends = JSON.parse(localStorage.getItem('friends') || '[]');
  const chatListDiv = document.getElementById('chat-list');
  chatListDiv.innerHTML = '<h3>Your Chats</h3>';
  friends.forEach(friend => {
    const chatDiv = document.createElement('div');
    chatDiv.className = 'chat-item';
    chatDiv.innerHTML = `<p onclick="openChat('${friend}')">${friend}</p>`;
    chatListDiv.appendChild(chatDiv);
  });
}

function openChat(friend) {
  document.getElementById('chat-with').textContent = `Chat with ${friend}`;
  document.getElementById('chat-box').style.display = 'block';
  // Load messages if any
  const messagesDiv = document.getElementById('messages');
  messagesDiv.innerHTML = ''; // Clear
}

function sendMessage() {
  const input = document.getElementById('message-input');
  const message = input.value.trim();
  if (message) {
    const messagesDiv = document.getElementById('messages');
    messagesDiv.innerHTML += `<p>You: ${message}</p>`;
    input.value = '';
  }
}

function copyLink() {
  const link = document.getElementById('inviteLink');
  link.select();
  document.execCommand('copy');
  alert('Link copied to clipboard!');
}

// Load Profile
if (document.getElementById('profile')) {
  if (!isLoggedIn()) {
    redirectToLogin();
  } else {
    loadProfile();
  }
}

async function loadProfile() {
  try {
    const userId = JSON.parse(atob(getToken().split('.')[1])).id; // decode token to get id
    const res = await fetch(`${API_BASE}/users/${userId}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    });
    const user = await res.json();
    const profileDiv = document.getElementById('profile');
    profileDiv.innerHTML = `
      <img src="http://localhost:5000/${user.profilePic || 'default-profile.png'}" alt="Profile Pic" style="width:100px; height:100px; border-radius:50%;">
      <p><strong>Username:</strong> ${user.username}</p>
      <p><strong>Email:</strong> ${user.email}</p>
      <p><strong>Bio:</strong> ${user.bio || 'No bio'}</p>
      <p><strong>Followers:</strong> ${user.followers.length}</p>
      <p><strong>Following:</strong> ${user.following.length}</p>
    `;
    loadUserPosts(userId);
  } catch (err) {
    console.error('Failed to load profile', err);
  }
}

async function loadUserPosts(userId) {
  try {
    const res = await fetch(`${API_BASE}/posts/user/${userId}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    });
    const posts = await res.json();
    const postsDiv = document.getElementById('user-posts');
    postsDiv.innerHTML = '<h3>Your Posts</h3>';
    posts.forEach(post => {
      const postDiv = document.createElement('div');
      postDiv.className = 'post';
      postDiv.innerHTML = `
        <p>${post.content}</p>
        ${post.image ? `<img src="http://localhost:5000/${post.image}" alt="Post image">` : ''}
        ${post.video ? `<video controls><source src="http://localhost:5000/${post.video}" type="video/mp4"></video>` : ''}
      `;
      postsDiv.appendChild(postDiv);
    });
  } catch (err) {
    console.error('Failed to load user posts', err);
  }
}

// Create Post
if (document.getElementById('postForm')) {
  if (!isLoggedIn()) {
    redirectToLogin();
  } else {
    document.getElementById('postForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const image = document.getElementById('image').files[0];

      const formData = new FormData();
      formData.append('content', 'New Post');
      formData.append('type', 'post');
      if (image) formData.append('image', image);

      try {
        const res = await fetch(`${API_BASE}/posts`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${getToken()}` },
          body: formData
        });
        if (res.ok) {
          alert('Photo added!');
          window.location.href = 'feed.html';
        } else {
          alert('Failed to add photo');
        }
      } catch (err) {
        alert('Error adding photo');
      }
    });
  }
}

// Create Story
if (document.getElementById('storyForm')) {
  if (!isLoggedIn()) {
    redirectToLogin();
  } else {
    document.getElementById('storyForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const image = document.getElementById('image').files[0];

      const formData = new FormData();
      formData.append('content', 'New Story');
      if (image) formData.append('image', image);

      try {
        const res = await fetch(`${API_BASE}/stories`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${getToken()}` },
          body: formData
        });
        if (res.ok) {
          alert('Story added!');
          window.location.href = 'feed.html';
        } else {
          alert('Failed to add story');
        }
      } catch (err) {
        alert('Error adding story');
      }
    });
  }
}

// Placeholder functions for like and comment
async function likePost(postId) {
  const button = event.target.closest('button');
  const isLiked = button.classList.contains('liked');
  
  if (isLiked) {
    button.classList.remove('liked');
    const currentText = button.innerHTML;
    const count = parseInt(currentText.match(/\d+/)[0]);
    button.innerHTML = '🤍 (' + (count - 1) + ')';
  } else {
    button.classList.add('liked');
    const currentText = button.innerHTML;
    const count = parseInt(currentText.match(/\d+/)[0]);
    button.innerHTML = '💕 Liked (' + (count + 1) + ')';
  }
  
  try {
    const res = await fetch(`${API_BASE}/posts/${postId}/like`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${getToken()}` }
    });
    const data = await res.json();
    if (!res.ok) {
      console.log('Like updated locally');
    }
  } catch (err) {
    console.log('Like updated locally');
  }
}

// Toggle like for videos
function toggleLikeVideo(videoId) {
  const button = document.getElementById(`like-btn-${videoId}`);
  const isLiked = button.classList.contains('liked');
  
  if (isLiked) {
    button.classList.remove('liked');
    const count = parseInt(button.textContent.match(/\d+/)[0]);
    button.innerHTML = '💕 (' + (count - 1) + ')';
  } else {
    button.classList.add('liked');
    const count = parseInt(button.textContent.match(/\d+/)[0]);
    button.innerHTML = '💕 Liked (' + (count + 1) + ')';
  }
}

// Toggle video play
function toggleVideoPlay(videoId) {
  const video = document.getElementById(`video-${videoId}`);
  const card = video.closest('.video-card');
  const thumbnail = card.querySelector('.video-thumbnail');
  
  if (video.style.display === 'none') {
    video.style.display = 'block';
    thumbnail.style.display = 'none';
    video.play();
  } else {
    video.style.display = 'none';
    thumbnail.style.display = 'block';
    video.pause();
  }
}

async function sharePost(postId) {
  alert('Post shared successfully! ➡️');
}

function commentPost(postId) {
  const form = document.getElementById(`comment-form-${postId}`);
  form.style.display = form.style.display === 'none' ? 'block' : 'none';
}

async function submitComment(postId) {
  const input = document.getElementById(`comment-input-${postId}`);
  const content = input.value.trim();
  if (!content) return;
  try {
    const res = await fetch(`${API_BASE}/posts/${postId}/comment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`
      },
      body: JSON.stringify({ content })
    });
    if (res.ok) {
      input.value = '';
      loadPosts(); // reload to show new comment
    } else {
      alert('Failed to comment');
    }
  } catch (err) {
    alert('Error commenting');
  }
}

// Send a friend request to a target user (stores incoming request for the target)
function sendFriendRequestTo(targetName) {
  const trimmed = (targetName || '').trim();
  if (!trimmed) {
    alert('Enter a username to add');
    return;
  }
    const currentUser = localStorage.getItem('ting_currentUser') || 'You';

  // Store incoming requests for the target under key `incomingRequests_<target>`
  const key = `incomingRequests_${trimmed}`;
  const existing = JSON.parse(localStorage.getItem(key) || '[]');
  // Prevent duplicate requests from same user
  if (existing.find(r => r.from === currentUser)) {
    alert('Friend request already sent');
    return;
  }
  existing.push({ from: currentUser, time: Date.now() });
  localStorage.setItem(key, JSON.stringify(existing));

  // Also store outgoingRequests for current user
  const outKey = `outgoingRequests_${currentUser}`;
  const outExisting = JSON.parse(localStorage.getItem(outKey) || '[]');
  outExisting.push({ to: trimmed, time: Date.now() });
  localStorage.setItem(outKey, JSON.stringify(outExisting));

  alert(`Friend request sent to ${trimmed}`);
  // If the current logged-in user is the target, update badge immediately
  const logged = localStorage.getItem('ting_currentUser');
  if (logged && logged === trimmed) {
    updateRequestBadge();
  }
}

// Update messages badge showing number of incoming requests for current user
function updateRequestBadge() {
  const current = localStorage.getItem('ting_currentUser');
  if (!current) return;
  const key = `incomingRequests_${current}`;
  const list = JSON.parse(localStorage.getItem(key) || '[]');
  const badge = document.getElementById('messagesBadge') || document.getElementById('msgBadge');
  if (!badge) return;
  if (list.length > 0) {
    badge.textContent = list.length;
    badge.style.display = 'inline-flex';
  } else {
    badge.style.display = 'none';
  }
}

// Poll for incoming requests periodically to update badge (covers other windows/users)
function startRequestPolling(intervalMs = 2000) {
  updateRequestBadge();
  if (window._requestPoll) clearInterval(window._requestPoll);
  window._requestPoll = setInterval(() => {
    updateRequestBadge();
  }, intervalMs);
}

// Start polling when script loads (if on feed or any page)
document.addEventListener('DOMContentLoaded', function() {
  startRequestPolling(2000);
});