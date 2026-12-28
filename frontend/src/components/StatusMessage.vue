<script setup>
defineProps({error:String,loading:Boolean});
</script>
<template><div v-if="error" class="notice error" role="alert">{{error}}</div><div v-else-if="loading" class="notice" role="status">Загрузка данных…</div></template>
