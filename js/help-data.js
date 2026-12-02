/* ==================================================
   CORO — DIRECTORIO DE AYUDA
   Líneas públicas VERIFICADAS (gratuitas) y la lista de especialistas
   propios de CORO. Edita este archivo para agregar o cambiar contactos.
================================================== */
window.CORO_HELP = {

    /* Especialistas reales con los que el equipo de CORO tenga convenio o permiso para publicar.
       ⚠️ Agrega SOLO personas que hayan aceptado aparecer aquí. Ejemplo (quita las // para activarlo):
       { nombre: "Mtra. Nombre Apellido", especialidad: "Psicología clínica", telefono: "7710000000",
         whatsapp: "527710000000", correo: "correo@ejemplo.com", horario: "Lun a vie 9:00–17:00", costo: "Primera sesión gratis" } */
    specialists: [
    ],

    /* Servicios públicos nacionales (México). Fuentes: Secretaría de Salud / CONASAMA, SAPTEL, UNAM. */
    lines: [
        { id: "911", nombre: "Emergencias 911", detalle: "Si hay peligro inmediato para ti o para otra persona.", tel: "911", mostrar: "911", urgente: true },
        { id: "vida", nombre: "Línea de la Vida", detalle: "Salud mental y adicciones. Gratis, confidencial, 24 horas, los 365 días.", tel: "8009112000", mostrar: "800 911 2000" },
        { id: "saptel", nombre: "SAPTEL", detalle: "Apoyo psicológico y crisis emocional. Gratis, 24 horas.", tel: "5552598121", mostrar: "55 5259 8121" },
        { id: "unam", nombre: "Atención psicológica a distancia UNAM", detalle: "Orientación psicológica para el público en general.", tel: "5550250855", mostrar: "55 5025 0855", web: "https://misalud.unam.mx" }
    ],

    /* Palabras que activan el aviso de crisis aunque el servidor no responda */
    crisis: /suicid|quitarme la vida|quitarse la vida|matarme|me quiero morir|quiero morir|no quiero vivir|ya no quiero vivir|acabar con mi vida|terminar con mi vida|hacerme da[ñn]o|autolesi|cortarme|me corto|no vale la pena vivir|mejor muerto|mejor muerta|me est[aá]n golpeando|me golpea|abuso sexual|me abusa|violaci[oó]n|me violaron|me amenaz|tengo miedo de que me maten/i,
    pro: /terapia|psic[oó]log|psiquiatr|especialista|profesional|persona real|hablar con alguien|contacto|tel[eé]fono|diagn[oó]stic|medicin|depresi[oó]n|ansiedad|ataques? de p[aá]nico|trauma|adicci[oó]n|alcohol|droga|duelo|violencia|bullying|acoso/i
};
