/*
 Sript.js - versión modular para cálculo de salario (nombres en español)
 Rol: programador junior — cada función implementada por separado y documentada
*/

// Configuración por defecto del día (puede modificarse en ejecución)
const configDiaria = {
    horasOrdinarias: 44,         // Horas ordinarias definidas al iniciar el día
    tarifaPorHora: 0,            // Valor por hora (se puede fijar con configurarDia)
    multiplicadorHorasExtras: 1.5 // Multiplicador para horas extras
};

/**
 * Establece la tarifa por hora y (opcional) horas ordinarias del día.
 * Uso: configurarDia({ tarifaPorHora: 12000, horasOrdinarias: 44 })
 */
function configurarDia({ tarifaPorHora, horasOrdinarias, multiplicadorHorasExtras } = {}){
    if (typeof tarifaPorHora === 'number' && !isNaN(tarifaPorHora) && tarifaPorHora >= 0) {
        configDiaria.tarifaPorHora = tarifaPorHora;
    }
    if (typeof horasOrdinarias === 'number' && !isNaN(horasOrdinarias) && horasOrdinarias > 0) {
        configDiaria.horasOrdinarias = horasOrdinarias;
    }
    if (typeof multiplicadorHorasExtras === 'number' && multiplicadorHorasExtras > 0) {
        configDiaria.multiplicadorHorasExtras = multiplicadorHorasExtras;
    }
}

/**
 * Valida las horas trabajadas según la regla del README:
 * "un empleado no puede trabajar menos de 24 horas".
 * Devuelve true si es válido, false en caso contrario.
 */
function validarHoras(horas) {
    const minHoras = 24; // regla del README
    if (typeof horas !== 'number' || isNaN(horas)) return false;
    return horas >= minHoras;
}

/**
 * Calcula las horas extras: si `horas` > `horasOrdinarias` devuelve la diferencia,
 * en caso contrario devuelve 0.
 */
function calcularHorasExtras(horas, horasOrdinarias = configDiaria.horasOrdinarias) {
    return Math.max(0, horas - horasOrdinarias);
}

/**
 * Calcula el valor de las horas extras usando un multiplicador (por defecto 1.5).
 * Parámetros: horasExtras, tarifaPorHora, multiplicadorHorasExtras.
 */
function calcularPagoHorasExtras(horasExtras, tarifaPorHora = configDiaria.tarifaPorHora, multiplicadorHorasExtras = configDiaria.multiplicadorHorasExtras) {
    return horasExtras * tarifaPorHora * multiplicadorHorasExtras;
}

/**
 * Calcula el salario bruto:
 * - paga horas ordinarias hasta `horasOrdinarias` a tarifa normal
 * - paga horas extras con multiplicador
 * - suma bonificaciones
 */
function calcularBruto(horas, tarifaPorHora = configDiaria.tarifaPorHora, bonificacion = 0, horasOrdinarias = configDiaria.horasOrdinarias, multiplicadorHorasExtras = configDiaria.multiplicadorHorasExtras) {
    const trabajadasOrdinarias = Math.min(horas, horasOrdinarias);
    const pagoOrdinario = trabajadasOrdinarias * tarifaPorHora;
    const horasExtras = calcularHorasExtras(horas, horasOrdinarias);
    const pagoExtras = calcularPagoHorasExtras(horasExtras, tarifaPorHora, multiplicadorHorasExtras);
    const bruto = pagoOrdinario + pagoExtras + (bonificacion || 0);
    return { bruto, pagoOrdinario, horasExtras, pagoExtras };
}

/**
 * Calcula el auxilio de transporte.
 * Regla de ejemplo: si el bruto es menor o igual a un umbral se otorga un auxilio fijo.
 */
function calcularAuxilioTransporte(bruto) {
    const umbral = 2000000; // umbral ejemplo
    const auxilio = 117172;  // valor de auxilio ejemplo (ajustable)
    return bruto <= umbral ? auxilio : 0;
}

/**
 * Calcula las deducciones de salud y pensión aplicando porcentajes.
 * Se usan tasas ejemplo: salud 4% y pensión 4%.
 * Devuelve objeto con desglose.
 */
function calcularDeducciones(bruto) {
    const tasaSalud = 0.04;
    const tasaPension = 0.04;
    const salud = bruto * tasaSalud;
    const pension = bruto * tasaPension;
    const total = salud + pension;
    return { salud, pension, total };
}

/**
 * Calcula el salario neto: bruto + auxilio transporte - deducciones
 */
function calcularNeto(bruto, totalDeducciones, auxilioTransporte) {
    return bruto + (auxilioTransporte || 0) - (totalDeducciones || 0);
}

/**
 * Función principal esperada por `index.html`.
 * Recibe un objeto `data` con: { name, hours, rate, bonus, deductions, currency }
 * Devuelve un objeto con `{ bruto, neto, breakdown }` donde breakdown contiene
 * el detalle de cálculos (horas ordinarias, horas extras, auxilio, deducciones...).
 */
function calcularSalario(data = {}) {
    const nombre = data.name || '';
    const horas = Number(data.hours) || 0;
    const tarifa = (typeof data.rate === 'number' && !isNaN(data.rate)) ? data.rate : (configDiaria.tarifaPorHora || 0);
    const bonificacion = Number(data.bonus) || 0;

    // Validación de horas según requerimiento
    if (!validarHoras(horas)) {
        throw new Error('Horas inválidas: un empleado no puede trabajar menos de 24 horas.');
    }

    // Si no hay tarifa en los datos, tratamos de usar la de configuración diaria
    if (!tarifa || tarifa <= 0) {
        throw new Error('Tarifa por hora no definida o inválida. Use configurarDia o pase `rate` en data.');
    }

    const infoBruto = calcularBruto(horas, tarifa, bonificacion, configDiaria.horasOrdinarias, configDiaria.multiplicadorHorasExtras);
    const auxilio = calcularAuxilioTransporte(infoBruto.bruto);
    const deducciones = calcularDeducciones(infoBruto.bruto);
    const neto = calcularNeto(infoBruto.bruto, deducciones.total, auxilio);

    const desglose = {
        nombre,
        horas,
        horasOrdinarias: Math.min(horas, configDiaria.horasOrdinarias),
        horasExtras: infoBruto.horasExtras,
        tarifaPorHora: tarifa,
        pagoOrdinario: infoBruto.pagoOrdinario,
        pagoHorasExtras: infoBruto.pagoExtras,
        bonificacion,
        bruto: infoBruto.bruto,
        auxilioTransporte: auxilio,
        deducciones: deducciones,
        neto
    };

    return { bruto: desglose.bruto, neto: desglose.neto, desglose };
}

// Hacer accesibles las funciones globalmente (nombres en español)
window.calcularSalario = calcularSalario;
window.configurarDia = configurarDia;

// Mantener aliases en inglés para compatibilidad
window.setDailyConfig = configurarDia;

// Fin del módulo


