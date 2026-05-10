# LLM Utilizado: Claude Opus 4.7

# Prompts

## Prompt 1

Eres un ingeniero de software senior con mas de 10 años de experiencia especialista en crear aplicaciones web con html y javascript

Se te he encomendado la tarea de crear una aplicación web basada en un cronómetro y una cuenta atrás. Debes bastarte en la misma funcionalidad de aplicación y en el mismo diseño que esta aplicación: __https://www.online-stopwatch.com/__

debes empezar a trabajar con estos archivos de plantilla:

index.html

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Timer and Countdown</title>
<link rel="stylesheet" href="styles.css">
</head>
<body>
<h1>Timer and Countdown</h1>
<script src="script.js"></script>
</body>
</html>
```

y script.js

toda tu solución debe estar contenida en esos archivos

para que tengas en cuenta en cuanto a la funcionalidad:

* el cronometro:

Cuando empieza desde cero y se le da al botón de "Empezar" de inicio, que está en verde brillante, ese botón, empieza el contador. Primero de todo, se va viendo cómo va aumentando el tiempo del contador y el botón verde, en vez de "Iniciar", cambia el texto a "Pausar". Entonces, cuando se le da a "Pausar" el botón cambia a color azul y pone "Continuar". Si se le da a "Continuar", continúa contando y te vuelve a aparecer el botón de "Pausar" en verde. Si, en lugar de darle a "Continuar", le das al "Clear" (que es como reiniciar el botón de "Iniciar" o "Start"), aparece en azul

* cuenta atras:

en la pantalla de la cuenta atrás, como ves, se puede seleccionar el tiempo que quieres setear. Los dígitos se van corriendo a la izquierda a medida que los vas introduciendo y, cuando le das a Set, se te pone, como en un reloj tipo cuenta atrás, el tiempo que has seteado. Si le das a Start, empieza a contar para atrás y lo puedes pausar o continuar igual que el cronómetro en este caso.

algo importante es que por ejemplo si introduzco 90 segundos de cuenta atras eso me lo traduce despues en el reloj a 1 minuto y 30 segundos, tienes que tener en cuenta que debe hacer este tipo de traducciones de cantidades de tiempo

también hay un botón abajo del todo que, cuando entras en el cronómetro (en la cuenta atrás), para volver a la pantalla principal de selección de tipo cronómetro o contador, sirve para eso, para volver a la pantalla principal


Resultado final:

en cuanto al resultado final, espero una aplicación simple pero muy parecida, lo más parecida posible a la de las imágenes que te he añadido. Sólo necesito esas dos opciones de cronómetro/contador con todas esas funcionalidades que te he comentado, muy similar a las fotos de la aplicación que te he adjuntado

**Adjuntos:** 6 capturas de pantalla de https://www.online-stopwatch.com/ mostrando la pantalla principal, el cronómetro, y la cuenta atrás en sus distintos estados.

## Prompt 2

Cuando termina la cuenta atrás, necesito que el reloj comience a parpadear con ese color rojizo que ves en la imagen y blanco. El blanco es el color que parpadea, como avisando de que ha terminado, y suena como una campanita.

Además, cuando termina, solo el botón de clear debe aparecer como ves en la imagen.

Y si le das al botón de clear, vuelve al último tiempo seteado de la cuenta atrás. Si habías puesto una cuenta atrás de dos segundos, vuelve a esa cuenta atrás de dos segundos para que puedas volver a iniciarla después. ¿Se entiende cómo se ve en la segunda imagen adjunta?

**Adjuntos:** 2 capturas de pantalla — la primera mostrando el display rojizo parpadeando con solo el botón Clear visible al terminar la cuenta atrás; la segunda mostrando el estado `ready` con el tiempo seteado (00:00:02) y los botones Start + Clear visibles.

## Prompt 3

/create-meta-prompts en el countdown cuando seteo el tiempo le doy a start y despues a clear el temporizador vuelve al tiempo inicial seteado deberia tener ese comportamiento en lugar de volver al menu de seteo de tiempo

**Adjuntos:** 3 capturas de pantalla del countdown mostrando la transición esperada — estado `ready` con 00:08:29 + Start/Clear, estado `running` con 00:08:25 + Pause/Clear, y vuelta a `ready` con 00:08:29 + Start/Clear tras presionar Clear durante la ejecución.

## Prompt 4

/create-meta-prompts  cuando voy a countdown (estando en el menu principal) me aparece el ultimo tiempo que habia seteado, deberia estar reiniciado y aparecer el menu se setear el tiempo deseado, asegurate que cada vez que vaya a clickear "back" tanto el countdown como el stopwatch deben reiniciarse

**Adjuntos:** 2 capturas de pantalla — la primera mostrando el menú principal (Home) con las opciones Stopwatch (flecha verde arriba) y Countdown (flecha roja abajo); la segunda mostrando el countdown al re-entrar desde Home, donde aparece el último tiempo seteado (00:10:27) en estado `ready` con Start + Clear, en lugar del keypad fresco esperado.