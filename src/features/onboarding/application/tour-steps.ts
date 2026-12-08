import type { Step } from 'react-joyride'

/**
 * Pasos del recorrido. Usan atributos data-tour (no importan componentes de otras features).
 * Los pasos cuyo elemento no existe en la pantalla actual se omiten automáticamente.
 */
export const TOUR_STEPS: Step[] = [
  {
    target: 'body',
    placement: 'center',
    title: '¡Bienvenido!',
    content: 'Te mostramos en 1 minuto cómo moverte por el sistema.',
  },
  {
    target: '[data-tour="sidebar"]',
    placement: 'right',
    title: 'Menú',
    content: 'Aquí ves solo los módulos para los que tienes permiso. Se arma con tu perfil.',
  },
  {
    target: '[data-tour="sidebar-toggle"]',
    title: 'Más espacio',
    content: 'Contrae el menú con este botón o con Ctrl/⌘ + B.',
  },
  {
    target: '[data-tour="filters"]',
    title: 'Filtros',
    content: 'Busca y filtra; los filtros quedan en la URL para que puedas compartir el enlace.',
  },
  {
    target: '[data-tour="create"]',
    title: 'Crear registros',
    content: 'Este botón aparece solo si tu perfil tiene el permiso "Crear".',
  },
  {
    target: '[data-tour="export"]',
    title: 'Exportar',
    content: 'Descarga el listado filtrado en Excel o PDF.',
  },
  {
    target: '[data-tour="user-menu"]',
    title: 'Tu cuenta',
    content: 'Cambia el tema, repite este recorrido o cierra sesión.',
  },
]

export function availableSteps(steps: Step[] = TOUR_STEPS): Step[] {
  return steps.filter((step) => typeof step.target !== 'string' || step.target === 'body' || document.querySelector(step.target) !== null)
}
