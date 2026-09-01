<script setup>
import { RouterView } from 'vue-router'
import AdminHeader from './AdminHeader.vue'
</script>

<template>
    <div class="bg-primary">
        <AdminHeader />
        <RouterView />
    </div>
</template>

<style scoped>
.bg-primary {
	background-color: #4e73df;
	background-size: cover;
	display: grid;
	grid-template-columns: 0.5fr 4fr 0.5fr;
  	grid-template-rows: 35px 78px auto;
}
</style>