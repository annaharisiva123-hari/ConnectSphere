import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:8080/api";
const SERVER = "http://localhost:8080";

function App() {

  // AUTHENTICATION
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("connectsphereUser")) || null;
    } catch {
      return null;
    }
  });

  const [authMode, setAuthMode] = useState("login");

  const [authForm, setAuthForm] = useState({
    username: "",
    email: "",
    password: ""
  });

  const userId = currentUser?.id;

  // POSTS
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [editingPostId, setEditingPostId] = useState(null);
  const [editPostContent, setEditPostContent] = useState("");

  // BOOKMARKS
  const [savedPosts, setSavedPosts] = useState([]);
  const [showSavedPosts, setShowSavedPosts] = useState(false);

  // LIKES
  const [likes, setLikes] = useState({});
  const [likedPosts, setLikedPosts] = useState([]);

  // COMMENTS
  const [comments, setComments] = useState({});
  const [commentText, setCommentText] = useState({});

  // SEARCH
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  // PROFILE
  const [showProfile, setShowProfile] = useState(false);
  const [profile, setProfile] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editingProfile, setEditingProfile] = useState(false);

  const [profileForm, setProfileForm] = useState({
    username: "",
    email: ""
  });

  // FOLLOW SYSTEM
  const [followers, setFollowers] = useState(0);
  const [following, setFollowing] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  // FOLLOWERS AND FOLLOWING LISTS
  const [followListUsers, setFollowListUsers] = useState([]);
  const [followListType, setFollowListType] = useState("");
  const [followListLoading, setFollowListLoading] = useState(false);

  // NOTIFICATIONS
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const isNotificationRead = (notification) =>
    Boolean(notification.read ?? notification.isRead);

  const unreadCount = notifications.filter(
    (notification) => !isNotificationRead(notification)
  ).length;

  // IMAGE URL
  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return "";

    if (
      imageUrl.startsWith("http://") ||
      imageUrl.startsWith("https://")
    ) {
      return imageUrl;
    }

    return `${SERVER}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
  };

  // LOAD FOLLOWERS AND FOLLOWING COUNTS
  const loadFollowData = async (targetUserId) => {
    try {
      const [followersResponse, followingResponse] =
        await Promise.all([
          fetch(`${API}/follows/followers/${targetUserId}`),
          fetch(`${API}/follows/following/${targetUserId}`)
        ]);

      if (!followersResponse.ok || !followingResponse.ok) {
        throw new Error("Failed to load follow counts");
      }

      const followersData = await followersResponse.json();
      const followingData = await followingResponse.json();

      setFollowers(
        Array.isArray(followersData)
          ? followersData.length
          : Number(followersData) || 0
      );

      setFollowing(
        Array.isArray(followingData)
          ? followingData.length
          : Number(followingData) || 0
      );

    } catch (error) {
      console.error("Follow data error:", error);
      setFollowers(0);
      setFollowing(0);
    }
  };

  // LOAD FOLLOWERS OR FOLLOWING LIST
  const loadFollowLists = async (targetUserId, type) => {
    try {
      setFollowListLoading(true);
      setFollowListType(type);
      setFollowListUsers([]);

      const response = await fetch(
        `${API}/follows/${type}/${targetUserId}`
      );

      if (!response.ok) {
        throw new Error("Unable to load follow list");
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error(
          "Backend must return user details to display this list."
        );
      }

      setFollowListUsers(data);

    } catch (error) {
      console.error("Follow list error:", error);
      setFollowListUsers([]);
      alert(error.message);

    } finally {
      setFollowListLoading(false);
    }
  };

  // CLOSE FOLLOWERS / FOLLOWING LIST
  const closeFollowList = () => {
    setFollowListType("");
    setFollowListUsers([]);
  };

  // LOAD NOTIFICATIONS
  const loadNotifications = async () => {
    if (!userId) {
      setNotifications([]);
      return;
    }

    try {
      const response = await fetch(`${API}/notifications/${userId}`);

      if (!response.ok) {
        throw new Error("Unable to load notifications");
      }

      const data = await response.json();

      setNotifications(Array.isArray(data) ? data : []);

    } catch (error) {
      console.error("Notification error:", error);
    }
  };

  // MARK NOTIFICATION AS READ
  const markAsRead = async (notificationId) => {
    try {
      const response = await fetch(
        `${API}/notifications/read/${notificationId}`,
        {
          method: "PUT"
        }
      );

      if (!response.ok) {
        throw new Error("Unable to mark notification as read");
      }

      await loadNotifications();

    } catch (error) {
      console.error("Mark notification as read error:", error);
      alert(error.message);
    }
  };

  // DELETE NOTIFICATION
  const deleteNotification = async (notificationId) => {
    try {
      const response = await fetch(
        `${API}/notifications/${notificationId}`,
        {
          method: "DELETE"
        }
      );

      if (!response.ok) {
        throw new Error("Unable to delete notification");
      }

      await loadNotifications();

    } catch (error) {
      console.error("Delete notification error:", error);
      alert(error.message);
    }
  };

  // AUTOMATIC NOTIFICATION REFRESH
  useEffect(() => {
    if (!userId) {
      setNotifications([]);
      setShowNotifications(false);
      return;
    }

    const refreshNotifications = async () => {
      try {
        const response = await fetch(
          `${API}/notifications/${userId}`
        );

        if (!response.ok) return;

        const data = await response.json();

        setNotifications(Array.isArray(data) ? data : []);

      } catch (error) {
        console.error("Notification refresh error:", error);
      }
    };

    refreshNotifications();

    const intervalId = setInterval(
      refreshNotifications,
      15000
    );

    return () => clearInterval(intervalId);

  }, [userId]);

  // LOAD FEED
  const loadPosts = async () => {
    if (!userId) return;

    try {
      const response = await fetch(
        `${API}/posts/feed/${userId}`
      );

      if (!response.ok) {
        throw new Error("Unable to load feed");
      }

      const data = await response.json();

      setPosts(data);

      const counts = await Promise.all(
        data.map(async (post) => {
          const res = await fetch(
            `${API}/likes/count/${post.id}`
          );

          return [
            post.id,
            res.ok ? await res.json() : 0
          ];
        })
      );

      setLikes(Object.fromEntries(counts));

    } catch (error) {
      console.error(error);
    }
  };

  // LOAD SAVED POSTS
  const loadSavedPosts = async () => {
    if (!userId) {
      setSavedPosts([]);
      return;
    }

    try {
      const response = await fetch(`${API}/saved-posts/${userId}`);

      if (!response.ok) {
        throw new Error("Unable to load saved posts");
      }

      const data = await response.json();
      setSavedPosts(Array.isArray(data) ? data : []);

    } catch (error) {
      console.error("Saved posts error:", error);
    }
  };

  // SAVE OR UNSAVE POST
  const toggleSavePost = async (postId) => {
    const alreadySaved = savedPosts.some(
      (savedPost) =>
        Number(savedPost.id ?? savedPost.postId) === Number(postId)
    );

    const url = `${API}/saved-posts/${userId}/${postId}`;

    try {
      const response = await fetch(url, {
        method: alreadySaved ? "DELETE" : "POST"
      });

      const responseText = await response.text();

      if (!response.ok) {
        throw new Error(
          `HTTP ${response.status}: ${responseText || "Unknown backend error"}`
        );
      }

      await loadSavedPosts();

    } catch (error) {
      console.error("Bookmark error:", error);
      alert(error.message);
    }
  };

  // LOAD POSTS AFTER LOGIN
  useEffect(() => {
    if (userId) {
      loadPosts();
      loadSavedPosts();
    } else {
      setSavedPosts([]);
    }
  }, [userId]);

  // REGISTER
  const handleRegister = async () => {
    if (
      !authForm.username.trim() ||
      !authForm.email.trim() ||
      !authForm.password.trim()
    ) {
      alert("Please fill all fields!");
      return;
    }

    try {
      const response = await fetch(
        `${API}/users/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            username: authForm.username,
            email: authForm.email,
            passwordHash: authForm.password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Registration failed"
        );
      }

      alert("Registration successful! Please login.");

      setAuthMode("login");

      setAuthForm({
        username: "",
        email: authForm.email,
        password: ""
      });

    } catch (error) {
      alert(error.message);
    }
  };

  // LOGIN
  const handleLogin = async () => {
    if (
      !authForm.email.trim() ||
      !authForm.password.trim()
    ) {
      alert("Please enter email and password!");
      return;
    }

    try {
      const response = await fetch(
        `${API}/users/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: authForm.email,
            password: authForm.password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Login failed"
        );
      }

      setCurrentUser(data);

      localStorage.setItem(
        "connectsphereUser",
        JSON.stringify(data)
      );

      alert("Login successful!");

    } catch (error) {
      alert(error.message);
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("connectsphereUser");

    setCurrentUser(null);
    setPosts([]);
    setSavedPosts([]);
    setShowSavedPosts(false);
    setLikes({});
    setLikedPosts([]);
    setComments({});
    setCommentText({});
    setProfile(null);
    setSelectedUser(null);
    setShowProfile(false);

    setFollowers(0);
    setFollowing(0);
    setIsFollowing(false);

    setFollowListUsers([]);
    setFollowListType("");

    setNotifications([]);
    setShowNotifications(false);

    setSearchTerm("");
    setSearchResults([]);

    setContent("");
    setSelectedImage(null);
    setImagePreview("");

    setAuthForm({
      username: "",
      email: "",
      password: ""
    });

    setAuthMode("login");
  };

  // SEARCH USERS
  const searchUsers = async (value) => {
    setSearchTerm(value);

    if (!value.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const response = await fetch(
        `${API}/users/search?username=${encodeURIComponent(value)}`
      );

      if (!response.ok) {
        throw new Error("Search failed");
      }

      const data = await response.json();

      setSearchResults(data);

    } catch (error) {
      console.error(error);
      setSearchResults([]);
    }
  };

  // OPEN OTHER USER PROFILE
  const viewUserProfile = async (id) => {
    try {
      const response = await fetch(
        `${API}/users/profile/${id}`
      );

      if (!response.ok) {
        throw new Error("Unable to load user profile");
      }

      const data = await response.json();

      setSelectedUser(data);
      setShowProfile(false);
      setEditingProfile(false);

      await loadFollowData(id);

      if (Number(id) === Number(userId)) {
        setIsFollowing(false);
      } else {
        const statusResponse = await fetch(
          `${API}/follows/is-following/${userId}/${id}`
        );

        if (!statusResponse.ok) {
          throw new Error("Unable to check follow status");
        }

        const status = await statusResponse.json();

        setIsFollowing(Boolean(status));
      }

      setSearchTerm("");
      setSearchResults([]);

    } catch (error) {
      console.error("Profile error:", error);
      alert(error.message);
    }
  };

  // LOAD MY PROFILE
  const loadProfile = async () => {
    try {
      const response = await fetch(
        `${API}/users/profile/${userId}`
      );

      if (!response.ok) {
        throw new Error("Unable to load profile");
      }

      const data = await response.json();

      setProfile(data);

      setProfileForm({
        username: data.username || "",
        email: data.email || ""
      });

      await loadFollowData(userId);

      setIsFollowing(false);
      setSelectedUser(null);
      setEditingProfile(false);
      setShowProfile(true);

    } catch (error) {
      alert(error.message);
    }
  };

  // FOLLOW / UNFOLLOW
  const toggleFollow = async () => {
    if (!selectedUser?.id || followLoading) return;

    setFollowLoading(true);

    try {
      const response = await fetch(
        `${API}/follows/${userId}/${selectedUser.id}`,
        {
          method: isFollowing ? "DELETE" : "POST"
        }
      );

      if (!response.ok) {
        const errorMessage = await response.text();

        throw new Error(
          errorMessage || "Unable to update follow"
        );
      }

      const statusResponse = await fetch(
        `${API}/follows/is-following/${userId}/${selectedUser.id}`
      );

      if (!statusResponse.ok) {
        throw new Error("Unable to refresh follow status");
      }

      const status = await statusResponse.json();

      setIsFollowing(Boolean(status));

      await loadFollowData(selectedUser.id);

    } catch (error) {
      console.error("Follow error:", error);
      alert(error.message);

    } finally {
      setFollowLoading(false);
    }
  };

  // UPDATE PROFILE
  const updateProfile = async () => {
    if (
      !profileForm.username.trim() ||
      !profileForm.email.trim()
    ) {
      alert("Please fill all fields!");
      return;
    }

    try {
      const response = await fetch(
        `${API}/users/profile/${userId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(profileForm)
        }
      );

      if (!response.ok) {
        throw new Error("Unable to update profile");
      }

      const updatedProfile = await response.json();

      setProfile(updatedProfile);

      const updatedUser = {
        ...currentUser,
        username: updatedProfile.username,
        email: updatedProfile.email
      };

      setCurrentUser(updatedUser);

      localStorage.setItem(
        "connectsphereUser",
        JSON.stringify(updatedUser)
      );

      setEditingProfile(false);

      alert("Profile updated successfully!");

    } catch (error) {
      alert(error.message);
    }
  };

  // SELECT IMAGE
  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image!");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be below 5MB!");
      e.target.value = "";
      return;
    }

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // REMOVE SELECTED IMAGE
  const removeSelectedImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setSelectedImage(null);
    setImagePreview("");

    const input = document.getElementById("post-image-input");

    if (input) {
      input.value = "";
    }
  };

  // CREATE POST
  const createPost = async () => {
    if (!content.trim() && !selectedImage) {
      alert("Write something or select an image!");
      return;
    }

    try {
      let imageUrl = "";

      if (selectedImage) {
        const formData = new FormData();

        formData.append("file", selectedImage);

        const uploadResponse = await fetch(
          `${API}/images/upload`,
          {
            method: "POST",
            body: formData
          }
        );

        if (!uploadResponse.ok) {
          throw new Error("Image upload failed");
        }

        const uploadData = await uploadResponse.json();

        imageUrl = uploadData.imageUrl;
      }

      const response = await fetch(`${API}/posts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          content,
          userId,
          imageUrl
        })
      });

      if (!response.ok) {
        throw new Error("Unable to create post");
      }

      setContent("");
      removeSelectedImage();

      await loadPosts();

      alert("Post published successfully!");

    } catch (error) {
      alert(error.message);
    }
  };

  // LIKE AND UNLIKE
  const toggleLike = async (postId) => {
    const alreadyLiked = likedPosts.includes(postId);

    try {
      const response = await fetch(
        `${API}/likes/${postId}/${userId}`,
        {
          method: alreadyLiked ? "DELETE" : "POST"
        }
      );

      if (!response.ok) {
        throw new Error("Unable to update like");
      }

      setLikedPosts((prev) =>
        alreadyLiked
          ? prev.filter((id) => id !== postId)
          : [...prev, postId]
      );

      setLikes((prev) => ({
        ...prev,
        [postId]: Math.max(
          0,
          (prev[postId] || 0) + (alreadyLiked ? -1 : 1)
        )
      }));

    } catch (error) {
      alert(error.message);
    }
  };

  // START EDITING
  const startEditingPost = (post) => {
    setEditingPostId(post.id);
    setEditPostContent(post.content || "");
  };

  // CANCEL EDITING
  const cancelEditingPost = () => {
    setEditingPostId(null);
    setEditPostContent("");
  };

  // SAVE EDITED POST
  const saveEditedPost = async (postId) => {
    if (!editPostContent.trim()) {
      alert("Post cannot be empty!");
      return;
    }

    try {
      const response = await fetch(`${API}/posts/${postId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          content: editPostContent,
          userId
        })
      });

      if (!response.ok) {
        throw new Error("Unable to update post");
      }

      setEditingPostId(null);
      setEditPostContent("");

      await loadPosts();

      alert("Post updated successfully!");

    } catch (error) {
      alert(error.message);
    }
  };

  // DELETE POST
  const deletePost = async (postId) => {
    if (
      !window.confirm("Are you sure you want to delete this post?")
    ) {
      return;
    }

    try {
      const response = await fetch(
        `${API}/posts/${postId}`,
        {
          method: "DELETE"
        }
      );

      if (!response.ok) {
        throw new Error("Unable to delete post");
      }

      await loadPosts();

      alert("Post deleted successfully!");

    } catch (error) {
      alert(error.message);
    }
  };

  // LOAD COMMENTS
  const loadComments = async (postId) => {
    try {
      const response = await fetch(
        `${API}/comments/post/${postId}`
      );

      if (!response.ok) {
        throw new Error("Unable to load comments");
      }

      const data = await response.json();

      setComments((prev) => ({
        ...prev,
        [postId]: data
      }));

    } catch (error) {
      alert(error.message);
    }
  };

  // ADD COMMENT
  const addComment = async (postId) => {
    const comment = commentText[postId];

    if (!comment?.trim()) return;

    try {
      const response = await fetch(
        `${API}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            content: comment,
            postId,
            userId
          })
        }
      );

      if (!response.ok) {
        throw new Error("Unable to add comment");
      }

      setCommentText((prev) => ({
        ...prev,
        [postId]: ""
      }));

      await loadComments(postId);

    } catch (error) {
      alert(error.message);
    }
  };

  // LOGIN PAGE
  if (!currentUser) {
    return (
      <div className="auth-page">
        <div className="auth-box">

          <h1>ConnectSphere<span>.</span></h1>

          <h2>
            {authMode === "login"
              ? "Welcome Back"
              : "Create Account"}
          </h2>

          {authMode === "register" && (
            <input
              type="text"
              placeholder="Username"
              value={authForm.username}
              onChange={(e) =>
                setAuthForm({
                  ...authForm,
                  username: e.target.value
                })
              }
            />
          )}

          <input
            type="email"
            placeholder="Email Address"
            value={authForm.email}
            onChange={(e) =>
              setAuthForm({
                ...authForm,
                email: e.target.value
              })
            }
          />

          <input
            type="password"
            placeholder="Password"
            value={authForm.password}
            onChange={(e) =>
              setAuthForm({
                ...authForm,
                password: e.target.value
              })
            }
          />

          <button
            onClick={
              authMode === "login"
                ? handleLogin
                : handleRegister
            }
          >
            {authMode === "login" ? "Login" : "Register"}
          </button>

          <p
            className="auth-switch"
            onClick={() =>
              setAuthMode(
                authMode === "login"
                  ? "register"
                  : "login"
              )
            }
          >
            {authMode === "login"
              ? "New user? Register here"
              : "Already registered? Login here"}
          </p>

        </div>
      </div>
    );
  }

  // MAIN APPLICATION
  return (
    <div className="app">

      {/* NAVBAR */}
      <header className="navbar">

        <h1
          className="logo"
          onClick={() => {
            setShowProfile(false);
            setSelectedUser(null);
            setShowSavedPosts(false);
            closeFollowList();
          }}
        >
          ConnectSphere<span>.</span>
        </h1>

        {/* SEARCH */}
        <div className="search-container">

          <input
            type="text"
            placeholder="Search people..."
            value={searchTerm}
            onChange={(e) => searchUsers(e.target.value)}
          />

          {searchTerm.trim() !== "" && (
            <div className="search-results">

              {searchResults.length > 0 ? (
                searchResults.map((user) => (
                  <div
                    className="search-result-item"
                    key={user.id}
                    onClick={() => viewUserProfile(user.id)}
                  >
                    <span className="search-avatar">👤</span>

                    <div>
                      <strong>{user.username}</strong>
                      <small>{user.email}</small>
                    </div>
                  </div>
                ))
              ) : (
                <p className="no-results">
                  No users found
                </p>
              )}

            </div>
          )}

        </div>

        {/* NOTIFICATIONS AND USER */}
        <div className="nav-user">

          <button
            type="button"
            onClick={() => {
              setShowNotifications((previous) => !previous);
              loadNotifications();
            }}
          >
            🔔 Notifications
            {unreadCount > 0 ? ` (${unreadCount})` : ""}
          </button>

          <span>👤 {currentUser.username}</span>

          <button onClick={handleLogout}>
            Logout
          </button>

        </div>

      </header>

      {/* NOTIFICATION PANEL */}
      {showNotifications && (
        <div
          className="notification-panel"
          style={{
            position: "absolute",
            top: "75px",
            right: "30px",
            width: "360px",
            maxWidth: "calc(100vw - 30px)",
            maxHeight: "420px",
            overflowY: "auto",
            background: "#172033",
            color: "#ffffff",
            padding: "16px",
            borderRadius: "12px",
            boxShadow: "0 6px 24px rgba(0, 0, 0, 0.18)",
            zIndex: 1000
          }}
        >

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px"
            }}
          >
            <h3 style={{ margin: 0 }}>
              Notifications
            </h3>

            <button
              type="button"
              onClick={() => setShowNotifications(false)}
            >
              Close ✕
            </button>
          </div>

          {notifications.length === 0 ? (
            <p>No notifications yet.</p>
          ) : (
            notifications.map((notification) => {
              const read = isNotificationRead(notification);

              return (
                <div
                  key={notification.id}
                  style={{
                    padding: "12px",
                    marginTop: "12px",
                    borderRadius: "8px",
                    background: read ? "#f3f4f6" : "#e8f1ff",
                    border: "1px solid #e5e7eb",
                    color: "#172033"
                  }}
                >

                  <p style={{ margin: "0 0 8px" }}>
                    {notification.message}
                  </p>

                  <small
                    style={{
                      display: "block",
                      marginBottom: "10px"
                    }}
                  >
                    {notification.type || "UPDATE"}

                    {notification.createdAt
                      ? ` · ${new Date(
                          notification.createdAt
                        ).toLocaleString()}`
                      : ""}
                  </small>

                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      flexWrap: "wrap"
                    }}
                  >

                    {!read && (
                      <button
                        type="button"
                        onClick={() => markAsRead(notification.id)}
                      >
                        Mark as read
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => deleteNotification(notification.id)}
                    >
                      Delete
                    </button>

                  </div>

                </div>
              );
            })
          )}

        </div>
      )}

      {/* MAIN LAYOUT */}
      <main className="layout">

        {/* LEFT SIDEBAR */}
        <aside className="sidebar">

          <h3>Menu</h3>

          <p
            onClick={() => {
              setShowProfile(false);
              setSelectedUser(null);
              setShowSavedPosts(false);
              closeFollowList();
            }}
          >
            🏠 Home
          </p>

          <p
            onClick={() => {
              setShowProfile(false);
              setSelectedUser(null);
              setShowSavedPosts(true);
              closeFollowList();
              loadSavedPosts();
            }}
          >
            🔖 Saved Posts
          </p>

          <p
            onClick={() => {
              setShowSavedPosts(false);
              setSearchTerm("");
              setSearchResults([]);
              closeFollowList();
              loadProfile();
            }}
          >
            👤 My Profile
          </p>

          <p
            onClick={() => {
              setShowNotifications(true);
              loadNotifications();
            }}
          >
            🔔 Notifications
            {unreadCount > 0 ? ` (${unreadCount})` : ""}
          </p>

          <p>⚙️ Settings</p>

        </aside>

        {/* FEED */}
        <section className="feed">

          {/* FOLLOWERS / FOLLOWING LIST */}
          {followListType && (
            <div className="profile-card">

              <div className="profile-header">
                <h2>
                  {followListType === "followers"
                    ? "Followers"
                    : "Following"}
                </h2>

                <button
                  type="button"
                  onClick={closeFollowList}
                >
                  ✕ Close
                </button>
              </div>

              {followListLoading ? (
                <p>Loading users...</p>
              ) : followListUsers.length === 0 ? (
                <p>No users found.</p>
              ) : (
                <div className="follow-list">

                  {followListUsers.map((user) => (
                    <div
                      key={user.id}
                      className="follow-list-user"
                      onClick={() => {
                        closeFollowList();
                        viewUserProfile(user.id);
                      }}
                      style={{
                        cursor: "pointer",
                        padding: "12px",
                        borderBottom: "1px solid #ddd"
                      }}
                    >
                      👤 {user.username || user.name || "User"}
                    </div>
                  ))}

                </div>
              )}

            </div>
          )}

          {/* OTHER USER PROFILE */}
          {selectedUser ? (

            <div className="profile-card">

              <div className="profile-header">

                <div className="profile-avatar">
                  👤
                </div>

                <h2>{selectedUser.username}</h2>

                <p>User Profile</p>

              </div>

              <div className="profile-details">

                <div className="profile-field">
                  <label>Username</label>
                  <p>{selectedUser.username}</p>
                </div>

                <div className="profile-field">
                  <label>Email Address</label>
                  <p>{selectedUser.email}</p>
                </div>

                {/* FOLLOWERS AND FOLLOWING */}
                <div className="profile-stats">

                  <div
                    className="profile-stat"
                    style={{ cursor: "pointer" }}
                    onClick={() =>
                      loadFollowLists(selectedUser.id, "followers")
                    }
                  >
                    <strong>{followers}</strong>
                    <span>Followers</span>
                  </div>

                  <div
                    className="profile-stat"
                    style={{ cursor: "pointer" }}
                    onClick={() =>
                      loadFollowLists(selectedUser.id, "following")
                    }
                  >
                    <strong>{following}</strong>
                    <span>Following</span>
                  </div>

                </div>

                {Number(selectedUser.id) !== Number(userId) && (
                  <button
                    className="profile-primary-btn"
                    onClick={toggleFollow}
                    disabled={followLoading}
                  >
                    {followLoading
                      ? "Please wait..."
                      : isFollowing
                        ? "Unfollow"
                        : "Follow"}
                  </button>
                )}

              </div>

              <button
                className="profile-back-btn"
                onClick={() => {
                  setSelectedUser(null);
                  closeFollowList();
                }}
              >
                ← Back to Feed
              </button>

            </div>

          ) : showProfile ? (

            /* MY PROFILE */
            <div className="profile-card">

              <div className="profile-header">

                <div className="profile-avatar">
                  👤
                </div>

                <h2>My Profile</h2>

                <p>Manage your personal information</p>

              </div>

              {!editingProfile ? (

                <div className="profile-details">

                  <div className="profile-field">
                    <label>Username</label>
                    <p>{profile?.username}</p>
                  </div>

                  <div className="profile-field">
                    <label>Email Address</label>
                    <p>{profile?.email}</p>
                  </div>

                  {/* FOLLOWERS AND FOLLOWING */}
                  <div className="profile-stats">

                    <div
                      className="profile-stat"
                      style={{ cursor: "pointer" }}
                      onClick={() =>
                        loadFollowLists(userId, "followers")
                      }
                    >
                      <strong>{followers}</strong>
                      <span>Followers</span>
                    </div>

                    <div
                      className="profile-stat"
                      style={{ cursor: "pointer" }}
                      onClick={() =>
                        loadFollowLists(userId, "following")
                      }
                    >
                      <strong>{following}</strong>
                      <span>Following</span>
                    </div>

                  </div>

                  <button
                    className="profile-primary-btn"
                    onClick={() => setEditingProfile(true)}
                  >
                    Edit Profile
                  </button>

                </div>

              ) : (

                <div className="profile-details">

                  <div className="profile-field">
                    <label>Username</label>

                    <input
                      type="text"
                      value={profileForm.username}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          username: e.target.value
                        })
                      }
                    />
                  </div>

                  <div className="profile-field">
                    <label>Email Address</label>

                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          email: e.target.value
                        })
                      }
                    />
                  </div>

                  <div className="profile-buttons">

                    <button
                      className="profile-primary-btn"
                      onClick={updateProfile}
                    >
                      Save Changes
                    </button>

                    <button
                      className="profile-secondary-btn"
                      onClick={() => setEditingProfile(false)}
                    >
                      Cancel
                    </button>

                  </div>

                </div>
              )}

              <button
                className="profile-back-btn"
                onClick={() => {
                  setShowProfile(false);
                  setEditingProfile(false);
                  closeFollowList();
                }}
              >
                ← Back to Feed
              </button>

            </div>

          ) : (

            /* HOME FEED */
            <>

              <h2>
                {showSavedPosts ? "🔖 Saved Posts" : "Your Feed"}
              </h2>

              {/* CREATE POST */}
              <div className="create-box">

                <h3>Create a post</h3>

                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="What's happening?"
                />

                {/* CUSTOM IMAGE UPLOAD */}
                <div className="image-upload-section">

                  <div className="image-upload-row">

                    <label
                      htmlFor="post-image-input"
                      className="image-upload-btn"
                    >
                      📷 Add Photo
                    </label>

                    <input
                      id="post-image-input"
                      type="file"
                      accept="image/*"
                      onChange={handleImageSelect}
                      hidden
                    />

                    <span className="image-upload-hint">
                      {selectedImage
                        ? selectedImage.name
                        : "JPG, PNG or WEBP · Max 5MB"}
                    </span>

                  </div>

                  {/* IMAGE PREVIEW */}
                  {imagePreview && (
                    <div className="image-preview-container">

                      <img
                        src={imagePreview}
                        alt="Selected preview"
                        className="image-preview"
                      />

                      <button
                        type="button"
                        className="remove-image-btn"
                        onClick={removeSelectedImage}
                      >
                        ✕ Remove Image
                      </button>

                    </div>
                  )}

                </div>

                <button onClick={createPost}>
                  Publish Post
                </button>

              </div>

              {/* DISPLAY POSTS OR BOOKMARKED POSTS */}
              {showSavedPosts && savedPosts.length === 0 && (
                <p className="empty-saved-posts">
                  You haven't saved any posts yet.
                </p>
              )}

              {(showSavedPosts ? savedPosts : posts).map((post) => {

                const isLiked = likedPosts.includes(post.id);

                return (
                  <article
                    className="post-card"
                    key={post.id}
                  >

                    <div className="post-user">
                      👤 ConnectSphere User
                    </div>

                    {/* EDIT POST */}
                    {editingPostId === post.id ? (

                      <div className="edit-post-box">

                        <textarea
                          value={editPostContent}
                          onChange={(e) =>
                            setEditPostContent(e.target.value)
                          }
                        />

                        <div className="edit-post-buttons">

                          <button
                            className="save-post-btn"
                            onClick={() => saveEditedPost(post.id)}
                          >
                            Save Changes
                          </button>

                          <button
                            className="cancel-post-btn"
                            onClick={cancelEditingPost}
                          >
                            Cancel
                          </button>

                        </div>

                      </div>

                    ) : (

                      <p>{post.content}</p>

                    )}

                    {/* PUBLISHED POST IMAGE */}
                    {post.imageUrl && (
                      <div className="post-image-container">

                        <img
                          src={getImageUrl(post.imageUrl)}
                          alt="Post"
                          className="post-image"
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            console.error(
                              "Unable to load post image:",
                              getImageUrl(post.imageUrl)
                            );
                          }}
                        />

                      </div>
                    )}

                    <small>
                      {post.createdAt || ""}
                    </small>

                    {/* POST ACTION BUTTONS */}
                    <div className="post-actions">

                      <button onClick={() => toggleLike(post.id)}>
                        {isLiked ? "❤️ Unlike" : "🤍 Like"}
                        ({likes[post.id] || 0})
                      </button>

                      <button onClick={() => toggleSavePost(post.id)}>
                        {savedPosts.some(
                          (savedPost) =>
                            Number(savedPost.id ?? savedPost.postId) ===
                            Number(post.id)
                        )
                          ? "🔖 Saved"
                          : "🔖 Save"}
                      </button>

                      <button onClick={() => loadComments(post.id)}>
                        💬 Load Comments
                      </button>

                      <button onClick={() => startEditingPost(post)}>
                        ✏️ Edit Post
                      </button>

                      <button onClick={() => deletePost(post.id)}>
                        🗑️ Delete Post
                      </button>

                    </div>

                    {/* COMMENTS */}
                    <div className="comments">

                      <input
                        placeholder="Write a comment..."
                        value={commentText[post.id] || ""}
                        onChange={(e) =>
                          setCommentText((prev) => ({
                            ...prev,
                            [post.id]: e.target.value
                          }))
                        }
                      />

                      <button onClick={() => addComment(post.id)}>
                        Send
                      </button>

                      {(comments[post.id] || []).map((comment) => (
                        <p key={comment.id}>
                          <strong>
                            {comment.username || "User"}:
                          </strong>{" "}
                          {comment.content}
                        </p>
                      ))}

                    </div>

                  </article>
                );
              })}

            </>
          )}

        </section>

        {/* RIGHT SIDEBAR */}
        <aside className="rightbar">

          <h3>About ConnectSphere</h3>

          <p>Connect. Share. Discover.</p>

          <p>Welcome to your community!</p>

        </aside>

      </main>

    </div>
  );
}

export default App;