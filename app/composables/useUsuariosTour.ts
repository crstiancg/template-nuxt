import { createSharedComposable } from '@vueuse/core'

function _useUsuariosTour() {
  return useTour([
    {
      target: '#tour-usuarios-search',
      title: 'Buscar usuarios',
      body: 'Escribí un nombre o correo para filtrar la lista en tiempo real.',
      side: 'bottom'
    },
    {
      target: '#tour-usuarios-filter',
      title: 'Filtrar por rol',
      body: 'Mostrá solo los usuarios que tengan un rol específico asignado.',
      side: 'bottom'
    },
    {
      target: '#tour-usuarios-create',
      title: 'Registrar usuario',
      body: 'Creá una cuenta nueva con nombre, correo, contraseña y roles.',
      side: 'bottom'
    },
    {
      target: '#tour-usuarios-table',
      title: 'Lista de usuarios',
      body: 'Cada fila muestra el usuario y los roles que tiene asignados.',
      side: 'right'
    },
    {
      target: '#tour-usuarios-actions',
      title: 'Acciones por usuario',
      body: 'Desde acá editás los datos y roles de cada usuario.',
      side: 'left'
    },
    {
      target: '#tour-usuarios-pagination',
      title: 'Paginación',
      body: 'La lista se pagina en el servidor — navegá entre páginas sin perder el filtro activo.',
      side: 'top'
    }
  ])
}

export const useUsuariosTour = createSharedComposable(_useUsuariosTour)
