<script setup>
import Icon from './Icon.vue';
import { TEAM, getPriority } from '../../shared/domain.js';
defineProps({ demand: Object, draggable: { type: Boolean, default: true } });
defineEmits(['open','drag']);
const person = name => TEAM.find(p => p.name === name);
const date = value => value ? new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(new Date(`${value}T12:00:00`)).replace('.', '') : 'Sem prazo';
const shortName = name => name ? `${name.split(' ')[0]} ${name.split(' ').at(-1)[0]}.` : 'Sem responsável';
</script>
<template>
  <button class="demand-card" type="button" :class="{ completed: demand.status === 'concluida', 'has-blocker': demand.blocked }" :draggable="draggable" @dragstart="$emit('drag', $event, demand)" @click="$emit('open', demand)" :aria-label="`${demand.id}: ${demand.title}. Prioridade ${getPriority(demand.impact,demand.urgency)}`">
    <div class="card-top"><span class="sector-tag" :class="demand.sector.toLowerCase()">{{ demand.sector }}</span><Icon name="more" :size="18" /></div>
    <span class="card-id">{{ demand.id }}</span>
    <h3>{{ demand.title }}</h3>
    <p class="card-description">{{ demand.description }}</p>
    <div v-if="demand.blocked" class="card-blocker"><Icon name="alert" :size="14"/><span>{{ demand.blocker }}</span></div>
    <div class="card-metadata"><span class="priority" :class="getPriority(demand.impact,demand.urgency).toLowerCase()"><span class="priority-bars"><i></i><i></i><i></i></span>{{ getPriority(demand.impact,demand.urgency) }}</span><span v-if="demand.status === 'concluida'" class="delivered"><Icon name="checks" :size="15"/>Entregue</span></div>
    <div class="card-footer"><span class="card-person"><span class="avatar tiny" :style="{background: person(demand.assignee)?.color || '#edf0f4',color:person(demand.assignee)?.ink || '#6b7585'}">{{ person(demand.assignee)?.initials || '?' }}</span><span>{{ shortName(demand.assignee) }}</span></span><span class="card-date"><Icon name="calendar" :size="13"/>{{ date(demand.dueDate) }}</span></div>
  </button>
</template>
