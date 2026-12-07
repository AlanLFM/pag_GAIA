/* Catálogo de cursos del club GAIA. Para agregar un curso, añada un objeto a la lista "cursos". */
window.GAIA_CURSOS_INDEX = {
  "intro": "Material de autoestudio del club. Cada curso tiene teoría breve con enlaces a la fuente original y ejercicios con la solución oculta hasta que usted decida verla. Todo se practica en Google Colab.",
  "cursos": [
    {
      "id": "pandas",
      "estado": "disponible",
      "etiqueta": "ciencia de datos",
      "titulo": "pandas 3.1 desde cero",
      "descripcion": "Tablas, limpieza, agrupación, fechas y preparación de datos para IA. 14 unidades, 74 ejercicios y un proyecto final.",
      "descripcion_larga": "Curso de autoestudio de pandas 3.1 para estudiantes con Python básico. Empieza con un diagnóstico voluntario, recorre doce unidades con teoría breve y ejercicios de dificultad progresiva, y termina con un proyecto integrador que califica un revisor del club. Todas las soluciones se verificaron en Google Colab con pandas 3.1.2.",
      "datos": "data/pandas.js",
      "cuadernos": true,
      "creditos": [
        "**Palmer Penguins**: datos de K. B. Gorman y Palmer Station Antarctica LTER, licencia CC0. Cita: Gorman, Williams y Fraser (2014), *PLoS ONE* 9(3): e90081. Se usan desde el paquete [palmerpenguins](https://allisonhorst.github.io/palmerpenguins/).",
        "**UCI Adult (Census Income)**: Becker y Kohavi (1996), UCI Machine Learning Repository, [DOI 10.24432/C5XW20](https://doi.org/10.24432/C5XW20), licencia CC BY 4.0. Se descarga sin modificar desde su sitio oficial; la limpieza forma parte de los ejercicios.",
        "**Tablas sintéticas** (tiendas, ventas, sensor y calificaciones): datos ficticios creados por el club con semilla fija."
      ]
    }
  ]
};
