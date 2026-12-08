// =====================================================================
// Monitor — utilidades comunes de las páginas de cada módulo
// =====================================================================
(function () {
    'use strict';

    // Quita acentos y pasa a minúsculas para comparar ("jose" encuentra "José")
    function normalizar(texto) {
        return (texto || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    }

    // ------------------------------------------------------------------
    // Búsqueda interactiva para cualquier lista.
    // Uso en la vista:
    //   <input data-filtrar="#tabla" data-contador="#contador" data-entidad="clientes">
    //   <tr class="fila-vacia"> ... </tr>   (fila que se muestra si no hay resultados)
    // ------------------------------------------------------------------
    document.querySelectorAll('input[data-filtrar]').forEach(function (input) {
        const tabla = document.querySelector(input.dataset.filtrar);
        if (!tabla) return;

        const filas = Array.from(tabla.querySelectorAll('tbody tr:not(.fila-vacia)'));
        const vacia = tabla.querySelector('tbody tr.fila-vacia');
        const contador = input.dataset.contador ? document.querySelector(input.dataset.contador) : null;
        const entidad = input.dataset.entidad || 'registros';

        function filtrar() {
            const texto = normalizar(input.value.trim());
            let visibles = 0;
            filas.forEach(function (fila) {
                const coincide = normalizar(fila.textContent).includes(texto);
                fila.classList.toggle('d-none', !coincide);
                if (coincide) visibles++;
            });

            if (vacia && filas.length > 0) {
                vacia.classList.toggle('d-none', visibles > 0);
                if (visibles === 0) {
                    vacia.cells[0].textContent = 'No hay ' + entidad + ' que coincidan con la búsqueda.';
                }
            }
            if (contador) {
                contador.textContent = filas.length ? 'Mostrando ' + visibles + ' de ' + filas.length + ' ' + entidad : '';
            }
        }

        input.addEventListener('input', filtrar);
        filtrar();
    });

    // ------------------------------------------------------------------
    // DUI: solo números y el guion se pone solo (00000000-0)
    // ------------------------------------------------------------------
    document.querySelectorAll('input[data-formato="dui"]').forEach(function (input) {
        input.addEventListener('input', function () {
            const digitos = input.value.replace(/\D/g, '').slice(0, 9);
            input.value = digitos.length > 8 ? digitos.slice(0, 8) + '-' + digitos.slice(8) : digitos;
        });
    });

    // Campos que solo aceptan dígitos (código de barras)
    document.querySelectorAll('input[data-formato="digitos"]').forEach(function (input) {
        input.addEventListener('input', function () {
            const limpio = input.value.replace(/\D/g, '');
            if (limpio !== input.value) input.value = limpio;
        });
    });

    // ------------------------------------------------------------------
    // Si esta página guardó, editó, eliminó o anuló algo, avisa al
    // escritorio para que actualice las demás ventanas abiertas.
    // ------------------------------------------------------------------
    if (document.body.dataset.cambio === '1' && window.parent !== window) {
        try { window.parent.postMessage({ tipo: 'mv:cambio' }, window.location.origin); } catch (e) { }
    }

    // ------------------------------------------------------------------
    // Atajos de teclado
    //   F3      -> ir al cuadro de búsqueda
    //   Alt + N -> nuevo registro (si la página tiene botón "Nuevo")
    // ------------------------------------------------------------------
    document.addEventListener('keydown', function (e) {
        if (e.key === 'F3') {
            const buscar = document.querySelector('input[data-filtrar]');
            if (buscar) { e.preventDefault(); buscar.focus(); buscar.select(); }
        }
        if (e.altKey && (e.key === 'n' || e.key === 'N')) {
            const nuevo = document.querySelector('.page-header a.btn-primary');
            if (nuevo) { e.preventDefault(); nuevo.click(); }
        }
    });
})();
