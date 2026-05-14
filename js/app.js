(function () {
  const PER_PAGE = 2;

  function init() {
    BlogStore.ensureSeedData();
    renderSharedLayout();

    const page = document.body.dataset.page;
    if (page === 'home') initHomePage();
    if (page === 'detail') initDetailPage();
    if (page === 'login') initLoginPage();
    if (page === 'register') initRegisterPage();
    if (page === 'creator-login') initCreatorLoginPage();
    if (page === 'create-post') initCreatePostPage();
    if (page === 'dashboard') initDashboardPage();
    if (page === 'about') initAboutPage();
    if (page === 'contact') initContactPage();
    if (page === 'profile') initProfilePage();
  }

  function qs(selector, root = document) { return root.querySelector(selector); }
  function qsa(selector, root = document) { return Array.from(root.querySelectorAll(selector)); }

  function escapeHTML(value) {
    return String(value || '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function truncateWords(text, count = 50) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (words.length <= count) return words.join(' ');
    return words.slice(0, count).join(' ') + '...';
  }

  function formatDate(iso) {
    if (!iso) return '';
    try {
      return new Intl.DateTimeFormat('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      }).format(new Date(iso));
    } catch (_) {
      return iso;
    }
  }

  function timeAgo(iso) {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins} min ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} hr ago`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days} day(s) ago`;
    return formatDate(iso);
  }

  function toast(message, type = 'success') {
    if (window.Toastify) {
      Toastify({
        text: message,
        duration: 2500,
        close: true,
        gravity: 'top',
        position: 'right',
        style: { background: type === 'error' ? '#dc3545' : '#198754' },
      }).showToast();
    } else {
      alert(message);
    }
  }

  function getCurrentUser() {
    return BlogStore.getCurrentUser();
  }

  function isCreator() {
    const user = getCurrentUser();
    return user && user.role === 'creator';
  }

  function renderSharedLayout() {
    const navTarget = qs('#site-nav');
    const footerTarget = qs('#site-footer');
    if (navTarget) navTarget.innerHTML = renderNav();
    if (footerTarget) footerTarget.innerHTML = renderFooter();
    attachGlobalHandlers();
    updateAuthControls();
  }

  function renderNav() {
    const user = getCurrentUser();
    const creatorLink = isCreator()
      ? '<li class="nav-item"><a class="nav-link text-white" href="blog_form.html">Create</a></li>'
      : '<li class="nav-item"><a class="nav-link text-white" href="creator-login.html">Create</a></li>';

    const authLinks = user
      ? `
        <li class="nav-item dropdown">
          <a class="nav-link dropdown-toggle text-white" href="#" id="userDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
            👤 ${escapeHTML(user.username)}
          </a>
          <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="userDropdown">
            <li><a class="dropdown-item" href="dashboard.html">Dashboard</a></li>
            <li><a class="dropdown-item" href="profile.html?user=${encodeURIComponent(user.username)}">Profile</a></li>
            <li><hr class="dropdown-divider"></li>
            <li><button class="dropdown-item text-danger js-logout" type="button">Logout</button></li>
          </ul>
        </li>
      `
      : `
        <li class="nav-item"><a class="nav-link text-white" href="register.html">Register</a></li>
        <li class="nav-item"><a class="nav-link text-white" href="login.html">Login</a></li>
      `;

    return `
      <nav class="navbar navbar-expand-lg navbar-light">
        <div class="container-fluid">
          <a class="navbar-brand text-white" href="blog.html">BlogIT</a>
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
            <span class="navbar-toggler-icon"></span>
          </button>
          <div class="collapse navbar-collapse" id="navbarSupportedContent">
            <ul class="navbar-nav me-auto mb-2 mb-lg-0 align-items-lg-center">
              <li class="nav-item active"><a class="nav-link text-white" href="blog.html">Home</a></li>
              <li class="nav-item"><a class="nav-link text-white" href="about.html">Link</a></li>
              ${creatorLink}
              <li class="nav-item dropdown">
                <a class="nav-link dropdown-toggle text-white" href="#" id="navbarDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">Dropdown</a>
                <ul class="dropdown-menu" aria-labelledby="navbarDropdown">
                  <li><a class="dropdown-item" href="about.html">Action</a></li>
                  <li><a class="dropdown-item" href="contact.html">Another action</a></li>
                  <li><hr class="dropdown-divider"></li>
                  <li><a class="dropdown-item" href="dashboard.html">Something else here</a></li>
                </ul>
              </li>
              <li class="nav-item"><a class="nav-link text-white" href="contact.html">Disabled</a></li>
              ${authLinks}
            </ul>
            <form class="d-flex search-form" onsubmit="return false;">
              <input class="form-control me-2" id="globalSearch" type="search" placeholder="Search" aria-label="Search">
              <button class="btn btn-outline-light" type="button" id="globalSearchBtn">Search</button>
            </form>
          </div>
        </div>
      </nav>
    `;
  }

  function renderFooter() {
    return `
      <footer class="site-footer mt-5 text-center text-white py-4">
        <div class="container">
          <p class="mb-0" style="font-size: 16px;">&copy; 2025 Mainak Koley — All rights reserved.</p>
          <p class="mb-0" style="font-size: 14px;">Built with ❤️ using HTML, CSS, JavaScript & Bootstrap</p>
        </div>
      </footer>
    `;
  }

  function attachGlobalHandlers() {
    const logoutBtn = qs('.js-logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        BlogStore.setCurrentUser(null);
        toast('Logged out successfully');
        setTimeout(() => window.location.href = 'index.html', 400);
      });
    }

    const searchBtn = qs('#globalSearchBtn');
    const searchInput = qs('#globalSearch');
    if (searchBtn && searchInput) {
      const runSearch = () => {
        const value = searchInput.value.trim();
        const page = document.body.dataset.page;
        if (page === 'home') filterHomePosts(value);
        else window.location.href = `index.html?q=${encodeURIComponent(value)}`;
      };
      searchBtn.addEventListener('click', runSearch);
      searchInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') runSearch(); });

      const params = new URLSearchParams(window.location.search);
      const q = params.get('q');
      if (q) {
        searchInput.value = q;
        if (document.body.dataset.page === 'home') filterHomePosts(q);
      }
    }
  }

  function updateAuthControls() {
    const user = getCurrentUser();
    document.body.classList.toggle('is-authenticated', !!user);
    document.body.classList.toggle('is-creator', !!(user && user.role === 'creator'));
  }

  function paginate(items, page = 1, perPage = PER_PAGE) {
    const totalPages = Math.max(1, Math.ceil(items.length / perPage));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * perPage;
    const slice = items.slice(start, start + perPage);
    return { slice, totalPages, page: safePage };
  }

  function postCardTemplate(post) {
    const user = getCurrentUser();
    const commentCount = (post.comments || []).length;
    const likeCount = BlogStore.getLikeCount(post);
    const liked = user ? BlogStore.hasUserLiked(post, user.id) : false;
    return `
      <div class="row-md-4 mb-4">
        <div class="card blog-card" style="width: 100%;">
          <img class="card-img-top blog-image" src="${escapeHTML(post.image)}" alt="${escapeHTML(post.title)}">
          <div class="card-body">
            <h5 class="card-title">${escapeHTML(post.title)}</h5>
            <p class="card-text">${escapeHTML(truncateWords(post.description, 50))}</p>
            <a href="blog_detail.html?id=${post.id}" class="btn btn-primary">ReadMore...</a>
            <div class="card-footer blog-card-footer mt-3 px-0 pb-0">
              <div class="d-flex justify-content-between flex-wrap gap-2">
                <button class="btn btn-outline-success js-like-btn" data-post-id="${post.id}">
                  <i class="fa-solid fa-heart ${liked ? 'liked-heart' : ''}"></i>
                  <span class="ml-1">${likeCount}</span>
                </button>
                <button class="btn btn-outline-success js-comment-btn" type="button" data-post-id="${post.id}">
                  <i class="fa-solid fa-comments"></i>
                  <span class="badge bg-secondary">${commentCount}</span>
                </button>
                <button class="btn btn-outline-success js-share-btn" type="button" data-post-id="${post.id}">
                  <i class="fa-solid fa-share-from-square"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  let homeState = { posts: [], filtered: [], page: 1, query: '' };

  function initHomePage() {
    homeState.posts = BlogStore.getPosts();
    homeState.filtered = homeState.posts.slice();
    renderHome();
    bindHomeEvents();
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) {
      const global = qs('#globalSearch');
      if (global) global.value = q;
      filterHomePosts(q);
    }
  }

  function renderHome() {
    const list = qs('#blog-list');
    const pagination = qs('#pagination-wrap');
    if (!list || !pagination) return;

    const { slice, totalPages, page } = paginate(homeState.filtered, homeState.page, PER_PAGE);
    homeState.page = page;

    if (!slice.length) {
      list.innerHTML = `<div class="alert alert-light text-dark">No blog posts found.</div>`;
      pagination.innerHTML = '';
      return;
    }

    list.innerHTML = slice.map(postCardTemplate).join('');
    pagination.innerHTML = renderPagination(page, totalPages);
    bindPostButtons();
  }

  function renderPagination(page, totalPages) {
    if (totalPages <= 1) return '';
    let html = `<div aria-label="Page navigation example"><ul class="pagination justify-content-center flex-wrap">`;
    if (page > 1) {
      html += `<li class="page-item"><a class="page-link" href="#" data-page-action="first">First</a></li>`;
      html += `<li class="page-item"><a class="page-link" href="#" data-page-action="prev" aria-label="Previous"><span aria-hidden="true">&laquo;</span></a></li>`;
    }
    for (let i = 1; i <= totalPages; i++) {
      if (i === page) html += `<li class="page-item active"><span class="page-link">${i}</span></li>`;
      else html += `<li class="page-item"><a class="page-link" href="#" data-page-number="${i}">${i}</a></li>`;
    }
    if (page < totalPages) {
      html += `<li class="page-item"><a class="page-link" href="#" data-page-action="next" aria-label="Next"><span aria-hidden="true">&raquo;</span></a></li>`;
      html += `<li class="page-item"><a class="page-link" href="#" data-page-action="last">Last</a></li>`;
    }
    html += `</ul></div>`;
    return html;
  }

  function filterHomePosts(query) {
    homeState.query = query || '';
    const q = homeState.query.trim().toLowerCase();
    homeState.filtered = !q
      ? BlogStore.getPosts()
      : BlogStore.getPosts().filter((post) =>
        [post.title, post.description, post.author, post.category].join(' ').toLowerCase().includes(q));
    homeState.page = 1;
    renderHome();
  }

  function bindHomeEvents() {
    const list = qs('#blog-list');
    const pagination = qs('#pagination-wrap');
    if (list) {
      list.addEventListener('click', (e) => {
        const likeBtn = e.target.closest('.js-like-btn');
        const commentBtn = e.target.closest('.js-comment-btn');
        const shareBtn = e.target.closest('.js-share-btn');
        if (likeBtn) handleLike(likeBtn.dataset.postId);
        if (commentBtn) handleCommentOpen(commentBtn.dataset.postId);
        if (shareBtn) handleShare(shareBtn.dataset.postId);
      });
    }
    if (pagination) {
      pagination.addEventListener('click', (e) => {
        const target = e.target.closest('a[data-page-number], a[data-page-action]');
        if (!target) return;
        e.preventDefault();
        const totalPages = Math.max(1, Math.ceil(homeState.filtered.length / PER_PAGE));
        if (target.dataset.pageNumber) homeState.page = Number(target.dataset.pageNumber);
        if (target.dataset.pageAction === 'first') homeState.page = 1;
        if (target.dataset.pageAction === 'prev') homeState.page = Math.max(1, homeState.page - 1);
        if (target.dataset.pageAction === 'next') homeState.page = Math.min(totalPages, homeState.page + 1);
        if (target.dataset.pageAction === 'last') homeState.page = totalPages;
        renderHome();
      });
    }
  }

  function bindPostButtons() {
    // delegated buttons already handled on list click; nothing required here.
  }

  function handleLike(postId) {
    const user = getCurrentUser();
    if (!user) {
      toast('Please login first to like posts.', 'error');
      return;
    }
    BlogStore.toggleLike(postId, user);
    renderHome();
    if (document.body.dataset.page === 'detail') renderDetailPage();
  }

  function handleShare(postId) {
    const url = `${window.location.origin}${window.location.pathname.replace(/[^/]*$/, '')}blog_detail.html?id=${postId}`;
    if (navigator.share) {
      navigator.share({ title: 'Blog Post', url }).catch(() => { });
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => toast('Blog link copied to clipboard'));
    } else {
      prompt('Copy this link:', url);
    }
  }

  let currentBlogId = null;
  let currentCommentPost = null;

  function handleCommentOpen(postId) {
    const user = getCurrentUser();
    if (!user) {
      alert('⚠️ Please login first to comment!');
      return;
    }
    currentCommentPost = BlogStore.findPost(postId);
    currentBlogId = postId;
    const hidden = qs('#blog');
    if (hidden) hidden.value = postId;
    loadComments(postId);
    const modal = document.getElementById('offcanvasBottom');
    if (modal && window.bootstrap) {
      const instance = bootstrap.Offcanvas.getOrCreateInstance(modal);
      instance.show();
    }
  }

  function loadComments(postId) {
    const container = qs('#comment_list');
    if (!container) return;
    const post = BlogStore.findPost(postId);
    if (!post) {
      container.innerHTML = '<p class="text-muted">No comments yet.</p>';
      return;
    }
    const comments = (post.comments || []).slice();
    if (!comments.length) {
      container.innerHTML = '<p class="text-muted">No comments yet.</p>';
      return;
    }
    container.innerHTML = comments.map((comment) => `
      <div class="border p-2 mb-2 rounded bg-light comment-entry">
        <div class="d-flex justify-content-between align-items-center">
          <strong>${escapeHTML(comment.username)}</strong>
          <small class="text-muted">${escapeHTML(timeAgo(comment.createdAt))}</small>
        </div>
        <p class="mb-1 mt-2">${escapeHTML(comment.text)}</p>
      </div>
    `).join('');
  }

  function submitcomment() {
    const user = getCurrentUser();
    if (!user) {
      toast('Please login first to comment.', 'error');
      return;
    }
    const postId = qs('#blog')?.value;
    const commentInput = qs('#comment');
    const text = commentInput ? commentInput.value.trim() : '';
    if (!text) {
      toast('Comment cannot be empty.', 'error');
      return;
    }
    BlogStore.addComment(postId, user, text);
    if (commentInput) commentInput.value = '';
    loadComments(postId);
    toast('commentted');
    renderHome();
    if (document.body.dataset.page === 'detail') renderDetailPage();
  }

  function initDetailPage() {
    renderDetailPage();
  }

  function renderDetailPage() {
    const target = qs('#detail-content');
    if (!target) return;
    const params = new URLSearchParams(window.location.search);
    const postId = params.get('id') || params.get('pk');
    const post = BlogStore.findPost(postId);
    if (!post) {
      target.innerHTML = '<div class="alert alert-light text-dark">Post not found.</div>';
      return;
    }
    const user = getCurrentUser();
    const liked = user ? BlogStore.hasUserLiked(post, user.id) : false;
    const likeCount = BlogStore.getLikeCount(post);
    const commentCount = (post.comments || []).length;

    target.innerHTML = `
      <div class="container mt-5 col-10 detail-wrap">
        <div class="row align-items-start">
          <div class="col-md-5 mt-5">
            <img src="${escapeHTML(post.image)}" alt="${escapeHTML(post.title)}" class="img-fluid detail-image" style="max-width: 100%; height: 70%;">
          </div>
          <div class="col-md-7 detail-copy" style="color: white;">
            <h2>${escapeHTML(post.title)}</h2>
            <p class="detail-description">${escapeHTML(post.description).replace(/\n/g, '<br>')}</p>
            <div class="d-flex gap-2 flex-wrap mt-4">
              <button class="btn btn-outline-success js-detail-like" data-post-id="${post.id}">
                <i class="fa-solid fa-heart ${liked ? 'liked-heart' : ''}"></i> <span>${likeCount}</span>
              </button>
              <button class="btn btn-outline-success js-detail-share" data-post-id="${post.id}"><i class="fa-solid fa-share-from-square"></i></button>
              <button class="btn btn-outline-success js-detail-comment" data-post-id="${post.id}"><i class="fa-solid fa-comments"></i> <span class="badge bg-secondary">${commentCount}</span></button>
            </div>
          </div>
        </div>
        <div class="row mt-5">
          <div class="col-lg-8">
            <div class="detail-comments card shadow-sm">
              <div class="card-header bg-white">
                <h5 class="mb-0">Comments</h5>
              </div>
              <div class="card-body" id="detail-comments-list"></div>
              <div class="card-footer bg-white">
                <div class="comment-box d-flex p-2 border-top bg-white">
                  <input type="hidden" value="${post.id}" id="detail-blog">
                  <input type="text" class="form-control mr-2" placeholder="Reply to post @" id="detail-comment-input">
                  <button class="btn btn-success" id="detail-comment-submit"><i class="fa-solid fa-paper-plane"></i></button>
                </div>
              </div>
            </div>
          </div>
          <div class="col-lg-4 mt-4 mt-lg-0">
            <div class="info-panel card p-3 shadow-sm">
              <h5>Post details</h5>
              <p class="mb-1"><strong>Comments:</strong> ${commentCount}</p>
              <p class="mb-1"><strong>Likes:</strong> ${likeCount}</p>
              <p class="mb-0"><strong>Author:</strong> ${escapeHTML(post.author)}</p>
            </div>
          </div>
        </div>
      </div>
    `;

    const commentsTarget = qs('#detail-comments-list');
    if (commentsTarget) {
      const comments = (post.comments || []).slice();
      commentsTarget.innerHTML = comments.length
        ? comments.map((comment) => `
          <div class="border p-2 mb-2 rounded bg-light">
            <strong>${escapeHTML(comment.username)}</strong>
            <p class="mb-1">${escapeHTML(comment.text)}</p>
            <small class="text-muted">${escapeHTML(timeAgo(comment.createdAt))}</small>
          </div>
        `).join('')
        : '<p class="text-muted">No comments yet.</p>';
    }

    const likeBtn = qs('.js-detail-like');
    const shareBtn = qs('.js-detail-share');
    const commentBtn = qs('.js-detail-comment');
    const commentSubmit = qs('#detail-comment-submit');
    if (likeBtn) likeBtn.addEventListener('click', () => { handleLike(post.id); renderDetailPage(); });
    if (shareBtn) shareBtn.addEventListener('click', () => handleShare(post.id));
    if (commentBtn) commentBtn.addEventListener('click', () => {
      const input = qs('#detail-comment-input');
      if (input) input.focus();
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    });
    if (commentSubmit) commentSubmit.addEventListener('click', () => {
      const input = qs('#detail-comment-input');
      const user = getCurrentUser();
      if (!user) return toast('Please login first to comment.', 'error');
      const text = input?.value.trim();
      if (!text) return toast('Comment cannot be empty.', 'error');
      BlogStore.addComment(post.id, user, text);
      if (input) input.value = '';
      renderDetailPage();
      toast('commentted');
    });
  }

  function getFormValue(id) {
    const el = qs(id.startsWith('#') ? id : `#${id}`);
    return el ? el.value.trim() : '';
  }

  function setFormValue(id, value) {
    const el = qs(id.startsWith('#') ? id : `#${id}`);
    if (el) el.value = value || '';
  }

  function initLoginPage() {
    const form = qs('#loginForm');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const username = getFormValue('username');
      const password = getFormValue('password');
      const user = BlogStore.getUsers().find((u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
      if (!user) return toast('Invalid username or password.', 'error');
      BlogStore.setCurrentUser(user);
      toast(`Welcome back, ${user.username}`);
      window.location.href = 'blog.html';
    });
  }

  function initRegisterPage() {
    const form = qs('#registerForm');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const username = getFormValue('reg-username');
      const email = getFormValue('reg-email');
      const password = getFormValue('reg-password');
      const confirm = getFormValue('reg-confirm');
      const users = BlogStore.getUsers();

      if (!username || !email || !password || !confirm) return toast('All fields are required.', 'error');
      if (password !== confirm) return toast('Passwords do not match.', 'error');
      if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) return toast('Username already taken.', 'error');
      if (users.some((u) => u.email && u.email.toLowerCase() === email.toLowerCase())) return toast('Email already registered.', 'error');

      const user = {
        id: users.reduce((max, u) => Math.max(max, Number(u.id) || 0), 0) + 1,
        username,
        email,
        password,
        role: 'user',
        createdAt: new Date().toISOString(),
      };
      BlogStore.upsertUser(user);
      BlogStore.setCurrentUser(user);
      toast('Registration successful. You are now logged in.');
      window.location.href = 'blog.html';
    });
  }

  function initCreatorLoginPage() {
    const form = qs('#creatorLoginForm');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const username = getFormValue('creator-username').trim();
      const password = getFormValue('creator-password');
      const code = getFormValue('creator-code');

      if (!username || !password || !code) return toast('All fields are required.', 'error');
      if (code !== CREATOR_ACCESS_CODE) return toast('Invalid creator access code.', 'error');

      const users = BlogStore.getUsers();
      let user = users.find((u) => u.username.toLowerCase() === username.toLowerCase());

      if (user) {
        if (user.password !== password) return toast('Invalid creator credentials.', 'error');
        user.role = 'creator';
        BlogStore.upsertUser(user);
      } else {
        user = {
          id: users.reduce((max, u) => Math.max(max, Number(u.id) || 0), 0) + 1,
          username,
          email: '',
          password,
          role: 'creator',
          createdAt: new Date().toISOString(),
        };
        BlogStore.upsertUser(user);
      }

      BlogStore.setCurrentUser(user);
      toast('Creator access granted.');
      window.location.href = 'dashboard.html';
    });
  }

  async function fileToDataUrl(file) {
    if (!file) return '';
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function initCreatePostPage() {
    const user = getCurrentUser();
    const guard = qs('#creatorGuard');
    const form = qs('#postForm');
    const params = new URLSearchParams(window.location.search);
    const editId = params.get('edit');
    const post = editId ? BlogStore.findPost(editId) : null;

    if (!isCreator()) {
      if (guard) guard.innerHTML = `
        <div class="alert alert-warning text-dark mt-5">Only creator accounts can post blogs. Please sign in with a creator account.</div>
        <a href="creator-login.html" class="btn btn-primary">Creator Login</a>
      `;
      if (form) form.style.display = 'none';
      return;
    }

    if (post) {
      setFormValue('post-title', post.title);
      setFormValue('post-description', post.description);
      setFormValue('post-image-url', post.image.startsWith('data:') ? '' : post.image);
      setFormValue('post-author', post.author || user.username);
      setFormValue('post-category', post.category || 'News');
      const title = qs('#postPageTitle');
      if (title) title.textContent = 'Edit Blog';
    }

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = getFormValue('post-title');
        const description = getFormValue('post-description');
        const imageUrl = getFormValue('post-image-url');
        const author = getFormValue('post-author') || user.username;
        const category = getFormValue('post-category') || 'News';
        const fileInput = qs('#post-image-file');
        const file = fileInput && fileInput.files && fileInput.files[0];
        let image = imageUrl;
        if (file) image = await fileToDataUrl(file);
        if (!title || !description || !image) return toast('Title, description and image are required.', 'error');
        if (editId && post) {
          BlogStore.updatePost(editId, { title, description, image, author, category });
          toast('Post updated successfully');
        } else {
          BlogStore.createPost({ title, description, image, author, category });
          toast('Post created successfully');
        }
        window.location.href = 'dashboard.html';
      });
    }
  }

  function initDashboardPage() {
    if (!isCreator()) {
      const guard = qs('#dashboardGuard');
      if (guard) guard.innerHTML = `
        <div class="alert alert-warning text-dark mt-5">Dashboard is available for creator accounts only.</div>
        <a href="creator-login.html" class="btn btn-primary">Creator Login</a>
      `;
      const board = qs('#dashboardBoard');
      if (board) board.style.display = 'none';
      return;
    }

    renderDashboard();
    const search = qs('#dashboardSearch');
    if (search) search.addEventListener('input', renderDashboard);
    const board = qs('#dashboardBoard');
    if (board) {
      board.addEventListener('click', (e) => {
        const deleteBtn = e.target.closest('.js-delete-post');
        const editBtn = e.target.closest('.js-edit-post');
        if (deleteBtn) {
          if (confirm('Delete this post permanently?')) {
            BlogStore.removePost(deleteBtn.dataset.postId);
            toast('Post deleted');
            renderDashboard();
          }
        }
        if (editBtn) {
          window.location.href = `blog_form.html?edit=${editBtn.dataset.postId}`;
        }
      });
    }
  }

  function renderDashboard() {
    const stats = qs('#dashboardStats');
    const list = qs('#dashboardList');
    if (!stats || !list) return;
    const query = (qs('#dashboardSearch')?.value || '').trim().toLowerCase();
    let posts = BlogStore.getPosts();
    if (query) {
      posts = posts.filter((post) => [post.title, post.description, post.author, post.category].join(' ').toLowerCase().includes(query));
    }
    const totalLikes = posts.reduce((sum, post) => sum + BlogStore.getLikeCount(post), 0);
    const totalComments = posts.reduce((sum, post) => sum + (post.comments || []).length, 0);
    stats.innerHTML = `
      <div class="col-md-4 mb-3"><div class="dashboard-card"><h3>${posts.length}</h3><p>Total Posts</p></div></div>
      <div class="col-md-4 mb-3"><div class="dashboard-card"><h3>${totalLikes}</h3><p>Total Likes</p></div></div>
      <div class="col-md-4 mb-3"><div class="dashboard-card"><h3>${totalComments}</h3><p>Total Comments</p></div></div>
    `;

    list.innerHTML = posts.length ? posts.map((post) => `
      <div class="dashboard-post card mb-3">
        <div class="row no-gutters">
          <div class="col-md-3">
            <img src="${escapeHTML(post.image)}" class="img-fluid dashboard-thumb" alt="${escapeHTML(post.title)}">
          </div>
          <div class="col-md-9">
            <div class="card-body">
              <h5 class="card-title">${escapeHTML(post.title)}</h5>
              <p class="card-text">${escapeHTML(truncateWords(post.description, 28))}</p>
              <p class="card-text"><small class="text-muted">${escapeHTML(post.author)} • ${escapeHTML(formatDate(post.updatedAt || post.createdAt))}</small></p>
              <div class="d-flex flex-wrap gap-2">
                <a href="blog_detail.html?id=${post.id}" class="btn btn-outline-primary btn-sm">View</a>
                <button class="btn btn-outline-secondary btn-sm js-edit-post" data-post-id="${post.id}">Edit</button>
                <button class="btn btn-outline-danger btn-sm js-delete-post" data-post-id="${post.id}">Delete</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `).join('') : '<div class="alert alert-light text-dark">No posts found.</div>';
  }

  function initAboutPage() {
    const target = qs('#aboutContent');
    if (target) {
      target.innerHTML = `
        <div class="page-hero card">
          <div class="card-body p-4 p-md-5">
            <h2 class="mb-3">About this blog</h2>
            <p class="lead mb-0">This blogging platform was designed and developed by Mainak Koley as a modern web project focused on frontend interaction, content publishing, and responsive UI design. The platform allows creators to publish blogs while users can explore, like, and interact with posts.</p>
          </div>
        </div>
        <div class="row mt-4">
          <div class="col-md-6 mb-3">
            <div class="info-card">
              <h5>Creator system</h5>
              <p>The creator system allows authorized creators to manage blog content through a dedicated dashboard. Approved creators can publish, edit, and manage blog posts while maintaining content quality and organization.</p>
            </div>
          </div>
        </div>
      `;
    }
  }


  function initProfilePage() {
    const target = qs('#profileContent');
    if (!target) return;
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('user');
    const current = getCurrentUser();
    target.innerHTML = `
      <p><strong>Requested user:</strong> ${escapeHTML(requested || current?.username || 'Guest')}</p>
      <p><strong>Signed in as:</strong> ${escapeHTML(current?.username || 'Not signed in')}</p>
      <p><strong>Role:</strong> ${escapeHTML(current?.role || 'guest')}</p>
      <p class="mb-0">Use the dashboard and create-post page to manage your creator content.</p>
    `;
  }

  function initContactPage() {
    const form = qs('#contactForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        toast('Message sent successfully.');
        form.reset();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  window.submitcomment = submitcomment;
  window.openComment = handleCommentOpen;
  window.loadComments = loadComments;
  window.filterHomePosts = filterHomePosts;
})();
