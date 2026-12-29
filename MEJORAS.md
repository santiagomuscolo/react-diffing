# Diffing Lab · Mejoras pendientes

La idea es que alguien pueda armar un ejemplo, entender qué pasó con cada nodo y compartir el resultado. Mantener el editor en vivo y los dos árboles como protagonistas.

## 1. Compartir mediante URL

Agregar **Compartir** en la cabecera. Al pulsarlo, copiar un enlace con el JSX actual y mostrar una confirmación breve. Si falla el portapapeles, ofrecer el enlace para copiarlo a mano.

- Guardar el JSX en el fragmento de la URL con un formato versionado, por ejemplo `#v=1&jsx=...`. Conservar el formato, los saltos de línea y los acentos.
- Validar el tamaño y el contenido antes de cargarlo con el parser del editor. Avisar si el enlace es inválido o demasiado largo.
- Compartir solo el código. Quien abre el enlace conserva su tema y empieza con el historial vacío. Aclarar que cualquiera con el enlace puede leer el JSX.

**Prueba de aceptación** — Copiar un ejemplo con `Piña 🍍` y abrirlo en otra ventana. El editor debe recuperar el texto exacto y ambos árboles deben mostrar el mismo estado inicial.

## 2. Identidad de nodos

Al seleccionar un nodo, mostrar en la barra de detalle su identificador de sesión, su `key` si existe y su ruta actual. Por ejemplo, **Nodo #7 · key="pera" · [1] · Reutilizado**.

- Asignar identificadores por referencia del DOM real con un `WeakMap<Node, number>`. Mantenerlos al mover o actualizar un nodo y asignar uno nuevo al reemplazarlo.
- Mientras el DOM real espera la actualización, marcar los nodos nuevos del VDOM como pendientes. Mostrar el identificador definitivo al aplicar el cambio.
- Explicar la diferencia entre la posición de un nodo, la clave que usa el reconciliador y la identidad del elemento real.

**Prueba de aceptación** — Insertar Mango antes de Pera. Con claves estables, Pera conserva su identificador aunque cambie de posición. Sin claves, el primer elemento conserva su identificador y pasa a mostrar Mango.

## 3. Historial de cambios

Agregar **Historial** en el panel de último cambio. Abrir una lista desplegable con las últimas 20 reconciliaciones de la sesión, empezando por la más reciente.

- Registrar una entrada por actualización aplicada al DOM que produzca mutaciones. Omitir el montaje inicial, las ediciones inválidas y los estados intermedios del período de espera.
- Mostrar un resumen como **Hace 12 s · 1 movimiento · 5 nodos reutilizados**. Al expandirlo, mostrar el diff y las métricas de ese momento.
- Guardar datos de texto y números sin retener referencias al DOM. Permitir vaciar el historial. Consultar una entrada deja intactos el editor y los árboles actuales.

**Prueba de aceptación** — Hacer tres ediciones rápidas dentro de los 350 ms. Debe quedar una sola entrada. Al hacer otro cambio, el diff anterior debe seguir disponible sin alteraciones.

## 4. Paleta de comandos

Abrir un buscador de acciones desde la cabecera o con `Ctrl/Cmd + K` fuera del editor. Respetar los atajos de Monaco cuando el editor tenga el foco.

- Incluir ajustar cada árbol, vincular el zoom, cambiar el tema, abrir el tour, compartir el código y consultar el historial.
- Reutilizar las acciones de los controles existentes. Aceptar búsquedas como “oscuro”, “zoom” o “copiar enlace”.
- Usar las flechas para navegar, Enter para ejecutar y Escape para cerrar. Devolver el foco al control de origen al cancelar.

**Prueba de aceptación** — Buscar “ajustar”, elegir el DOM real y comprobar que el zoom del VDOM se mantiene cuando los paneles están desvinculados.

## 5. Detalles de producto

- [ ] **Primera edición.** En el panel vacío, sugerir “Cambiá Pera por Manzana y fijate qué nodo se actualiza”. Ocultar la pista al recibir el primer cambio.
- [ ] **Estado de sincronización.** Mostrar “Actualizando…” durante la espera del DOM real. Si el JSX queda incompleto, indicar que los árboles conservan la última versión válida.
- [ ] **Restauración reversible.** Al restaurar el ejemplo inicial, ofrecer “Deshacer” durante unos segundos para recuperar el código anterior.
- [ ] **Accesibilidad.** Mantener el foco de teclado visible, acompañar los colores del diff con signos y etiquetas, y respetar la preferencia de movimiento reducido.
- [ ] **Presentación.** Preparar título, descripción, favicon y tarjeta para enlaces compartidos con el ícono y la paleta del portfolio. Aclarar en el tour que los 350 ms son una pausa didáctica del simulador.

**Prueba de aceptación** — Recorrer la primera edición, un error de JSX y una restauración usando solo el teclado. Verificar en ambos temas y en pantalla chica que los mensajes se lean sin tapar los árboles.

## Orden sugerido

Empezar por identidad de nodos para que el historial pueda guardar esos identificadores desde el principio. Seguir con compartir e historial, y sumar la paleta cuando estén disponibles las acciones. Incorporar los detalles de producto junto con cada función relacionada.

Para cada mejora, escribir primero la prueba de comportamiento con Vitest, implementar por dominio y verificar las interacciones en el navegador.
