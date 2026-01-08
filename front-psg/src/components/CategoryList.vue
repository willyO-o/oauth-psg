<template>
  <div class="category-list">
    <div class="list-header">
      <h3>Lista de Categorías</h3>
      <button class="btn btn-primary" @click="$emit('create')">
        + Nueva Categoría
      </button>
    </div>

    <div v-if="loading" class="loading">
      Cargando categorías...
    </div>

    <div v-else-if="categories.length === 0" class="empty-state">
      <p>No hay categorías registradas.</p>
      <button class="btn btn-primary" @click="$emit('create')">
        Crear Primera Categoría
      </button>
    </div>

    <div v-else class="table-container">
      <table class="categories-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Estado</th>
            <th>Fecha Creación</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="category in categories" :key="category.id">
            <td>{{ category.id }}</td>
            <td class="category-name">{{ category.name }}</td>
            <td class="category-description">
              {{ category.description || 'Sin descripción' }}
            </td>
            <td>
              <span :class="['badge', category.isActive ? 'badge-active' : 'badge-inactive']">
                {{ category.isActive ? 'Activa' : 'Inactiva' }}
              </span>
            </td>
            <td>{{ formatDate(category.createdAt) }}</td>
            <td class="actions">
              <button
                class="btn-icon btn-edit"
                @click="$emit('edit', category)"
                title="Editar"
              >
                ✏️
              </button>
              <button
                class="btn-icon btn-delete"
                @click="$emit('delete', category)"
                title="Eliminar"
              >
                🗑️
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
defineProps({
  categories: {
    type: Array,
    required: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

defineEmits(['create', 'edit', 'delete']);

const formatDate = (dateString) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};
</script>

<style scoped>
.category-list {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.list-header h3 {
  margin: 0;
  color: #333;
}

.loading {
  text-align: center;
  padding: 40px;
  color: #666;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #666;
}

.empty-state p {
  margin-bottom: 20px;
}

.table-container {
  overflow-x: auto;
}

.categories-table {
  width: 100%;
  border-collapse: collapse;
}

.categories-table th,
.categories-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

.categories-table th {
  background-color: #f8f9fa;
  font-weight: 600;
  color: #333;
}

.categories-table tbody tr:hover {
  background-color: #f8f9fa;
}

.category-name {
  font-weight: 500;
  color: #333;
}

.category-description {
  color: #666;
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.badge-active {
  background-color: #d4edda;
  color: #155724;
}

.badge-inactive {
  background-color: #f8d7da;
  color: #721c24;
}

.actions {
  display: flex;
  gap: 8px;
}

.btn-icon {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 18px;
  padding: 4px 8px;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.btn-icon:hover {
  background-color: #f0f0f0;
}

.btn-edit:hover {
  background-color: #e3f2fd;
}

.btn-delete:hover {
  background-color: #ffebee;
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

.btn:hover {
  opacity: 0.8;
}

.btn-primary {
  background-color: #4CAF50;
  color: white;
}
</style>
