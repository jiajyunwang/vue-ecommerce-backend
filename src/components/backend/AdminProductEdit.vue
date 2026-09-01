<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { component as CKEditor } from '@ckeditor/ckeditor5-vue'
import ClassicEditor from '@ckeditor/ckeditor5-build-classic'

const route = useRoute()
const router = useRouter()

const title = ref('')
const price = ref('')
const stock = ref('')
const description = ref('')
const photoFile = ref(null)
const photoPreview = ref('')
const errors = ref({})
const submitting = ref(false)
const loading = ref(true)

function getCsrfToken() {
  const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : ''
}

onMounted(async () => {
  const res = await fetch(`/api/admin/product/${route.params.id}`, {
    headers: { 'Accept': 'application/json' },
  })
  const product = await res.json()
  title.value       = product.title
  price.value       = product.price
  stock.value       = product.stock
  description.value = product.description
  photoPreview.value = product.photo
  loading.value = false
})

function onPhotoChange(e) {
  const file = e.target.files[0]
  if (!file) return
  photoFile.value = file
  photoPreview.value = URL.createObjectURL(file)
}

async function handleSubmit() {
  if (submitting.value) return
  submitting.value = true
  errors.value = {}

  const formData = new FormData()
  formData.append('title', title.value)
  formData.append('price', price.value)
  formData.append('stock', stock.value)
  formData.append('description', description.value)
  if (photoFile.value) formData.append('photo', photoFile.value)

  try {
    const res = await fetch(`/api/admin/product/${route.params.id}/update`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'X-XSRF-TOKEN': getCsrfToken(),
      },
      body: formData,
    })

    const data = await res.json()
    if (!res.ok) {
      errors.value = data.errors || {}
      return
    }
    router.push('/admin/product')
  } finally {
    submitting.value = false
  }
}


</script>

<template>
  <div v-if="loading" class="card"><div class="card-body">載入中...</div></div>
  <div v-else class="card">
    <div class="card-header">
      <div class="title"><p>編輯商品</p></div>
    </div>
    <div class="card-body">
      <form class="form" @submit.prevent="handleSubmit">
        <div class="form-group">
          <label>商品標題<span>*</span></label>
          <input class="form-control" type="text" v-model="title" required>
          <span v-if="errors.title" class="error">{{ errors.title[0] }}</span>
        </div>

        <div class="form-group">
          <label>價格<span>*</span></label>
          <input class="form-control" type="number" min="1" v-model="price" required>
          <span v-if="errors.price" class="error">{{ errors.price[0] }}</span>
        </div>

        <div class="form-group">
          <label>庫存<span>*</span></label>
          <input class="form-control" type="number" min="0" v-model="stock" required>
          <span v-if="errors.stock" class="error">{{ errors.stock[0] }}</span>
        </div>

        <div class="form-group">
          <label>圖檔</label>
          <input class="form-control" type="file" accept="image/*" @change="onPhotoChange">
          <img v-if="photoPreview" style="max-width:400px" :src="photoPreview">
          <span v-if="errors.photo" class="error">{{ errors.photo[0] }}</span>
        </div>

        <div class="form-group">
          <label>商品詳情<span>*</span></label>
          <CKEditor :editor="ClassicEditor" v-model="description" />
          <span v-if="errors.description" class="error">{{ errors.description[0] }}</span>
        </div>

        <div class="form-group">
          <button class="create-button" type="submit" :disabled="submitting">提交</button>
        </div>
      </form>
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
.title {
	grid-column: 2;
}
.title p {
	margin-top: 32px;
	margin-bottom: 0;
}
.form-group {
	margin-bottom: 1rem;
	width: 100%;
}
.form-group button {
	width: 55px;
	height: 45px;
	background-color: #000000;
	color: #ffffff;
	border-style: solid;
	border-width: 3px;
	border-color: #ffffff;
}
.form-group span {
	color: #ff0000;
}
.form-control {
	display: block;
	width: 423px;
	height: 25px;
}
</style>