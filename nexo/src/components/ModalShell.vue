<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import Icon from './Icon.vue';
defineProps({ title: String, eyebrow: String, wide: Boolean });
const emit = defineEmits(['close']);
const box = ref(null);
const previouslyFocused = document.activeElement;
const previousOverflow = document.body.style.overflow;
function onKey(event) {
  if(event.key === 'Escape') { event.preventDefault(); emit('close'); }
  if(event.key === 'Tab') {
    const focusables = [...box.value.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex="0"]')];
    const first = focusables[0], last = focusables.at(-1);
    if(event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if(!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }
}
onMounted(() => { document.body.style.overflow = 'hidden'; box.value.focus(); document.addEventListener('keydown',onKey); });
onBeforeUnmount(() => { document.body.style.overflow = previousOverflow; document.removeEventListener('keydown',onKey); previouslyFocused?.focus(); });
</script>
<template>
  <Teleport to="body"><div class="modal-backdrop" @mousedown.self="$emit('close')"><section ref="box" class="modal" :class="{wide}" role="dialog" aria-modal="true" aria-labelledby="modal-heading" tabindex="-1"><header class="modal-header"><div><span v-if="eyebrow" class="eyebrow">{{ eyebrow }}</span><h2 id="modal-heading">{{ title }}</h2></div><button type="button" class="icon-btn" aria-label="Fechar janela" @click="$emit('close')"><Icon name="x" :size="21"/></button></header><slot/></section></div></Teleport>
</template>
