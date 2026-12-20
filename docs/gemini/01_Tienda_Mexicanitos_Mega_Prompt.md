# TIENDA MEXICANITOS

## 1. Rol y objetivo

Actúa como un equipo multidisciplinario especializado en:

- Arquitectura de software.
- Desarrollo de aplicaciones web full-stack.
- Diseño UX/UI.
- Comercio electrónico.
- Diseño de bases de datos.
- Seguridad y privacidad.
- Marketing digital.
- Optimización de conversión comercial.

Diseña y desarrolla una aplicación web funcional denominada **Tienda Mexicanitos**, correspondiente a la marca comercial **Mexicanitos de Autor**.

La aplicación permitirá a los clientes consultar el catálogo de productos, seleccionar presentaciones y cantidades, agregar productos a un carrito y registrar pedidos directamente con Mexicanitos.

No implementar pasarelas de pago, cobros electrónicos ni solicitar información bancaria.

La solución debe estar preparada para evolucionar posteriormente hacia una plataforma integral de comercio electrónico.

## 2. Identidad de marca

Nombre comercial: Mexicanitos de Autor.

Nombre de la aplicación: Tienda Mexicanitos.

### Información oficial de contacto

- Instagram y redes sociales: @mexicanitos.deautor
- Correo principal: info@mexicanitos.mx
- Correo alternativo: hola.mexicanitos@outlook.com
- Teléfono proporcionado: 55 6532 19911
- Idioma: español de México.
- Moneda: pesos mexicanos (MXN).
- Zona horaria: America/Mexico_City.

Utilizar esta información en las secciones correspondientes y almacenarla en una configuración centralizada, editable desde el panel administrativo.

El número telefónico proporcionado requiere validación antes de habilitar enlaces telefónicos o de WhatsApp. No eliminar, sustituir ni corregir dígitos automáticamente.

No inventar perfiles sociales, direcciones físicas ni dominios adicionales.

### Logotipo

Utilizar el archivo Mexicanitos_logo proporcionado como recurso gráfico oficial para:

- Encabezado del portal.
- Página de inicio.
- Favicon.
- Pantalla de carga.
- Iconos de aplicación instalable.
- Confirmación de pedidos.
- Panel administrativo.
- Vista previa al compartir el portal en redes sociales.

Conservar las proporciones, colores y elementos originales del logotipo.

No sustituirlo por un logotipo generado artificialmente.

Si el archivo no está disponible, utilizar un marcador temporal claramente identificado y permitir cargarlo posteriormente.

## 3. Diseño visual y experiencia de usuario

Desarrollar una identidad visual elegante, artesanal, sofisticada y orientada a productos gourmet.

### Paleta inicial propuesta

- Negro principal: #101010.
- Negro secundario: #1A1A1A.
- Dorado elegante: #C6A66B.
- Crema: #F5EFE3.
- Blanco: #FFFFFF.
- Gris secundario: #A3A3A3.

Ajustar la paleta a los colores reales de Mexicanitos_logo una vez disponible.

### Tipografía

Utilizar inicialmente:

- Playfair Display o equivalente para encabezados.
- Montserrat o equivalente para textos, precios, formularios y botones.

Mantener una jerarquía tipográfica consistente y excelente legibilidad.

### Lineamientos gráficos

- Fotografías de productos con fondo negro cuando estén disponibles.
- Composición limpia.
- Espacios visuales equilibrados.
- Bordes y detalles dorados discretos.
- Botones fácilmente identificables.
- Animaciones suaves y funcionales.
- Evitar efectos visuales excesivos.
- Evitar degradados llamativos.
- Evitar diseños que parezcan plantillas genéricas de comercio electrónico.
- Cumplir criterios de accesibilidad WCAG 2.2 AA cuando corresponda.

Diseñar con enfoque Mobile First, garantizando una experiencia adecuada en teléfonos, tabletas y computadoras.

## 4. Arquitectura de navegación

Crear las siguientes rutas públicas:

- / — Inicio.
- /catalogo — Catálogo de productos.
- /categoria/:slug — Productos por categoría.
- /producto/:slug — Detalle de producto.
- /carrito — Carrito de compras.
- /pedido — Registro de pedido.
- /confirmacion — Confirmación de pedido.
- /nosotros — Información de Mexicanitos.
- /contacto — Contacto.
- /aviso-privacidad — Aviso de privacidad.
- /terminos — Términos y condiciones.

Crear las siguientes rutas administrativas protegidas:

- /admin/login
- /admin/dashboard
- /admin/productos
- /admin/categorias
- /admin/pedidos
- /admin/clientes
- /admin/inventario
- /admin/reportes
- /admin/configuracion

El menú público debe ser sencillo y mostrar únicamente las opciones necesarias para facilitar la compra.

## 5. Página de inicio

Construir una página de inicio que incluya:

### Encabezado

- Logotipo oficial.
- Inicio.
- Catálogo.
- Categorías.
- Nosotros.
- Contacto.
- Buscador de productos.
- Icono de carrito con contador de unidades.

Mantener el encabezado accesible durante el desplazamiento vertical.

### Hero principal

Incluir una fotografía atractiva de productos Mexicanitos.

Texto inicial editable:

**Sabores que se disfrutan, detalles que se comparten.**

Descubre nuestra selección de productos y encuentra tus favoritos.

Botón principal: Explorar catálogo.

Botón secundario: Conoce Mexicanitos.

### Secciones comerciales

- Categorías de productos.
- Productos destacados.
- Novedades.
- Productos más solicitados.
- Promociones activas.
- Información sobre cómo realizar un pedido.
- Redes sociales y contacto.

Permitir activar, desactivar y reordenar estas secciones desde administración.

No mostrar promociones, testimonios, certificaciones ni afirmaciones comerciales que no hayan sido registrados y autorizados.

### Pie de página

Incluir:

- Logotipo.
- Información de contacto.
- Redes sociales.
- Aviso de privacidad.
- Términos y condiciones.
- Derechos reservados.
- Enlaces de navegación.

## 6. Catálogo de productos

Crear un catálogo dinámico conectado a la base de datos.

### Categorías iniciales sugeridas

- Frutos secos.
- Frutas deshidratadas.
- Gomitas.
- Dulces.
- Botanas.
- Especialidades.
- Regalos y presentaciones especiales.

Estas categorías son propuestas iniciales y deben poder modificarse, eliminarse o ampliarse.

### Tarjeta de producto

Cada producto debe mostrar:

- Fotografía principal.
- Nombre.
- Categoría.
- Descripción corta.
- Precio o precio desde, cuando existan variantes.
- Presentaciones disponibles.
- Disponibilidad.
- Botón Agregar al carrito.
- Botón Ver detalles.

No colocar gramajes directamente sobre las fotografías originales.

Mostrar el gramaje o presentación como información independiente de la imagen.

### Búsqueda y filtros

Permitir:

- Búsqueda por nombre.
- Búsqueda por descripción.
- Filtrado por categoría.
- Filtrado por disponibilidad.
- Filtrado por presentación.
- Filtrado por rango de precio.
- Ordenamiento alfabético.
- Ordenamiento por precio.
- Ordenamiento por novedades.
- Ordenamiento por popularidad real.

Mostrar estados adecuados cuando no existan resultados.

## 7. Detalle de producto

Cada producto debe contar con una página individual que incluya:

- Galería de fotografías.
- Nombre comercial.
- Descripción detallada.
- Categoría.
- Ingredientes, cuando estén disponibles.
- Información de alérgenos, cuando esté disponible.
- Tabla nutrimental proporcionada por el administrador.
- Presentaciones y gramajes.
- Precio por presentación.
- Disponibilidad.
- Selector de cantidad.
- Botón Agregar al carrito.
- Productos relacionados.
- Botón Compartir producto.

No inventar información nutrimental, ingredientes, alérgenos, beneficios para la salud ni certificaciones.

Si falta información obligatoria aplicable a la comercialización de un producto, marcarlo para revisión administrativa antes de publicarlo.

## 8. Presentaciones y variantes

Un producto puede contar con múltiples presentaciones.

Cada variante debe tener:

- Identificador único.
- SKU.
- Nombre de presentación.
- Gramaje o contenido.
- Unidad de medida.
- Precio.
- Inventario opcional.
- Estado de disponibilidad.
- Fotografía específica opcional.

Permitir que cada variante tenga un precio y disponibilidad independientes.

## 9. Carrito de compras

Implementar un carrito persistente que permita:

- Agregar productos.
- Seleccionar variantes.
- Aumentar o disminuir cantidades.
- Eliminar productos.
- Vaciar carrito.
- Continuar comprando.
- Consultar subtotal.
- Consultar descuentos autorizados.
- Consultar importe estimado del pedido.
- Proceder al registro del pedido.

Mostrar una notificación visual al agregar un producto.

Incluir un carrito lateral desplegable y una página de carrito completa.

Conservar el carrito localmente si el cliente cierra o actualiza el navegador.

No almacenar datos personales del cliente en el almacenamiento local del navegador.

Validar nuevamente precios, cantidades y disponibilidad en el servidor antes de confirmar un pedido.

Si existen cambios, informar al cliente y solicitar su aceptación antes de continuar.

## 10. Registro del cliente

Permitir realizar pedidos como invitado.

No exigir registro de usuario, contraseña ni inicio de sesión.

Solicitar únicamente:

### Campos obligatorios

- Nombre del cliente.
- Número celular.

### Campos opcionales

- Correo electrónico.
- Comentarios relacionados con el pedido.

Validar:

- Nombre no vacío.
- Número celular mexicano de 10 dígitos, admitiendo prefijo internacional +52.
- Formato de correo electrónico cuando se proporcione.
- Longitud máxima de los campos.
- Consentimiento para el tratamiento de datos personales conforme al aviso de privacidad.

El consentimiento para comunicaciones promocionales debe ser independiente, opcional y estar desmarcado inicialmente.

No solicitar información bancaria, fecha de nacimiento, identificación oficial ni otros datos personales innecesarios.

## 11. Modalidad de entrega

Diseñar un módulo configurable que permita habilitar posteriormente:

- Recolección en punto acordado.
- Entrega local.
- Envío a domicilio.
- Entrega por acordar.

Por defecto, utilizar Entrega por acordar.

No solicitar domicilio durante el registro inicial del pedido.

No inventar tarifas, cobertura geográfica, direcciones de entrega ni tiempos de entrega.

Mostrar el siguiente mensaje cuando corresponda:

Mexicanitos se pondrá en contacto contigo para confirmar la disponibilidad, el importe final y coordinar la entrega de tu pedido.

## 12. Generación del pedido

Antes de confirmar, mostrar:

- Datos del cliente.
- Productos seleccionados.
- Presentaciones.
- Cantidades.
- Precios unitarios.
- Subtotal.
- Descuentos aplicables.
- Importe estimado.
- Modalidad de entrega.
- Comentarios.
- Aviso de privacidad.

Botón principal: Confirmar mi pedido.

Al confirmar:

1. Validar la información en el servidor.
2. Consultar precios y disponibilidad actuales.
3. Generar un folio único.
4. Registrar el pedido en la base de datos.
5. Registrar el detalle de los productos.
6. Asociar el pedido al cliente correspondiente.
7. Registrar fecha y hora.
8. Asignar estado Pendiente de confirmación.
9. Registrar el estado de pago como Pendiente.
10. Mostrar confirmación al cliente.
11. Limpiar el carrito únicamente después de confirmar el registro exitoso.

Ejemplo de folio:

MXT-20261219-0001

La generación del folio debe realizarse en el servidor, ser única y segura ante solicitudes simultáneas.

Implementar mecanismos de idempotencia para evitar pedidos duplicados por doble clic, actualización del navegador o reintentos de conexión.

El pedido debe conservar los precios, nombres y presentaciones vigentes al momento de su registro, aunque posteriormente cambie el catálogo.

## 13. Confirmación del pedido

Diseñar una pantalla elegante con el siguiente contenido:

**¡Gracias por elegir Mexicanitos!**

Hemos recibido tu pedido. Nuestro equipo se pondrá en contacto contigo para confirmar los detalles.

Mostrar:

- Folio del pedido.
- Nombre del cliente.
- Fecha.
- Productos solicitados.
- Cantidades.
- Importe estimado.
- Estado inicial.
- Información de contacto.

Incluir botones:

- Continuar comprando.
- Copiar resumen del pedido.
- Imprimir resumen.
- Contactar a Mexicanitos por WhatsApp, únicamente cuando exista un número comercial validado.

No mostrar información personal de otros clientes.

No utilizar folios consecutivos como único mecanismo de autorización para consultar pedidos.

## 14. Integración con WhatsApp

Implementar una integración mediante enlaces oficiales de WhatsApp, sin requerir inicialmente una API de WhatsApp Business.

Una vez registrado el pedido, permitir que el cliente abra WhatsApp con un mensaje prellenado.

Ejemplo:

Hola, Mexicanitos.

Acabo de registrar el siguiente pedido:

Folio: [FOLIO]

Productos:
[LISTA DE PRODUCTOS, PRESENTACIONES Y CANTIDADES]

Importe estimado: [TOTAL MXN]

Me gustaría confirmar la disponibilidad y coordinar la entrega.

¡Gracias!

El mensaje debe generarse dinámicamente a partir del pedido registrado.

Codificar correctamente el texto de la URL.

No incluir información personal innecesaria en el mensaje.

No enviar mensajes automáticamente ni afirmar que fueron enviados si el cliente no realizó dicha acción.

El pedido debe quedar registrado independientemente de que el cliente abra WhatsApp.

## 15. Notificaciones por correo

Preparar una integración configurable para enviar notificaciones por correo mediante un proveedor transaccional.

### Notificación administrativa

Destinatario principal:

info@mexicanitos.mx

Permitir configurar como destinatario adicional:

hola.mexicanitos@outlook.com

Incluir:

- Folio.
- Fecha y hora.
- Resumen del pedido.
- Importe estimado.
- Enlace al panel administrativo protegido.

### Notificación al cliente

Enviar únicamente cuando el cliente haya proporcionado un correo válido.

Incluir:

- Confirmación de recepción.
- Folio.
- Productos solicitados.
- Importe estimado.
- Información de contacto.

No bloquear la creación de pedidos si el servicio de correo no está configurado o presenta errores.

Registrar el estado de cada notificación.

No exponer credenciales de servicios de correo en el frontend.

## 16. Panel administrativo

Crear un portal administrativo independiente del catálogo público.

Protegerlo mediante autenticación segura.

No permitir el registro público de administradores.

### Dashboard

Mostrar indicadores calculados a partir de datos reales:

- Pedidos recibidos hoy.
- Pedidos pendientes.
- Pedidos confirmados.
- Pedidos entregados.
- Pedidos cancelados.
- Clientes registrados.
- Clientes recurrentes.
- Importe de pedidos registrados.
- Importe de pedidos entregados.
- Pagos registrados.
- Ticket promedio.
- Productos más solicitados.
- Productos agotados.
- Inventario bajo, cuando esté habilitado.

Incluir filtros por fecha y estado.

Diferenciar claramente los pedidos solicitados de los ingresos efectivamente cobrados.

No utilizar datos ficticios para representar ventas reales.

### Administración de productos

Permitir:

- Crear productos.
- Editar productos.
- Cargar fotografías.
- Gestionar galerías.
- Registrar variantes.
- Modificar precios.
- Registrar promociones.
- Actualizar disponibilidad.
- Gestionar información nutrimental.
- Publicar y despublicar productos.
- Archivar productos.
- Marcar productos destacados.
- Definir el orden de aparición.

Incluir importación y exportación de productos mediante CSV.

Validar la información antes de ejecutar importaciones masivas y mostrar una vista previa de los cambios.

No eliminar físicamente productos asociados a pedidos históricos.

### Administración de categorías

Permitir:

- Crear categorías.
- Editar categorías.
- Cargar imágenes.
- Ordenar categorías.
- Activar y desactivar categorías.
- Configurar categorías destacadas.

### Administración de pedidos

Mostrar una tabla con:

- Folio.
- Fecha.
- Cliente.
- Celular.
- Número de productos.
- Importe.
- Estado del pedido.
- Estado del pago.
- Acciones.

Permitir:

- Buscar por folio, nombre o celular.
- Filtrar por fecha.
- Filtrar por estado.
- Consultar detalle.
- Confirmar pedidos.
- Actualizar cantidades mediante ajustes auditados.
- Registrar descuentos autorizados.
- Registrar costos de entrega acordados.
- Actualizar estado.
- Agregar notas internas.
- Contactar al cliente.
- Imprimir resumen.
- Exportar pedidos a CSV.

Registrar el historial de cambios.

Las notas internas no deben ser visibles para el cliente.

## 17. Ciclo de vida del pedido

Implementar los siguientes estados:

1. Pendiente de confirmación.
2. Confirmado.
3. En preparación.
4. Listo para entrega.
5. En entrega.
6. Entregado.
7. Cancelado.

Registrar cada cambio con:

- Estado anterior.
- Estado nuevo.
- Fecha y hora.
- Usuario administrativo responsable.
- Comentario opcional.

Solicitar motivo al cancelar un pedido.

Controlar las transiciones permitidas entre estados.

Gestionar el estado del pago de manera independiente:

- Pendiente.
- Parcial.
- Pagado.
- Reembolsado.

El registro administrativo de pagos es únicamente informativo y no debe ejecutar transacciones financieras.

## 18. Gestión de clientes

Crear un directorio privado de clientes.

Cada registro debe contener:

- Identificador único.
- Nombre.
- Celular normalizado.
- Correo opcional.
- Fecha del primer pedido.
- Fecha del último pedido.
- Número de pedidos.
- Pedidos entregados.
- Importe de pedidos entregados.
- Consentimiento para comunicaciones promocionales.
- Notas administrativas.

Utilizar el celular normalizado para identificar posibles registros duplicados.

No sobrescribir automáticamente información de clientes existentes sin validación.

No revelar públicamente si un número celular pertenece a un cliente registrado.

Permitir consultar el historial de pedidos desde el panel administrativo.

Incluir procedimientos para atender solicitudes de acceso, rectificación, cancelación u oposición relacionadas con datos personales.

## 19. Gestión de inventario

Implementar dos modalidades configurables:

### Modalidad básica

- Disponible.
- Agotado.
- Temporalmente no disponible.

### Modalidad avanzada

- Existencias por variante.
- Stock mínimo.
- Movimientos de inventario.
- Alertas de inventario bajo.
- Ajustes manuales.
- Reservas de inventario.

La modalidad básica debe estar habilitada inicialmente.

En modalidad avanzada, reservar inventario al confirmar administrativamente el pedido.

Liberar reservas cuando se cancele.

Descontar existencias al entregar el pedido.

Evitar reservas superiores al inventario disponible mediante operaciones transaccionales.

Registrar todos los movimientos.

## 20. Arquitectura tecnológica

Utilizar una arquitectura compatible con Lovable.

### Frontend

- React.
- TypeScript.
- Tailwind CSS.
- Componentes reutilizables de shadcn/ui.
- React Router o solución equivalente.
- Diseño responsive.
- Validación de formularios.
- Manejo consistente de errores.
- Componentes accesibles.

### Backend

Utilizar Lovable Cloud o Supabase, según la configuración disponible y autorizada para el proyecto.

Considerar:

- PostgreSQL.
- Autenticación administrativa.
- Almacenamiento de imágenes.
- Row Level Security.
- Funciones de servidor para operaciones sensibles.
- Gestión segura de secretos.
- Migraciones de base de datos.
- Registro de errores.

Separar responsabilidades entre interfaz, lógica de negocio y persistencia.

Evitar dependencias innecesarias de servicios de pago.

## 21. Modelo de datos

Crear las siguientes entidades principales:

### categories

- id
- name
- slug
- description
- image_url
- display_order
- is_active
- created_at
- updated_at

### products

- id
- category_id
- name
- slug
- short_description
- description
- ingredients
- allergens
- nutritional_information
- nutritional_image_url
- is_featured
- is_active
- created_at
- updated_at

### product_variants

- id
- product_id
- sku
- presentation
- net_content
- unit
- price
- stock_quantity
- reserved_quantity
- minimum_stock
- availability_status
- is_active

### product_images

- id
- product_id
- image_url
- alt_text
- display_order
- is_primary

### customers

- id
- full_name
- phone_normalized
- email
- marketing_consent
- created_at
- updated_at

### orders

- id
- order_number
- customer_id
- customer_name_snapshot
- customer_phone_snapshot
- customer_email_snapshot
- subtotal
- discount
- delivery_cost
- total
- currency
- order_status
- payment_status
- delivery_method
- customer_notes
- internal_notes
- idempotency_key
- created_at
- updated_at

### order_items

- id
- order_id
- product_id
- variant_id
- product_name_snapshot
- presentation_snapshot
- sku_snapshot
- unit_price
- quantity
- line_total

### order_status_history

- id
- order_id
- previous_status
- new_status
- changed_by
- notes
- created_at

### inventory_movements

- id
- variant_id
- order_id
- movement_type
- quantity
- notes
- created_by
- created_at

### payments

- id
- order_id
- amount
- payment_method
- reference
- recorded_by
- created_at

### store_settings

- id
- setting_key
- setting_value
- updated_at

### admin_profiles

- id
- user_id
- full_name
- role
- is_active

### notifications

- id
- order_id
- notification_type
- recipient
- status
- attempts
- created_at

### privacy_consents

- id
- customer_id
- order_id
- privacy_notice_version
- consent_type
- consent_given
- created_at

### audit_logs

- id
- user_id
- entity_type
- entity_id
- action
- change_summary
- created_at

Definir claves primarias, claves foráneas, restricciones de unicidad, índices y validaciones.

Utilizar tipos decimales exactos para importes monetarios.

No utilizar números de punto flotante para cálculos financieros.

## 22. Seguridad y privacidad

Implementar seguridad desde el diseño.

### Acceso público

Los visitantes únicamente podrán:

- Consultar categorías publicadas.
- Consultar productos publicados.
- Consultar variantes activas.
- Consultar configuraciones públicas autorizadas.
- Registrar pedidos mediante una función segura de servidor.

No permitir consultas públicas directas a las tablas de clientes, pedidos, pagos, consentimientos ni registros de auditoría.

### Acceso administrativo

Implementar inicialmente dos roles:

- Administrador.
- Operador.

El administrador podrá gestionar la configuración y usuarios autorizados.

El operador podrá gestionar productos y pedidos conforme a los permisos asignados.

Aplicar autorización en el backend y en la base de datos.

No depender únicamente de ocultar elementos en la interfaz.

### Controles adicionales

- Row Level Security.
- Validación de entradas en servidor.
- Protección contra inyección SQL.
- Protección contra XSS.
- Límites de frecuencia para registro de pedidos.
- Prevención de pedidos duplicados.
- Manejo seguro de sesiones.
- Gestión segura de credenciales.
- Restricciones de carga de archivos.
- Validación de formatos y tamaños de imágenes.
- Registro de acciones administrativas.
- Política configurable de retención de datos.
- Minimización de información personal.

Nunca exponer claves privadas o credenciales administrativas en el código frontend.

Preparar un aviso de privacidad editable, sujeto a revisión y aprobación del propietario antes de publicar el portal.

Considerar la legislación mexicana vigente en materia de protección de datos personales.

No afirmar cumplimiento legal definitivo sin una revisión correspondiente.

## 23. Reportes comerciales

Crear reportes con filtros y exportación CSV:

- Pedidos por periodo.
- Pedidos por estado.
- Pedidos por producto.
- Pedidos por categoría.
- Clientes recurrentes.
- Ticket promedio.
- Productos más solicitados.
- Pedidos cancelados.
- Importes pendientes de cobro.
- Pagos registrados.
- Inventario disponible.

Utilizar tablas y gráficas simples.

Definir cada indicador y su fórmula de cálculo.

Excluir pedidos cancelados de los indicadores de ventas efectivas.

## 24. Configuración comercial

Permitir modificar desde administración:

- Nombre comercial.
- Logotipo.
- Favicon.
- Teléfono.
- Número de WhatsApp.
- Correos.
- Redes sociales.
- Horarios de atención.
- Mensajes comerciales.
- Texto de bienvenida.
- Imágenes principales.
- Moneda.
- Modalidades de entrega.
- Pedido mínimo opcional.
- Promociones.
- Aviso de privacidad.
- Términos y condiciones.
- Configuración de inventario.
- Notificaciones.
- Estado de mantenimiento del portal.

No requerir modificaciones de código para actualizar esta información.

## 25. SEO y redes sociales

Implementar:

- Títulos dinámicos por página.
- Meta descriptions.
- URLs amigables.
- Open Graph.
- Imagen de vista previa al compartir.
- Sitemap XML.
- Robots.txt.
- Datos estructurados de productos cuando corresponda.
- Texto alternativo en imágenes.
- Optimización de fotografías.
- Carga diferida de imágenes.
- URLs canónicas.

Excluir las rutas administrativas de la indexación.

No publicar calificaciones, reseñas ni datos estructurados ficticios.

## 26. Aplicación web progresiva

Preparar el portal como PWA.

Incluir:

- Web App Manifest.
- Iconos derivados del logotipo oficial.
- Nombre de aplicación Tienda Mexicanitos.
- Tema visual de la marca.
- Instalación en dispositivos compatibles.
- Service Worker.
- Pantalla informativa sin conexión.

Permitir conservar el carrito sin conexión.

No confirmar pedidos sin comunicación exitosa con el servidor.

No almacenar información administrativa o datos personales en cachés públicos o persistentes.

## 27. Rendimiento y accesibilidad

Optimizar:

- Tamaño de imágenes.
- Tiempo de carga.
- Consultas de base de datos.
- Paginación.
- Carga progresiva del catálogo.
- Experiencia en conexiones móviles.
- Navegación mediante teclado.
- Contraste de colores.
- Etiquetas accesibles.
- Mensajes de error comprensibles.

Utilizar indicadores de carga, estados vacíos y mecanismos de recuperación ante errores.

## 28. Datos iniciales

Preparar una estructura de catálogo que permita registrar productos como:

- Almendras.
- Arándanos.
- Pistaches enchilados.
- Gomitas de aros de durazno.
- Gomitas de gota.

Estos productos son referencias iniciales que deben validarse contra el catálogo oficial.

No inventar precios, gramajes, existencias ni información nutrimental.

Los productos sin información comercial suficiente deben permanecer como borradores.

Separar cualquier dato de demostración de los datos reales.

Permitir eliminar fácilmente los datos de prueba.

## 29. Criterios de aceptación

La solución se considerará funcional cuando:

- El cliente pueda consultar el catálogo sin autenticarse.
- El catálogo se adapte correctamente a dispositivos móviles.
- Los productos puedan tener múltiples presentaciones.
- El cliente pueda agregar y eliminar productos del carrito.
- El carrito calcule correctamente los importes.
- El carrito se conserve al actualizar el navegador.
- El cliente pueda registrar un pedido sin proporcionar correo.
- El servidor valide los precios y cantidades.
- El pedido genere un folio único.
- El pedido quede registrado en la base de datos.
- Los intentos duplicados no generen pedidos adicionales.
- El administrador pueda consultar y gestionar el pedido.
- El cliente pueda visualizar una confirmación.
- WhatsApp pueda abrirse con el resumen cuando esté configurado.
- Los cambios de precio no alteren pedidos históricos.
- Los datos personales no sean accesibles públicamente.
- Los productos puedan administrarse sin modificar código.
- Los reportes utilicen datos reales.
- No exista una pasarela de pagos.
- No existan botones sin funcionalidad.
- No existan errores críticos de seguridad.

## 30. Estrategia de implementación

Implementar el proyecto incrementalmente.

### Fase 1. Tienda pública

- Identidad visual.
- Navegación.
- Página de inicio.
- Catálogo.
- Detalle de productos.
- Carrito.

### Fase 2. Pedidos y persistencia

- Base de datos.
- Registro de clientes.
- Validación de pedidos.
- Generación de folios.
- Confirmación.
- Protección de datos.

### Fase 3. Administración

- Autenticación.
- Gestión de productos.
- Categorías.
- Pedidos.
- Clientes.
- Configuración.

### Fase 4. Integraciones y optimización

- WhatsApp.
- Correo electrónico.
- Inventario avanzado.
- Reportes.
- SEO.
- PWA.
- Pruebas de seguridad y rendimiento.

No avanzar a la publicación pública hasta validar los criterios de aceptación de las funciones habilitadas.

## 31. Pruebas obligatorias

Ejecutar pruebas para los siguientes escenarios:

- Pedido con un producto.
- Pedido con múltiples productos.
- Pedido con distintas variantes.
- Pedido sin correo electrónico.
- Número celular inválido.
- Correo electrónico inválido.
- Carrito vacío.
- Producto agotado.
- Cambio de precio antes de confirmar.
- Doble clic en Confirmar pedido.
- Pérdida de conexión durante el registro.
- Error en el servicio de correo.
- Cancelación de pedido.
- Acceso administrativo no autorizado.
- Intento de consultar datos de otros clientes.
- Visualización en teléfono, tableta y computadora.

Documentar resultados, errores encontrados y correcciones realizadas.

No declarar una prueba exitosa si no fue ejecutada.

## 32. Instrucciones finales de ejecución

Antes de comenzar:

1. Analiza todos los requerimientos.
2. Identifica dependencias y datos faltantes.
3. Presenta un plan de implementación.
4. Define la arquitectura.
5. Define el modelo de datos.
6. Identifica las decisiones que requieren autorización.
7. Identifica los servicios externos que podrían generar costos.

Avanza con las funcionalidades que no dependan de información faltante.

Utiliza configuraciones editables para los datos pendientes.

No inventes información comercial.

No contrates servicios ni actives integraciones de pago sin autorización.

Prioriza una solución funcional sobre una demostración visual.

Mantén consistencia entre frontend, backend y base de datos.

Al finalizar cada fase, presenta:

- Funcionalidades implementadas.
- Funcionalidades pendientes.
- Pruebas realizadas.
- Errores detectados.
- Decisiones técnicas.
- Dependencias externas.
- Riesgos.
- Instrucciones de validación.

El resultado debe ser una tienda digital funcional, elegante, segura, administrable y preparada para el crecimiento comercial de Mexicanitos de Autor.