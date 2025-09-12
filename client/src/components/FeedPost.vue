<template>
  <div class="feed-post card h-100 shadow-sm">
    <!-- Post Header -->
    <div class="card-header bg-white border-0 pt-3">
      <div class="d-flex justify-content-between align-items-start">
        <div class="d-flex align-items-center">
          <div class="author-avatar me-2">
            <img v-if="author?.avatar" :src="author.avatar" :alt="author?.name || 'Author'" class="img-fluid rounded-circle" />
            <div v-else class="avatar-placeholder d-flex align-items-center justify-content-center">
              {{ (author?.name || 'A').charAt(0).toUpperCase() }}
            </div>
          </div>
          <div class="author-details">
            <h6 class="author-name mb-0 fw-semibold">{{ author?.name || 'Anonymous' }}</h6>
            <div class="post-meta d-flex align-items-center text-muted">
              <small>{{ formattedDate }}</small>
              <span class="mx-1">•</span>
              <small>{{ readTime }}</small>
            </div>
          </div>
        </div>
        <button class="btn btn-link text-muted p-0" @click="showMoreOptions = !showMoreOptions">
          <i class="bi bi-three-dots-vertical"></i>
        </button>
      </div>
    </div>

    <!-- Post Content -->
    <div class="card-body d-flex flex-column">
      <h5 class="card-title fw-bold mb-2">{{ post.title }}</h5>
      <p class="card-text text-muted flex-grow-1 mb-3">
        {{ post.excerpt || post.content.substring(0, 120) + '...' }}
      </p>
      
      <!-- Post Image -->
      <div class="post-image mb-3 rounded overflow-hidden">
        <img 
          v-if="post.featured_image" 
          :src="`http://localhost:8000/storage/${post.featured_image}`" 
          :alt="post.title" 
          class="img-fluid w-100"
          style="height: 180px; object-fit: cover;"
        />
      </div>

      <!-- Tags -->
      <div class="post-tags mb-3" v-if="post.tags && post.tags.length">
        <span 
          v-for="tag in post.tags.slice(0, 2)" 
          :key="tag.id"
          class="badge bg-light text-muted me-1 mb-1"
        >
          #{{ tag.name }}
        </span>
        <span v-if="post.tags.length > 2" class="badge bg-light text-muted">+{{ post.tags.length - 2 }}</span>
      </div>
    </div>

    <!-- Post Footer -->
    <div class="card-footer bg-white border-top-0 pt-0 pb-3 px-3">
      <div class="d-flex justify-content-between align-items-center">
        <button class="btn btn-sm btn-outline-secondary me-2" @click="onLike">
          <i class="bi" :class="post.is_liked ? 'bi-heart-fill text-danger' : 'bi-heart'"></i>
          <span class="ms-1">{{ post.likes_count || 0 }}</span>
        </button>
        
        <button class="btn btn-sm btn-outline-secondary me-2" @click="onComment">
          <i class="bi bi-chat-left-text"></i>
          <span class="ms-1">{{ post.comments_count || 0 }}</span>
        </button>
        
        <div class="dropdown ms-auto">
          <button class="btn btn-sm btn-outline-secondary" @click="handleShare">
            <i class="bi bi-share"></i>
          </button>
          
          <ul v-if="showShareDropdown" class="dropdown-menu show" style="display: block; position: absolute; inset: 0px auto auto 0px; margin: 0px; transform: translate(-80%, -100%);">
            <li><a class="dropdown-item" href="#" @click.prevent="copyLink"><i class="bi bi-link-45deg me-2"></i>Copy Link</a></li>
            <li><a class="dropdown-item" href="#" @click.prevent="shareToTwitter"><i class="bi bi-twitter me-2"></i>Twitter</a></li>
            <li><a class="dropdown-item" href="#" @click.prevent="shareToFacebook"><i class="bi bi-facebook me-2"></i>Facebook</a></li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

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
      showMoreOptions: false,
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
    onLike() {
      this.$emit('like', this.post.slug)
    },
    onComment() {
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
  },
}
</script>

<style scoped>
.feed-post {
  transition: all 0.3s ease;
  border: 1px solid rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.feed-post:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.08) !important;
}

.author-avatar {
  width: 36px;
  height: 36px;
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
  background: linear-gradient(135deg, #6c5ce7, #a29bfe);
  color: white;
  font-weight: 600;
  font-size: 0.9rem;
}

.author-name {
  font-size: 0.9rem;
  color: #2d3436;
}

.post-meta {
  font-size: 0.75rem;
  color: #636e72;
}

.card-title {
  font-size: 1.1rem;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-text {
  font-size: 0.9rem;
  color: #636e72;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.post-image {
  border-radius: 8px;
  overflow: hidden;
  background-color: #f8f9fa;
}

.post-tags {
  margin-top: auto;
}

.badge {
  font-weight: 400;
  padding: 0.35em 0.65em;
  font-size: 0.75em;
}

.btn-outline-secondary {
  border-color: #e9ecef;
  color: #6c757d;
  padding: 0.25rem 0.75rem;
}

.btn-outline-secondary:hover {
  background-color: #f8f9fa;
  color: #495057;
}

.dropdown-menu {
  min-width: 180px;
  border: none;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  padding: 0.5rem;
}

.dropdown-item {
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-size: 0.85rem;
  color: #2d3436;
}

.dropdown-item:hover {
  background-color: #f8f9fa;
  color: #6c5ce7;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .card-title {
    font-size: 1rem;
  }
  
  .card-text {
    font-size: 0.85rem;
  }
  
  .post-image img {
    height: 160px;
  }
  
  .btn {
    padding: 0.2rem 0.6rem;
    font-size: 0.8rem;
  }
}
</style>
