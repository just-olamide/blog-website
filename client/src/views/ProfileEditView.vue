<template>
  <div class="profile-edit-page container py-5">
    <h2>Edit Profile</h2>
    <form @submit.prevent="updateProfile">
      <div class="form-group mb-3">
        <label>Name</label>
        <input v-model="form.name" class="form-control" type="text" required />
      </div>
      <div class="form-group mb-3">
        <label>Username</label>
        <input v-model="form.username" class="form-control" type="text" required />
      </div>
      <div class="form-group mb-3">
        <label>Email</label>
        <input v-model="form.email" class="form-control" type="email" required />
      </div>
      <div class="form-group mb-3">
        <label>Bio</label>
        <textarea v-model="form.bio" class="form-control" rows="4"></textarea>
      </div>
      <button class="btn btn-primary" :disabled="saving">
        {{ saving ? 'Saving...' : 'Save Changes' }}
      </button>
      <router-link to="/profile" class="btn btn-link ms-2">Cancel</router-link>
    </form>
  </div>
</template>

<script>
import { useAuthStore } from '@/stores/auth'
import axios from '@/plugins/axios'

export default {
  name: 'ProfileEditView',
  data() {
    return {
      form: {
        name: '',
        username: '',
        email: '',
        bio: '',
      },
      saving: false,
    }
  },
  created() {
    const user = useAuthStore().user
    if (user) {
      this.form.name = user.name || ''
      this.form.username = user.username || ''
      this.form.email = user.email || ''
      this.form.bio = user.bio || ''
    }
  },
  methods: {
    async updateProfile() {
      this.saving = true
      try {
        await axios.put('/profile', this.form)
        this.$router.push('/profile')
      } catch (error) {
        alert('Failed to update profile')
      } finally {
        this.saving = false
      }
    },
  },
}
</script>

<style scoped>
.profile-edit-page {
  max-width: 600px;
  margin: 0 auto;
  color: black;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
  padding: 32px;
}
</style>
