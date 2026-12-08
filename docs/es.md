# Tidbyt

Controle su pantalla de píxeles Tidbyt desde Gladys, a través de la nube de Tidbyt.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Tidbyt** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

En la app móvil de Tidbyt, abra los ajustes de su dispositivo y elija **Get API key**. En la pestaña **Configuración** de la integración, rellene:

- **Clave de API**: el token de la API en la nube de Tidbyt (se mantiene secreto);
- **ID del dispositivo**: el identificador de su Tidbyt;
- **Intervalo de actualización**: frecuencia de lectura del estado (mínimo un minuto).

El botón **Probar la conexión** comprueba ambos valores. El Tidbyt solo tiene una API en la nube: Gladys necesita acceso a Internet y no hay modo local.

## Uso

El dispositivo **Tidbyt** aparece en la pestaña Descubrimiento. Tiene dos funciones: **Brillo** (0 a 100 %, lectura y escritura) y **Atenuación automática** (activada/desactivada). Gladys lee el estado de la pantalla en la nube al intervalo elegido.

## Escenas y paneles

- **Disparadores**: _Brillo modificado_ (cambiado fuera de Gladys, con el valor nuevo y el anterior) y _Tidbyt inaccesible_ (la nube deja de responder).
- **Acciones**: _Enviar una imagen_ (imagen WebP en base64 de 64x32 píxeles, hecha con Pixlet, mostrada una vez o guardada en la rotación con un ID de instalación), _Quitar una imagen_ y _Ajustar el brillo_.
- **Widget**: _Tidbyt_ muestra el brillo en directo, el estado de la pantalla y los atajos _Noche_ / _Día_.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra un issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-tidbyt/issues).
