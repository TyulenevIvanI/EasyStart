<script setup>
defineProps({value:{type:Number,default:0}});
</script>
<template><div class="progress-track" role="progressbar" :aria-valuenow="value" aria-valuemin="0" aria-valuemax="100"><div class="progress-fill" :style="{width:Math.max(0,Math.min(100,value))+'%'}"></div></div></template>
