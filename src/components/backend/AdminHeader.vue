<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'

const route = useRoute()

const counts = ref({ activeProducts: 0, inactiveProducts: 0, unhandledOrders: 0, shippingOrders: 0 })

onMounted(fetchStats)
watch(() => route.path, fetchStats)

async function fetchStats() {
  const res = await fetch('/api/admin/stats', {
    headers: { 'Accept': 'application/json' },
  })
  if (res.ok) {
    counts.value = await res.json()
  }
}

function logout() {
  window.location.href = '/logout'
}

const activeTab = computed(() => {
  const path = route.path
  const type = route.query.type
  if (path.startsWith('/admin/product')) {
    return type === 'unlisted' ? 'unlisted' : 'product'
  }
  if (path.startsWith('/admin/orders')) {
    return type || 'unhandled'
  }
  return 'product'
})
</script>

<template>
  <div class="logout">
    <input type="button" class="btn-logout right" value="登出" @click="logout">
  </div>
  <div class="topbar">
    <div class="row">
      <a href="/admin/product">
        <div :class="activeTab === 'product' ? 'border' : 'col'">
          <p>商品(<span>{{ counts.activeProducts }}</span>)</p>
        </div>
      </a>
      <a href="/admin/product?type=unlisted">
        <div :class="activeTab === 'unlisted' ? 'border' : 'col'">
          <p>已下架(<span>{{ counts.inactiveProducts }}</span>)</p>
        </div>
      </a>
      <RouterLink to="/admin/orders?type=unhandled">
        <div :class="activeTab === 'unhandled' ? 'border' : 'col'">
          <p>待出貨(<span class="count">{{ counts.unhandledOrders }}</span>)</p>
        </div>
      </RouterLink>
      <RouterLink to="/admin/orders?type=shipping">
        <div :class="activeTab === 'shipping' ? 'border' : 'col'">
          <p>待收貨(<span class="count">{{ counts.shippingOrders }}</span>)</p>
        </div>
      </RouterLink>
      <RouterLink to="/admin/orders?type=completed">
        <div :class="activeTab === 'completed' ? 'border' : 'col'">
          <p>已完成</p>
        </div>
      </RouterLink>
      <RouterLink to="/admin/orders?type=cancel">
        <div :class="activeTab === 'cancel' ? 'border' : 'col'">
          <p>已取消</p>
        </div>
      </RouterLink>
    </div>
  </div>
</template>

<style scoped>
.logout {
	grid-column: 2;
	grid-row: 1;
}
.btn-logout {
	width: 43px;
	height: 23px;
}
.right {
	float: right;
}
.topbar {
	background: #ffffff;
	width: 100%;
	height: 58px;
	grid-column: 2;
	grid-row: 2;
}
.topbar p {
	color: #000;
	display: inline-block;
}
.topbar div {
	display: flex;
	justify-content: center;    
	align-items: center;   
}
.row {
	position: relative;
	top: 5%;
    left: 50%;
	width: 680px;
	transform: translate(-50%,0%);
}
.border {
	position: relative;
	display: inline-block;
	background: #ffffff;
	width: 100px;
    height: 40px;
	padding: 5px;
	border-width: 4px;
	border-bottom-style: inset;
	border-color: #ff4848;
}
.col {
	position: relative;
	display: inline-block;
	background: #ffffff;
	width: 100px;
    height: 40px;
	padding: 5px;
	border-width: 4px;
	border-bottom-style: inset;
	border-color: #ffffff;
}
</style>