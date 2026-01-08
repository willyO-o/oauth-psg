import axiosInstance from './axiosInstance';

const CATEGORY_ENDPOINT = '/categories';

export const categoryService = {
  /**
   * Obtener todas las categorías
   */
  async getAll() {
    try {
      const response = await axiosInstance.get(CATEGORY_ENDPOINT);
      return response.data;
    } catch (error) {
      console.error('Error al obtener categorías:', error);
      throw error;
    }
  },

  /**
   * Obtener una categoría por ID
   */
  async getById(id) {
    try {
      const response = await axiosInstance.get(`${CATEGORY_ENDPOINT}/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error al obtener categoría ${id}:`, error);
      throw error;
    }
  },

  /**
   * Crear una nueva categoría
   */
  async create(categoryData) {
    try {
      const response = await axiosInstance.post(CATEGORY_ENDPOINT, categoryData);
      return response.data;
    } catch (error) {
      console.error('Error al crear categoría:', error);
      throw error;
    }
  },

  /**
   * Actualizar una categoría existente
   */
  async update(id, categoryData) {
    try {
      const response = await axiosInstance.patch(`${CATEGORY_ENDPOINT}/${id}`, categoryData);
      return response.data;
    } catch (error) {
      console.error(`Error al actualizar categoría ${id}:`, error);
      throw error;
    }
  },

  /**
   * Eliminar una categoría
   */
  async delete(id) {
    try {
      const response = await axiosInstance.delete(`${CATEGORY_ENDPOINT}/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error al eliminar categoría ${id}:`, error);
      throw error;
    }
  },
};

export default categoryService;
