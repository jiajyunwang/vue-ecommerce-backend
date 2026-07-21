<script setup>
import { RouterView } from 'vue-router'
import AdminHeader from './AdminHeader.vue'
import '@/assets/admin-style.css'
import '@/assets/themify-icons.css'
import '@/assets/editor.css'
</script>

<template>
  <AdminHeader />
  <RouterView />
</template>
