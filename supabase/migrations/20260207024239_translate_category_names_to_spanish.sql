/*
  # Traducir nombres de categorias a espanol

  1. Cambios
    - Actualiza los nombres de todas las categorias de gasto de ingles a espanol
    - Actualiza los nombres de todas las categorias de ingreso de ingles a espanol

  2. Categorias de gasto actualizadas
    - Education -> Educacion
    - Entertainment -> Entretenimiento
    - Food & Dining -> Comida y Restaurantes
    - Health -> Salud
    - Housing -> Vivienda
    - Shopping -> Compras
    - Transportation -> Transporte
    - Utilities -> Servicios

  3. Categorias de ingreso actualizadas
    - Freelance -> Freelance (se mantiene)
    - Investments -> Inversiones
    - Other Income -> Otros Ingresos
    - Salary -> Salario
*/

UPDATE categories SET name = 'Educación' WHERE name = 'Education';
UPDATE categories SET name = 'Entretenimiento' WHERE name = 'Entertainment';
UPDATE categories SET name = 'Comida y Restaurantes' WHERE name = 'Food & Dining';
UPDATE categories SET name = 'Salud' WHERE name = 'Health';
UPDATE categories SET name = 'Vivienda' WHERE name = 'Housing';
UPDATE categories SET name = 'Compras' WHERE name = 'Shopping';
UPDATE categories SET name = 'Transporte' WHERE name = 'Transportation';
UPDATE categories SET name = 'Servicios' WHERE name = 'Utilities';
UPDATE categories SET name = 'Inversiones' WHERE name = 'Investments';
UPDATE categories SET name = 'Otros Ingresos' WHERE name = 'Other Income';
UPDATE categories SET name = 'Salario' WHERE name = 'Salary';