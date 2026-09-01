import { createRouter, createWebHistory } from 'vue-router'
import AdminLogin from '@/components/backend/AdminLogin.vue'
import AdminLayout from '@/components/backend/AdminLayout.vue'
import AdminProductIndex from '@/components/backend/AdminProductIndex.vue'
import AdminProductCreate from '@/components/backend/AdminProductCreate.vue'
import AdminProductEdit from '@/components/backend/AdminProductEdit.vue'
import AdminOrderIndex from '@/components/backend/AdminOrderIndex.vue'
import AdminOrderInvoice from '@/components/backend/AdminOrderInvoice.vue'
import axios from 'axios';

const routes = [
    { 
        path: '/admin/login', 
        component: AdminLogin 
    },
    {
        path: '/admin',
        component: AdminLayout,
        children: [
            { 
                path: '', 
                component: AdminProductIndex,
            },
            { 
                path: 'product', 
                component: AdminProductIndex,
            },
            { 
                path: 'product/create', 
                component: AdminProductCreate,
            },
            { 
                path: 'product/:id/edit', 
                component: AdminProductEdit,
            },
            { 
                path: 'orders', 
                component: AdminOrderIndex,
            },
        ],
        meta: {
            requiresAuth: true,
            guard: 'admin'
        }
    },
    { 
        path: '/admin/orders/:id/invoice', 
        component: AdminOrderInvoice,
        meta: { 
            requiresAuth: true,
            guard: 'admin'
        }
    },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// router.beforeEach(async (to, from, next) => {
//   if (to.meta.requiresAuth) {
//     await checkAuth()

//     if (!isAuthenticated) {
//       return next('/login')
//     }
//   }

//   next()
// })


router.beforeEach(async (to) => {

    if (!to.meta.requiresAuth) {
        return true
    }

    try {

        const response = await axios.get('/api/admin/users')
        if (!response.data) {
            return '/admin/login';
        }

        return true

    } catch {

        return '/admin/login'

    }

})

export default router
