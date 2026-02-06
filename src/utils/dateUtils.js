/**
 * Utility per gestire le date in formato italiano
 * Fornisce funzioni per conversione, formattazione e validazione date
 * @module dateUtils
 */

/**
 * Converte una data ISO (YYYY-MM-DD) in formato italiano (DD/MM/YYYY)
 * @param {string} isoDate - Data in formato ISO (es: "2026-02-05")
 * @returns {string} Data in formato italiano (es: "05/02/2026") o stringa vuota se input non valido
 * @example
 * formatDateToItalian("2026-02-05") // "05/02/2026"
 */
export const formatDateToItalian = (isoDate) => {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

/**
 * Converte una data italiana (DD/MM/YYYY) in formato ISO (YYYY-MM-DD)
 * @param {string} italianDate - Data in formato italiano (es: "05/02/2026")
 * @returns {string} Data in formato ISO (es: "2026-02-05") o stringa vuota se input non valido
 * @example
 * formatDateToISO("05/02/2026") // "2026-02-05"
 */
export const formatDateToISO = (italianDate) => {
  if (!italianDate) return '';
  const [day, month, year] = italianDate.split('/');
  return `${year}-${month}-${day}`;
};

/**
 * Formatta una data per la visualizzazione in italiano esteso
 * @param {string} dateString - Data in qualsiasi formato
 * @returns {string} Data formattata in italiano esteso (es: "lunedì 5 febbraio 2026")
 * @example
 * formatDateLong("2026-02-05") // "giovedì 5 febbraio 2026"
 */
export const formatDateLong = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

/**
 * Formatta una data per la visualizzazione breve in italiano
 * @param {string} dateString - Data in qualsiasi formato
 * @returns {string} Data formattata breve (es: "05/02/2026")
 * @example
 * formatDateShort("2026-02-05") // "05/02/2026"
 */
export const formatDateShort = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

/**
 * Valida una data in formato italiano
 * Verifica sia il formato che la validità effettiva della data
 * @param {string} dateString - Data da validare in formato DD/MM/YYYY
 * @returns {boolean} True se la data è valida, false altrimenti
 * @example
 * isValidItalianDate("05/02/2026") // true
 * isValidItalianDate("32/13/2026") // false
 * isValidItalianDate("05-02-2026") // false
 */
export const isValidItalianDate = (dateString) => {
  if (!dateString) return false;
  const regex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
  const match = dateString.match(regex);
  if (!match) return false;

  const day = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const year = parseInt(match[3], 10);

  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;

  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year &&
         date.getMonth() === month - 1 &&
         date.getDate() === day;
};

/**
 * Ottiene la data odierna in formato ISO
 * @returns {string} Data odierna in formato YYYY-MM-DD
 * @example
 * getTodayISO() // "2026-02-05" (se oggi è 5 febbraio 2026)
 */
export const getTodayISO = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
