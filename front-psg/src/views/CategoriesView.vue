<template>
  <div class="categories-view">
    <h1>Gestión de Categorías</h1>

    <!-- Mensajes de alerta -->
    <div v-if="alert.show" :class="['alert', `alert-${alert.type}`]">
      {{ alert.message }}
    </div>

    <!-- Formulario (crear/editar) -->
    <div v-if="showForm" class="form-container">
      <CategoryForm
        :category="selectedCategory"
        :loading="formLoading"
        @submit="handleFormSubmit"
        @cancel="closeForm"
      />
    </div>

    <!-- Lista de categorías -->
    <div v-else class="list-container">
      <CategoryList
        :categories="categories"
        :loading="listLoading"
        @create="openCreateForm"
        @edit="openEditForm"
        @delete="confirmDelete"
      />
    </div>

    <!-- Modal de confirmación de eliminación -->
    <div v-if="showDeleteModal" class="modal-overlay" @click="closeDeleteModal">
      <div class="modal-content" @click.stop>
        <h3>Confirmar Eliminación</h3>
        <p>¿Está seguro de que desea eliminar la categoría <strong>{{ categoryToDelete?.name }}</strong>?</p>
        <p class="warning">Esta acción no se puede deshacer.</p>
        <div class="modal-actions">
          <button class="btn btn-danger" @click="handleDelete" :disabled="deleteLoading">
            {{ deleteLoading ? 'Eliminando...' : 'Eliminar' }}
          </button>
          <button class="btn btn-secondary" @click="closeDeleteModal" :disabled="deleteLoading">
            Cancelar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import CategoryList from '@/components/CategoryList.vue';
import CategoryForm from '@/components/CategoryForm.vue';
import categoryService from '@/services/categoryService';

// Estado de la lista
const categories = ref([]);
const listLoading = ref(false);

// Estado del formulario
const showForm = ref(false);
const selectedCategory = ref(null);
const formLoading = ref(false);

// Estado del modal de eliminación
const showDeleteModal = ref(false);
const categoryToDelete = ref(null);
const deleteLoading = ref(false);

// Estado de alertas
const alert = ref({
  show: false,
  type: 'success', // success, error, warning, info
  message: '',
});

// Cargar categorías
const loadCategories = async () => {
  listLoading.value = true;
  try {
    const data = await categoryService.getAll();
    categories.value = data;
  } catch (error) {
    showAlert('error', 'Error al cargar las categorías');
    console.error(error);
  } finally {
    listLoading.value = false;
  }
};

// Abrir formulario de creación
const openCreateForm = () => {
  selectedCategory.value = null;
  showForm.value = true;
};

// Abrir formulario de edición
const openEditForm = (category) => {
  selectedCategory.value = { ...category };
  showForm.value = true;
};

// Cerrar formulario
const closeForm = () => {
  showForm.value = false;
  selectedCategory.value = null;
};

// Manejar envío del formulario
const handleFormSubmit = async (formData) => {
  formLoading.value = true;
  try {
    if (selectedCategory.value?.id) {
      // Actualizar
      await categoryService.update(selectedCategory.value.id, formData);
      showAlert('success', 'Categoría actualizada correctamente');
    } else {
      // Crear
      await categoryService.create(formData);
      showAlert('success', 'Categoría creada correctamente');
    }
    closeForm();
    await loadCategories();
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Error al guardar la categoría';
    showAlert('error', errorMessage);
    console.error(error);
  } finally {
    formLoading.value = false;
  }
};

// Confirmar eliminación
const confirmDelete = (category) => {
  categoryToDelete.value = category;
  showDeleteModal.value = true;
};

// Cerrar modal de eliminación
const closeDeleteModal = () => {
  showDeleteModal.value = false;
  categoryToDelete.value = null;
};

// Eliminar categoría
const handleDelete = async () => {
  if (!categoryToDelete.value) return;

  deleteLoading.value = true;
  try {
    await categoryService.delete(categoryToDelete.value.id);
    showAlert('success', 'Categoría eliminada correctamente');
    closeDeleteModal();
    await loadCategories();
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Error al eliminar la categoría';
    showAlert('error', errorMessage);
    console.error(error);
  } finally {
    deleteLoading.value = false;
  }
};

// Mostrar alerta
const showAlert = (type, message) => {
  alert.value = {
    show: true,
    type,
    message,
  };

  // Auto-ocultar después de 5 segundos
  setTimeout(() => {
    alert.value.show = false;
  }, 5000);
};

// Cargar categorías al montar el componente
onMounted(() => {
  loadCategories();
});
</script>

<style scoped>
.categories-view {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.categories-view h1 {
  color: #333;
  margin-bottom: 20px;
}

/* Alertas */
.alert {
  padding: 15px 20px;
  border-radius: 4px;
  margin-bottom: 20px;
  font-weight: 500;
}

.alert-success {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.alert-error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.alert-warning {
  background-color: #fff3cd;
  color: #856404;
  border: 1px solid #ffeaa7;
}

.alert-info {
  background-color: #d1ecf1;
  color: #0c5460;
  border: 1px solid #bee5eb;
}

/* Contenedores */
.form-container,
.list-container {
  margin-top: 20px;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 30px;
  border-radius: 8px;
  max-width: 500px;
  width: 90%;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.modal-content h3 {
  margin-top: 0;
  color: #333;
}

.modal-content p {
  color: #666;
  line-height: 1.6;
}

.modal-content .warning {
  color: #dc3545;
  font-weight: 500;
  font-size: 14px;
}

.modal-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
  justify-content: flex-end;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: opacity 0.2s;
}

.btn:hover:not(:disabled) {
  opacity: 0.8;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-danger {
  background-color: #dc3545;
  color: white;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
}
</style>
