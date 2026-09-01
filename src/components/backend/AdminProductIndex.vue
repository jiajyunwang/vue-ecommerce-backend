<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const products = ref([])
const selectedIds = ref([])
const loading = ref(false)

const type = computed(() => route.query.type === 'unlisted' ? 'unlisted' : 'listed')

const allSelected = computed({
  get: () => products.value.length > 0 && selectedIds.value.length === products.value.length,
  set: (val) => {
    selectedIds.value = val ? products.value.map(p => p.id) : []
  },
})

onMounted(fetchProducts)
watch(type, fetchProducts)

async function fetchProducts() {
  loading.value = true
  try {
    const res = await fetch(`/api/admin/products?type=${type.value}`, {
      headers: { 'Accept': 'application/json' },
    })
    products.value = await res.json()
    selectedIds.value = []
  } finally {
    loading.value = false
  }
}

function toggleSelect(id) {
  const idx = selectedIds.value.indexOf(id)
  if (idx === -1) selectedIds.value.push(id)
  else selectedIds.value.splice(idx, 1)
}

function getCsrfToken() {
  const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : ''
}

async function apiPost(url, body = null) {
  const opts = {
    method: 'POST',
    headers: { 'Accept': 'application/json', 'X-XSRF-TOKEN': getCsrfToken() },
  }
  if (body) {
    opts.headers['Content-Type'] = 'application/json'
    opts.body = JSON.stringify(body)
  }
  await fetch(url, opts)
  await fetchProducts()
}

const toInactive = (id) => apiPost(`/api/admin/product/to-inactive/${id}`)
const toActive   = (id) => apiPost(`/api/admin/product/to-active/${id}`)
const singleDelete = (id) => apiPost(`/api/admin/product/destroy/${id}`)

async function batchDelete() {
  if (!selectedIds.value.length) return
  await apiPost('/api/admin/product/destroy-products', { check: selectedIds.value })
}

function editProduct(id) {
  router.push(`/admin/product/${id}/edit`)
}
</script>

<template>
  <div class="card">
    <div class="card-header bg-light">
      <div class="left">
        <div class="check-all">
          <input type="checkbox" v-model="allSelected">
          <label>全選</label>
        </div>&emsp;
        <div class="btn-delete">
          <button id="delete" type="button" @click="batchDelete">刪除</button>
        </div>
      </div>
      <div v-if="type === 'listed'" class="right">
        <div class="btn-product-create right">
          <RouterLink to="/admin/product/create">
            <div><p><i class="ti-plus"></i> 新增商品</p></div>
          </RouterLink>
        </div>
      </div>
    </div>
    <div class="card-body">
      <div v-if="loading" class="text-center">載入中...</div>
      <table v-else class="table table-product" id="product-dataTable" width="100%" cellspacing="0">
        <thead>
          <tr>
            <th>商品</th>
            <th>價錢</th>
            <th>庫存</th>
            <th>圖片</th>
            <th>操作</th>
          </tr>
        </thead>
        <tfoot>
          <tr>
            <th>商品</th>
            <th>價錢</th>
            <th>庫存</th>
            <th>圖片</th>
            <th>操作</th>
          </tr>
        </tfoot>
        <tbody>
          <tr v-for="product in products" :key="product.id">
            <td>
              <div class="product-title">
                <input
                  type="checkbox"
                  :checked="selectedIds.includes(product.id)"
                  @change="toggleSelect(product.id)"
                >
                <a :href="`/product/${product.id}`">{{ product.title }}</a>
              </div>
            </td>
            <td class="text-center"><p>{{ product.price }}</p></td>
            <td class="text-center"><p>{{ product.stock }}</p></td>
            <td class="text-center">
              <img :src="product.photo" style="max-width:80px">
            </td>
            <td>
              <button title="編輯" class="btn-edit" @click="editProduct(product.id)">
                <i class="ti-pencil-alt"></i>
              </button>
              <button v-if="type === 'listed'" title="下架" class="to-inactive" @click="toInactive(product.id)">
                <i class="ti-import"></i>
              </button>
              <button v-else-if="type === 'unlisted'" title="上架" class="to-active" @click="toActive(product.id)">
                <i class="ti-export"></i>
              </button>
              <button title="刪除" class="btn-delete" @click="singleDelete(product.id)">
                <i class="ti-trash"></i>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.card {
	background: #ffffff;
	width: 100%;
    height: auto;
	grid-column: 2;
	grid-row: 3;
	display: grid;
	grid-template-columns: 0.8fr 2.5fr 2.5fr 0.8fr;
	grid-template-rows: 60px auto;
}
.card .text-center {
	text-align: center; 
}
.card-header {
	height: 60px;
	grid-column: span 4;
	grid-row: 1;
	display: grid;
	grid-template-columns: 0.8fr 2.5fr 2.5fr 0.8fr;
}
.card-header .left {
	display: inline-block;
	grid-column: 2;
}
.card-header .check-all {
	position: relative;
	display: inline-block;
	top: 50%;
	transform: translate(0%,-50%);
}
.card-header .btn-delete {
	position: relative;
	display: inline-block;
	top: 50%;
	transform: translate(0%,-50%);
}
.card-header .right {
	display: inline-block;
	grid-column: 3;
}
.card-header .right div {
	position: relative;
	background: #ff4848;
	width: 156px;
    height: 40px;
	color: #ffffff;
	border-radius: 5px;
}
.card-header .right p {
	position: absolute;
	margin: 0px;
    top: 50%;
    left: 46%;
	transform: translate(-50%,-50%);
}
.card-header > p {
	position: relative;
	font-size: 21px;
	color: #000000;
	left: 200px;
	top: 25px;
	margin: 0;
}
.bg-light {
	background: #f1f1f1;
}
.btn-product-create {
	position: relative;
	width: 156px;
	height: 40px;
	top: 50%;
	transform: translate(0%,-50%);
}
.card-body {
	padding-top: 30px; 
	padding-bottom: 20px;
	grid-column: 2/4;
	grid-row: 2;
}
.card-body .btn-delete {
	width:40px;
	height:40px;
	border-radius: 99em;
	background: #ff0000;
	border: none;
}
.card-body .product-title {
	display: flex;
	max-width: 500px;
}
.table {
	position: relative;
	left: 50%;
	transform: translate(-50%,0%);
	width: 100%;
	margin-bottom: 1rem;
	color: #858796;
}
.table th,
.table td {
	padding: 0.75rem;
}
.table thead th {
	vertical-align: bottom;
	border-bottom: 2px solid #e3e6f0;
}
.table-product th,
.table-product td {
	border: 1px solid #e3e6f0;
	border-bottom: 2px solid #e3e6f0;
}
.table-cart th,
.table-cart td {
	border-bottom: 2px solid #e3e6f0;
}
.table-cart tbody {
	border-top: 2px solid #e3e6f0;
}
.table-cart thead th,
.table-cart thead td {
	border-bottom-width: 2px;
}
.table-cart .stock {
	width: 94px;
}
.table-cart .stock div {
	float: left;
}
.right {
	float: right;
}
.btn-edit {
	width:40px;
	height:40px;
	border-radius: 99em;
	background: #4e73df;
	border: none;
}
.ti-import {
	font-size:x-large;
	color: #ffffff;
}
.ti-pencil-alt {
	font-size:x-large;
	color: #ffffff;
}
.ti-export {
	font-size:x-large;
	color: #ffffff;
}
.ti-trash {
	font-size:x-large;
	color: #ffffff;
}
.to-inactive {
	width:40px;
	height:40px;
	border-radius: 99em;
	background: #ffb74c;
	border: none;
}
.to-active {
	width:40px;
	height:40px;
	border-radius: 99em;
	background: #5ad43b;
	border: none;
}
</style>
