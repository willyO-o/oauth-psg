<template>

    <h2>Contenido protegido</h2>

</template>

<script setup>


import axiosInstance from '@/services/axiosInstance.js';

import { onMounted, ref } from 'vue';


const cargarCategoria = async () => {
    try {
        const response = await axiosInstance.get('/categories');
        console.log(response.data);
    } catch (error) {
        console.error('Error al cargar la categoría:', error);
    }
};


onMounted(() => {
    cargarCategoria();
});



</script>