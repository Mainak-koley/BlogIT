(function () {
  const KEYS = {
    users: 'blogsite_v3_users',
    posts: 'blogsite_v3_posts',
    currentUser: 'blogsite_v3_current_user',
    theme: 'blogsite_v3_theme'
  };

  function deepClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  const LEGACY_KEYS = [
    'blogsite_users',
    'blogsite_posts',
    'blogsite_current_user',
    'blogsite_theme'
  ];

  function clearLegacyData() {
    LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
  }

  function ensureSeedData() {
    clearLegacyData();

    if (!localStorage.getItem(KEYS.users)) {
      writeJSON(KEYS.users, deepClone(SEED_USERS));
    }

    if (!localStorage.getItem(KEYS.posts)) {
      writeJSON(KEYS.posts, deepClone(SEED_POSTS));
    }

    if (!localStorage.getItem(KEYS.currentUser)) {
      localStorage.removeItem(KEYS.currentUser);
    }
  }

  function getUsers() {
    return readJSON(KEYS.users, []);
  }

  function saveUsers(users) {
    writeJSON(KEYS.users, users);
  }

  function getPosts() {
    return readJSON(KEYS.posts, []);
  }

  function savePosts(posts) {
    writeJSON(KEYS.posts, posts);
  }

  function getCurrentUser() {
    return readJSON(KEYS.currentUser, null);
  }

  function setCurrentUser(user) {
    if (user) {
      writeJSON(KEYS.currentUser, user);
    } else {
      localStorage.removeItem(KEYS.currentUser);
    }
  }

  function nextId(items) {
    return items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
  }

  function findPost(postId) {
    return getPosts().find((post) => String(post.id) === String(postId)) || null;
  }

  function upsertPost(post) {
    const posts = getPosts();
    const idx = posts.findIndex((item) => String(item.id) === String(post.id));
    if (idx >= 0) posts[idx] = post;
    else posts.unshift(post);
    savePosts(posts);
    return post;
  }

  function removePost(postId) {
    const posts = getPosts().filter((post) => String(post.id) !== String(postId));
    savePosts(posts);
  }

  function seedCommentId(posts) {
    let max = 0;
    posts.forEach((post) => {
      (post.comments || []).forEach((comment) => {
        max = Math.max(max, Number(comment.id) || 0);
      });
    });
    return max + 1;
  }

  function seedPostId(posts) {
    return nextId(posts);
  }

  function getLikeCount(post) {
    return Array.isArray(post.likes) ? post.likes.length : Number(post.likeCount || 0);
  }

  function hasUserLiked(post, userId) {
    return Array.isArray(post.likes) && post.likes.some((liked) => String(liked.userId) === String(userId));
  }

  function toggleLike(postId, user) {
    const posts = getPosts();
    const post = posts.find((item) => String(item.id) === String(postId));
    if (!post) return null;
    if (!Array.isArray(post.likes)) post.likes = [];

    const index = post.likes.findIndex((liked) => String(liked.userId) === String(user.id));
    if (index >= 0) post.likes.splice(index, 1);
    else post.likes.push({ userId: user.id, username: user.username, createdAt: new Date().toISOString() });

    savePosts(posts);
    return post;
  }

  function addComment(postId, user, text) {
    const posts = getPosts();
    const post = posts.find((item) => String(item.id) === String(postId));
    if (!post) return null;
    if (!Array.isArray(post.comments)) post.comments = [];

    const comment = {
      id: seedCommentId(posts),
      userId: user.id,
      username: user.username,
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };
    post.comments.unshift(comment);
    savePosts(posts);
    return comment;
  }

  function upsertUser(user) {
    const users = getUsers();
    const idx = users.findIndex((item) => String(item.id) === String(user.id));
    if (idx >= 0) users[idx] = user;
    else users.push(user);
    saveUsers(users);
    return user;
  }

  function createPost(payload) {
    const posts = getPosts();
    const post = {
      id: seedPostId(posts),
      title: payload.title,
      description: payload.description,
      image: payload.image,
      author: payload.author,
      category: payload.category || 'General',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      likes: [],
      comments: [],
    };
    posts.unshift(post);
    savePosts(posts);
    return post;
  }

  function updatePost(postId, payload) {
    const posts = getPosts();
    const post = posts.find((item) => String(item.id) === String(postId));
    if (!post) return null;
    post.title = payload.title;
    post.description = payload.description;
    post.image = payload.image;
    post.author = payload.author;
    post.category = payload.category || post.category || 'General';
    post.updatedAt = new Date().toISOString();
    savePosts(posts);
    return post;
  }

  function deleteComment(postId, commentId, user) {
    const posts = getPosts();
    const post = posts.find((item) => String(item.id) === String(postId));
    if (!post || !Array.isArray(post.comments)) return false;
    const before = post.comments.length;
    post.comments = post.comments.filter((comment) => {
      if (String(comment.id) !== String(commentId)) return true;
      return user && user.role === 'creator' ? false : String(comment.userId) !== String(user?.id);
    });
    savePosts(posts);
    return before !== post.comments.length;
  }

  window.BlogStore = {
    ensureSeedData,
    getUsers,
    saveUsers,
    getPosts,
    savePosts,
    getCurrentUser,
    setCurrentUser,
    findPost,
    upsertPost,
    removePost,
    toggleLike,
    addComment,
    createPost,
    updatePost,
    deleteComment,
    upsertUser,
    getLikeCount,
    hasUserLiked,
  };
})();
