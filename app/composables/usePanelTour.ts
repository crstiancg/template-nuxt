import { createSharedComposable } from '@vueuse/core'

function _usePanelTour() {
  return useTour([
    {
      target: '#tour-brand',
      title: 'Bienvenido a EPITA UNAP',
      body: 'Este es el panel administrativo. Te mostramos rápido cómo moverte.'
    },
    {
      target: '#tour-search',
      title: 'Búsqueda rápida',
      body: 'Usá ⌘K (o Ctrl+K) en cualquier momento para saltar a cualquier sección.',
      side: 'right'
    },
    {
      target: '#tour-nav',
      title: 'Navegación',
      body: 'Desde acá accedés a Roles, Permisos y Usuarios, según los permisos de tu cuenta.',
      side: 'right'
    },
    {
      target: '#tour-user-menu',
      title: 'Tu cuenta',
      body: 'Cambiá el color del tema, el modo claro/oscuro, o cerrá sesión desde acá.',
      side: 'right'
    },
    {
      target: null,
      title: 'Listo',
      body: 'Eso es todo — ya podés explorar el panel.'
    }
  ])
}

export const usePanelTour = createSharedComposable(_usePanelTour)
