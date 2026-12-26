// "#" rompe las URL en algunos servidores, y los nombres creados en Mac llevan
// las tildes descompuestas: los unificamos.
export const nombreWeb = (nombre) => nombre.normalize('NFC').replace(/#/g, '＃');
