<template>
  <div class="category-form">
    <h3>{{ isEdit ? 'Editar Categoría' : 'Nueva Categoría' }}</h3>
    
    <form @submit.prevent="handleSubmit">
      <div class="form-group">
        <label for="name">Nombre *</label>
        <input
          id="name"
          v-model="formData.name"
          type="text"
          maxlength="100"
          required
          placeholder="Ingrese el nombre de la categoría"
        />
        <small v-if="errors.name" class="error">{{ errors.name }}</small>
      </div>

      <div class="form-group">
        <label for="description">Descripción</label>
        <textarea
          id="description"
          v-model="formData.description"
          rows="4"
          placeholder="Ingrese una descripción (opcional)"
        ></textarea>
      </div>

      <div class="form-group checkbox-group">
        <label>
          <input
            type="checkbox"
            v-model="formData.isActive"
          />
          <span>Categoría activa</span>
        </label>
      </div>

      <div class="form-actions">
        <button type="submit" class="btn btn-primary" :disabled="loading">
          {{ loading ? 'Guardando...' : (isEdit ? 'Actualizar' : 'Crear') }}
        </button>
        <button type="button" class="btn btn-secondary" @click="handleCancel" :disabled="loading">
          Cancelar
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  category: {
    type: Object,
    default: null,
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['submit', 'cancel']);

const formData = ref({
  name: '',
  description: '',
  isActive: true,
});

const errors = ref({
  name: '',
});

const isEdit = ref(false);

// Declarar resetForm antes del watch
const resetForm = () => {
  formData.value = {
    name: '',
    description: '',
    isActive: true,
  };
  errors.value = {};
};

// Cargar datos si es edición
watch(() => props.category, (newCategory) => {
  if (newCategory) {
    formData.value = {
      name: newCategory.name || '',
      description: newCategory.description || '',
      isActive: newCategory.isActive !== undefined ? newCategory.isActive : true,
    };
    isEdit.value = true;
  } else {
    resetForm();
    isEdit.value = false;
  }
}, { immediate: true });

const validateForm = () => {
  errors.value = {};
  let isValid = true;

  if (!formData.value.name || formData.value.name.trim().length === 0) {
    errors.value.name = 'El nombre es requerido';
    isValid = false;
  } else if (formData.value.name.length > 100) {
    errors.value.name = 'El nombre no debe exceder 100 caracteres';
    isValid = false;
  }

  return isValid;
};

const handleSubmit = () => {
  if (validateForm()) {
    emit('submit', { ...formData.value });
  }
};

const handleCancel = () => {
  resetForm();
  emit('cancel');
};

defineExpose({
  resetForm,
});
</script>

<style scoped>
.category-form {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  max-width: 600px;
  margin: 0 auto;
}

.category-form h3 {
  margin-top: 0;
  margin-bottom: 20px;
  color: #333;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: #555;
}

.form-group input[type="text"],
.form-group textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  font-family: inherit;
  box-sizing: border-box;
}

.form-group input[type="text"]:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #4CAF50;
}

.checkbox-group label {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.checkbox-group input[type="checkbox"] {
  margin-right: 8px;
  cursor: pointer;
}

.error {
  color: #dc3545;
  font-size: 12px;
  margin-top: 5px;
  display: block;
}

.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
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

.btn-primary {
  background-color: #4CAF50;
  color: white;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
}
</style>
