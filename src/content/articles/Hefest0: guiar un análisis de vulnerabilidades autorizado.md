---
title: "Hefest0: guiar un análisis de vulnerabilidades autorizado"
description: "Herramienta local que guía, paso a paso, un análisis de vulnerabilidades con autorización escrita: registro de alcance, checklist basado en OWASP WSTG, reconocimiento pasivo e informe final. Caso práctico contra la demo pública de OWASP Juice Shop."
pubDate: 2026-12-26
category: "herramientas"
draft: false
---

<img src="/orion-lab/images/Hefest0/01-logo.jpg" alt="Logo de Hefest0" style="max-width: 100%; width: 480px; height: auto; display: block; margin: 1.5rem auto;" />

Hefest0 es una herramienta que acompaña un análisis de vulnerabilidades **autorizado**. No busca vulnerabilidades por su cuenta ni explota nada: organiza el trabajo, registra el alcance, guía cada punto del checklist y arma el informe final. Todo corre en tu máquina, sin servicios externos ni inteligencia artificial.

> Usala solo con autorización por escrito del responsable del sistema a analizar.

## Qué problema resuelve

En un análisis real es fácil perderse: qué sistemas están permitidos, qué pruebas se pueden hacer, qué ya revisaste y qué te falta. Hefest0 pone esas preguntas en un solo lugar:

- **Alcance y autorización.** Registra el cliente, quién autoriza, los sistemas en alcance y qué tipos de prueba están permitidos (pasiva, revisión de código o activa).
- **Checklist guiado.** Son 23 puntos basados en la metodología OWASP Web Security Testing Guide (WSTG), organizados en 7 fases: reconocimiento pasivo, mapeo de la aplicación, configuración y dependencias, sesiones y autenticación, manejo de entradas, control de acceso e informe.
- **Respeto del alcance.** Si la autorización no incluye pruebas activas, esos ítems quedan bloqueados y la herramienta no los sugiere.
- **Informe final.** Genera un documento en markdown, HTML o PDF, con resumen ejecutivo, hallazgos por severidad y el checklist completo como anexo.

## Cómo está pensada

La herramienta se usa de tres formas: por línea de comandos, con una interfaz de terminal interactiva o con una interfaz gráfica local en el navegador. Esta última escucha solo en `127.0.0.1`, así que nunca queda accesible desde otra máquina, y exige un token de sesión aleatorio para que otra pestaña no pueda operarla.

Hay dos decisiones de diseño que vale la pena destacar:

1. **El reconocimiento pasivo no lee lo que no debe leer.** El comando `scan` revisa cabeceras HTTP y de seguridad, versión de TLS, vencimiento del certificado, registros DNS (SPF y DMARC) y unas pocas rutas convencionales como `robots.txt`, `.git/HEAD` o `.env`. Para las rutas sensibles solo registra si respondieron, nunca descarga el contenido.
2. **Los hallazgos los decide una persona.** `scan` y `deps` juntan información, pero nunca marcan algo como vulnerable por sí solos. Después de escanear, la herramienta propone cómo completar los ítems, vos revisás la vista previa y recién ahí se guarda algo.

## Caso práctico: la demo de OWASP Juice Shop

OWASP Juice Shop es una aplicación web armada a propósito para practicar, con una demo pública en `demo.owasp-juice.shop`. Es un buen objetivo para probar la herramienta porque está pensada para eso.

Con el alcance registrado solo para reconocimiento pasivo, el análisis dio este resultado.

**Cabeceras HTTP.** La respuesta de la página principal devolvió estado 200 y el servidor se identificó como Heroku. Faltaban `Content-Security-Policy`, `Strict-Transport-Security` y `Referrer-Policy`. Estaban presentes `X-Frame-Options`, `X-Content-Type-Options` y `Permissions-Policy`.

<img src="/orion-lab/images/Hefest0/02-reconocimiento-pasivo.jpg" alt="Resultado del reconocimiento pasivo: cabeceras faltantes y presentes, y detalle de TLS" style="max-width: 100%; width: 720px; height: auto; display: block; margin: 1.5rem auto;" />

**TLS y certificado.** La conexión negoció TLS 1.3 con el cifrado `TLS_AES_256_GCM_SHA384`. El certificado es un comodín para `*.owasp-juice.shop`, emitido por Sectigo, y vencía en abril de 2027.

**DNS.** No se encontraron registros SPF ni DMARC, lo que deja el dominio más expuesto a suplantación de correo.

**Rutas convencionales.** `robots.txt`, `sitemap.xml` y `.well-known/security.txt` respondieron 200, algo esperable. `/.git/HEAD` y `/.env` también respondieron 200. Un 200 no prueba que el archivo exista: muchas aplicaciones devuelven la misma página para cualquier ruta. Esa verificación tiene que hacerla una persona, y la herramienta lo deja explícito.

### Qué aparece en el informe

Al terminar, el checklist queda con su estado y los hallazgos quedan listados por severidad, con su evidencia y una recomendación. El informe también resume cuántos puntos se revisaron sobre el total del checklist.

<img src="/orion-lab/images/Hefest0/03-hallazgos.jpg" alt="Lista de hallazgos con ID, fase, referencia, evidencia y recomendación" style="max-width: 100%; width: 720px; height: auto; display: block; margin: 1.5rem auto;" />

Cada hallazgo indica el ítem del checklist, la referencia de la guía, la evidencia observada y la recomendación. La herramienta también propone recomendaciones de remediación, como agregar las cabeceras faltantes o publicar los registros DNS que faltan.

<img src="/orion-lab/images/Hefest0/04-recomendaciones.jpg" alt="Recomendaciones de remediación por hallazgo" style="max-width: 100%; width: 720px; height: auto; display: block; margin: 1.5rem auto;" />

El informe final tiene un encabezado con los datos del trabajo, el resumen ejecutivo y el conteo por severidad.

<img src="/orion-lab/images/Hefest0/05-informe.jpg" alt="Encabezado del informe con datos del trabajo y resumen ejecutivo" style="max-width: 100%; width: 720px; height: auto; display: block; margin: 1.5rem auto;" />

## Qué no hace, a propósito

- No envía payloads de inyección ni hace fuerza bruta de credenciales.
- No explota vulnerabilidades una vez encontradas.
- `scan` nunca lee el contenido de rutas marcadas como sensibles.
- Las pruebas activas (manejo de entradas y control de acceso entre usuarios) solo aparecen si el alcance las autorizó, y la herramienta describe el procedimiento para que la persona lo haga a mano y registre la evidencia.

## Límites que conviene tener presentes

- El reconocimiento pasivo muestra lo que el servidor declara o responde, no garantiza que haya una falla. Cada hallazgo necesita verificación humana.
- La herramienta depende de la calidad del alcance que registres. Si el alcance está mal, el informe también.
- Todavía no tiene una batería completa de tests automatizados para todos sus paquetes.

## Dónde practicar

Para probar pruebas activas hace falta un objetivo donde estén autorizadas. Algunas opciones públicas pensadas para eso:

- **OWASP Juice Shop**, en la demo pública o en local con Docker.
- **PortSwigger Web Security Academy**, con labs gratuitos por tipo de vulnerabilidad.
- **DVWA**, para correr en tu máquina.

Hefest0 está pensada para usarse dentro de un proceso con autorización, y su valor está en ordenar ese proceso: saber qué se puede hacer, qué ya se hizo y cómo se documenta.
