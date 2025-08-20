<script>
export default {
  name: 'FeedPost',
  props: {
    post: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      showShareDropdown: false,
      shareMessage: '',
    }
  },
  computed: {
    author() {
      return this.post.user || this.post.author || {}
    },
    formattedDate() {
      if (!this.post.created_at) return ''
      return new Date(this.post.created_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    },
    readTime() {
      if (!this.post.content) return '2 min read'
      const wordsPerMinute = 200
      const wordCount = this.post.content.split(' ').length
      const minutes = Math.ceil(wordCount / wordsPerMinute)
      return `${minutes} min read`
    },
  },
  mounted() {
    // Add click outside listener
    document.addEventListener('click', this.handleClickOutside)
  },
  beforeUnmount() {
    // Remove click outside listener
    document.removeEventListener('click', this.handleClickOutside)
  },
  methods: {
    handleClickOutside(event) {
      const shareWrapper = this.$refs.shareWrapper
      if (shareWrapper && !shareWrapper.contains(event.target)) {
        this.showShareDropdown = false
      }
    },
    handleLike() {
      this.$emit('like', this.post.slug)
    },
    handleComment() {
      this.$router.push({
        path: `/blog/${this.post.slug || this.post.id}`,
        query: { scrollToComments: '1' }
      })
    },
    handleShare() {
      this.showShareDropdown = !this.showShareDropdown
    },
    async copyLink() {
      const postUrl = `${window.location.origin}/blog/${this.post.slug || this.post.id}`
      try {
        await navigator.clipboard.writeText(postUrl)
        this.shareMessage = 'Link copied to clipboard!'
        setTimeout(() => {
          this.shareMessage = ''
          this.showShareDropdown = false
        }, 2000)
      } catch (err) {
        this.shareMessage = 'Failed to copy link'
        setTimeout(() => {
          this.shareMessage = ''
        }, 2000)
      }
    },
    shareToTwitter() {
      const postUrl = `${window.location.origin}/blog/${this.post.slug || this.post.id}`
      const text = `Check out this post: ${this.post.title}`
      const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(postUrl)}`
      window.open(twitterUrl, '_blank')
      this.showShareDropdown = false
    },
    shareToFacebook() {
      const postUrl = `${window.location.origin}/blog/${this.post.slug || this.post.id}`
      const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postUrl)}`
      window.open(facebookUrl, '_blank')
      this.showShareDropdown = false
    },
    shareToLinkedIn() {
      const postUrl = `${window.location.origin}/blog/${this.post.slug || this.post.id}`
      const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(postUrl)}`
      window.open(linkedInUrl, '_blank')
      this.showShareDropdown = false
    },
    shareViaEmail() {
      const postUrl = `${window.location.origin}/blog/${this.post.slug || this.post.id}`
      const subject = `Check out this post: ${this.post.title}`
      const body = `I thought you might be interested in this post:\n\n${this.post.title}\n\n${postUrl}`
      const emailUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      window.location.href = emailUrl
      this.showShareDropdown = false
    },
    handleReadMore() {
      this.$router.push(`/blog/${this.post.slug || this.post.id}`)
    },
  },
}
</script>

<template>
  <div class="feed-post">
    <!-- Post Header -->
    <div class="post-header">
      <div class="author-info">
        <div class="author-avatar">
          <img v-if="author?.avatar" :src="author.avatar" :alt="author?.name || 'Author'" />
          <div v-else class="avatar-placeholder">
            {{ (author?.name || 'A').charAt(0).toUpperCase() }}
          </div>
        </div>
        <div class="author-details">
          <h4 class="author-name">{{ author?.name || 'Anonymous' }}</h4>
          <div class="post-meta">
            <span class="post-date">{{ formattedDate }}</span>
            <span class="post-dot">•</span>
            <span class="read-time">{{ readTime }}</span>
          </div>
        </div>
      </div>
      <button class="more-options-btn">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="12" cy="12" r="1" fill="currentColor" />
          <circle cx="19" cy="12" r="1" fill="currentColor" />
          <circle cx="5" cy="12" r="1" fill="currentColor" />
        </svg>
      </button>
    </div>

    <!-- Post Content -->
    <div class="post-content">
      <h3 class="post-title">{{ post.title }}</h3>
      <p class="post-excerpt">{{ post.excerpt || post.content?.substring(0, 150) + '...' }}</p>

      <!-- Post Image (if available) -->
      <div v-if="post.featured_image" class="post-image">
  <img :src="`http://localhost:8000/storage/${post.featured_image}`" :alt="post.title" />
      </div>
    </div>

    <!-- Post Tags -->
    <!-- <div v-if="post.tags && post.tags.length > 0" class="post-tags">
      <span v-for="tag in post.tags.slice(0, 3)" :key="tag.id" class="tag"> #{{ tag.name }} </span>
      <span v-if="post.tags.length > 3" class="more-tags"> +{{ post.tags.length - 3 }} more </span>
    </div> -->

    <!-- Post Actions -->
    <div class="post-actions">
      <button class="action-btn like-btn" @click="handleLike">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M20.84 4.61C20.3292 4.099 19.7228 3.69364 19.0554 3.41708C18.3879 3.14052 17.6725 2.99817 16.95 2.99817C16.2275 2.99817 15.5121 3.14052 14.8446 3.41708C14.1772 3.69364 13.5708 4.099 13.06 4.61L12 5.67L10.94 4.61C9.9083 3.5783 8.50903 2.9987 7.05 2.9987C5.59096 2.9987 4.19169 3.5783 3.16 4.61C2.1283 5.6417 1.5487 7.04097 1.5487 8.5C1.5487 9.95903 2.1283 11.3583 3.16 12.39L12 21.23L20.84 12.39C21.351 11.8792 21.7564 11.2728 22.0329 10.6054C22.3095 9.93789 22.4518 9.22249 22.4518 8.5C22.4518 7.77751 22.3095 7.0621 22.0329 6.39464C21.7564 5.72718 21.351 5.12075 20.84 4.61Z"
            :fill="post.is_liked ? '#ef4444' : 'none'"
            :stroke="post.is_liked ? '#ef4444' : '#6b7280'"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span class="action-text">{{ post.likes_count || 0 }} likes</span>
      </button>

      <button class="action-btn comment-btn" @click="handleComment">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z"
            stroke="#6b7280"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span class="action-text">{{ post.comments_count || 0 }} comments</span>
      </button>

      <div class="share-wrapper" ref="shareWrapper">
        <button class="action-btn share-btn" @click="handleShare">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M4 12V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V12"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M16 6L12 2L8 6"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M12 2V15"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <span class="action-text">Share</span>
        </button>

        <!-- Share Dropdown -->
        <div v-if="showShareDropdown" class="share-dropdown">
          <div v-if="shareMessage" class="share-message">
            {{ shareMessage }}
          </div>
          <div v-else class="share-options">
            <button @click="copyLink" class="share-option">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M10 13C10.4295 13.5741 10.9774 14.0491 11.6066 14.3929C12.2357 14.7367 12.9315 14.9411 13.6467 14.9923C14.3618 15.0435 15.0796 14.9403 15.7513 14.6897C16.4231 14.4392 17.0331 14.047 17.54 13.54L20.54 10.54C21.4508 9.59695 21.9548 8.33394 21.9434 7.02296C21.932 5.71198 21.4061 4.45791 20.4791 3.53087C19.5521 2.60383 18.298 2.07799 16.987 2.0666C15.676 2.0552 14.413 2.55918 13.47 3.47L11.75 5.18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                <path d="M14 11C13.5705 10.4259 13.0226 9.9509 12.3934 9.60706C11.7643 9.26321 11.0685 9.05890 10.3533 9.00769C9.63819 8.95648 8.92037 9.05969 8.24864 9.31023C7.57691 9.56077 6.96687 9.95295 6.46 10.46L3.46 13.46C2.54918 14.403 2.04520 15.6661 2.0566 16.9770C2.06799 18.288 2.59383 19.5421 3.52087 20.4691C4.44791 21.3962 5.70198 21.922 7.01296 21.9334C8.32394 21.9448 9.58695 21.4408 10.53 20.53L12.24 18.82" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
              Copy Link
            </button>
            
            <button @click="shareToTwitter" class="share-option">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M23 3C22.0424 3.67548 20.9821 4.19211 19.86 4.53C19.2577 3.83751 18.4573 3.34669 17.567 3.12393C16.6767 2.90116 15.7395 2.95718 14.8821 3.28445C14.0247 3.61171 13.2884 4.19445 12.773 4.95371C12.2575 5.71297 11.9877 6.61435 12 7.53V8.53C10.2426 8.57557 8.50127 8.18581 6.93101 7.39624C5.36074 6.60667 4.01032 5.43666 3 4C3 4 -1 13 8 17C5.94053 18.398 3.48716 19.099 1 19C10 24 21 19 21 7.5C20.9991 7.22145 20.9723 6.94359 20.92 6.67C21.9406 5.66349 22.6608 4.39271 23 3V3Z" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
              Twitter
            </button>
            
            <button @click="shareToFacebook" class="share-option">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M18 2H15C13.6739 2 12.4021 2.52678 11.4645 3.46447C10.5268 4.40215 10 5.67392 10 7V10H7V14H10V22H14V14H17L18 10H14V7C14 6.73478 14.1054 6.48043 14.2929 6.29289C14.4804 6.10536 14.7348 6 15 6H18V2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
              Facebook
            </button>
            
            <button @click="shareToLinkedIn" class="share-option">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M16 8C17.5913 8 19.1174 8.63214 20.2426 9.75736C21.3679 10.8826 22 12.4087 22 14V21H18V14C18 13.4696 17.7893 12.9609 17.4142 12.5858C17.0391 12.2107 16.5304 12 16 12C15.4696 12 14.9609 12.2107 14.5858 12.5858C14.2107 12.9609 14 13.4696 14 14V21H10V14C10 12.4087 10.6321 10.8826 11.7574 9.75736C12.8826 8.63214 14.4087 8 16 8V8Z" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                <rect x="2" y="9" width="4" height="12" stroke="currentColor" stroke-width="2"/>
                <circle cx="4" cy="4" r="2" stroke="currentColor" stroke-width="2"/>
              </svg>
              LinkedIn
            </button>
            
            <button @click="shareViaEmail" class="share-option">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="currentColor" stroke-width="2"/>
                <polyline points="22,6 12,13 2,6" stroke="currentColor" stroke-width="2"/>
              </svg>
              Email
            </button>
          </div>
        </div>
      </div>

      <!-- Read More Button for Feed Posts -->
      <div class="read-more-section">
        <button class="read-more-btn" @click="handleReadMore">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <circle
              cx="12"
              cy="12"
              r="3"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <span class="action-text">Read More</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.feed-post {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
  border: 1px solid rgba(0, 0, 0, 0.05);
  margin-bottom: 1.5rem;
  transition: all 0.3s ease;
}

.feed-post:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

/* Post Header */
.post-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.author-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.author-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #8b5cf6 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 1.2rem;
}

.author-details {
  flex: 1;
}

.author-name {
  font-size: 1rem;
  font-weight: 600;
  color: #334155;
  margin: 0 0 0.25rem 0;
}

.post-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: #64748b;
}

.post-dot {
  color: #cbd5e1;
}

.more-options-btn {
  background: none;
  border: none;
  color: #64748b;
  padding: 0.5rem;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.more-options-btn:hover {
  background-color: #f1f5f9;
  color: #334155;
}

/* Post Content */
.post-content {
  margin-bottom: 1rem;
}

.post-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #334155;
  margin: 0 0 0.75rem 0;
  line-height: 1.4;
}

.post-excerpt {
  font-size: 0.95rem;
  color: #64748b;
  line-height: 1.6;
  margin: 0 0 1rem 0;
}

.post-image {
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 1rem;
}

.post-image img {
  width: 20%;
  height: auto;
  object-fit: cover;
}

/* Post Tags */
.post-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.tag {
  background-color: #f0f9ff;
  color: #0369a1;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  border: 1px solid #e0f2fe;
}

.more-tags {
  color: #64748b;
  font-size: 0.8rem;
  padding: 0.25rem 0.5rem;
}

/* Post Actions */
.post-actions {
  display: flex;
  align-items: center;
  gap: 24px;
  padding-top: 1rem;
  border-top: 1px solid #f1f5f9;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: #6b7280;
  padding: 4px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 14px;
  font-weight: 400;
}

.action-btn:hover {
  background: transparent;
  color: #374151;
}

.like-btn:hover {
  color: #ef4444;
}

.comment-btn:hover {
  color: #3b82f6;
}

.share-btn:hover {
  color: #10b981;
}

.read-more-section {
  display: flex;
  align-items: center;
}

.read-more-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: linear-gradient(135deg, #667eea 0%, #8b5cf6 100%);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.9rem;
  font-weight: 500;
  box-shadow: 0 2px 4px rgba(102, 126, 234, 0.2);
}

.read-more-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(102, 126, 234, 0.3);
}

.action-text {
  font-weight: 500;
}

/* Share Dropdown Styles */
.share-wrapper {
  position: relative;
}

.share-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  padding: 0.5rem;
  min-width: 200px;
  z-index: 1000;
  margin-top: 0.5rem;
}

.share-message {
  padding: 0.75rem;
  text-align: center;
  color: #10b981;
  font-size: 0.875rem;
  font-weight: 500;
}

.share-options {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.share-option {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  background: none;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.875rem;
  color: #374151;
  text-align: left;
  width: 100%;
}

.share-option:hover {
  background-color: #f3f4f6;
  color: #111827;
}

.share-option svg {
  flex-shrink: 0;
  color: #6b7280;
}

.share-option:hover svg {
  color: #374151;
}

/* Responsive Design */
@media (max-width: 768px) {
  .feed-post {
    padding: 1rem;
    margin-bottom: 1rem;
  }

  .post-header {
    margin-bottom: 0.75rem;
  }

  .author-avatar {
    width: 40px;
    height: 40px;
  }

  .post-title {
    font-size: 1.1rem;
  }

  .post-actions {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }

  .post-actions > .action-btn {
    margin-right: 0;
  }

  .read-more-section {
    justify-content: center;
    margin-top: 0.5rem;
  }

  .action-btn {
    padding: 0.5rem;
    font-size: 0.8rem;
    justify-content: center;
  }

  .read-more-btn {
    padding: 0.75rem 1.5rem;
    font-size: 0.9rem;
  }
}
</style>
