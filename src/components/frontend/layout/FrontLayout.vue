<script setup>
import { RouterView } from 'vue-router'
import AppHeader from './AppHeader.vue'
import AppChat from './AppChat.vue'
import '@/assets/style.css'
import '@/assets/themify-icons.css'
</script>

<template>
    <AppHeader />
    <RouterView />
    <AppChat />
</template>
